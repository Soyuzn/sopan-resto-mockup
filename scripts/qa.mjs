// Live QA for one restaurant page, driven by its JSON. Uses the Chrome installed on this machine.
// Usage: npm run qa -- <slug> [baseUrl]   (default baseUrl: production)
// `npm run qa` wraps this in `caffeinate` so the Mac display can't sleep mid-run (headless Chrome quits when it does).
// Screenshots go to qa-output/<slug>/. Exits 1 if any check fails.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { chromium } from "playwright-core";

const slug = process.argv[2];
const base = (process.argv[3] ?? "https://sopan-resto-mockup.vercel.app").replace(/\/$/, "");
if (!slug) {
  console.error("Pakai: npm run qa -- <slug> [baseUrl]");
  process.exit(2);
}
const data = JSON.parse(fs.readFileSync(`data/restaurants/${slug}.json`, "utf8"));
const out = `qa-output/${slug}`;
fs.mkdirSync(out, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const items = data.categories.flatMap((c) => c.items.map((it) => ({ ...it, opts: it.options ?? c.options ?? [] })));
const plain = items.find((i) => i.available && i.opts.length === 0);
const withOpts = items.find((i) => i.available && i.opts.length > 0);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// shortcut: a fresh Chrome per phase, because headless Chrome on this Mac quits by itself ~30s after launch
// (seen right after a Chrome auto-update that was not yet relaunched). Each phase stays well under that.
let browser;
let browserQuit = false;
let closing = false;
async function fresh() {
  if (browser) {
    closing = true;
    await browser.close().catch(() => {});
    closing = false;
  }
  browser = await chromium.launch({ channel: "chrome" });
  browser.on("disconnected", () => (browserQuit ||= !closing));
}

async function landing(w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/maps|google/i.test(m.text()) && errors.push(m.text()));
  const res = await page.goto(`${base}/r/${slug}`);
  check(`[${w}] halaman landing 200`, res?.status() === 200, `status ${res?.status()}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(1500);
  await page.screenshot({ path: `${out}/${w}-1-landing.png` });
  const banner = await page.locator(".sopan-banner").innerText();
  check(`[${w}] banner Sopan menyebut nama resto`, banner.includes(data.name), banner.replace(/\s+/g, " "));
  // Scroll the whole page so lazy images load and every Reveal fires.
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += h * 0.7) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await sleep(250);
  }
  await sleep(1000);
  const hidden = await page.$$eval(".reveal[data-shown=false]", (e) => e.length);
  check(`[${w}] semua konten muncul setelah scroll`, hidden === 0, `${hidden} elemen masih tersembunyi`);
  const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")));
  check(`[${w}] tidak ada gambar rusak`, broken.length === 0, broken.join(", "));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  check(`[${w}] tanpa scroll horizontal`, sw <= w, `scrollWidth ${sw}`);
  check(`[${w}] tanpa error JavaScript`, errors.length === 0, errors.slice(0, 3).join(" | "));
  return page;
}

try {
  await fresh();
  await (await landing(1440, 900)).close();
  await fresh();
  await (await landing(390, 844)).close();
  await fresh();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/r/${slug}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(1200);
  const dialog = () => page.$eval("dialog[open]", (d) => d.getAttribute("aria-label")).catch(() => null);
  const tambah = (name) => page.getByRole("button", { name: new RegExp(`^Tambah ${esc(name)}`) }).first();

  if (plain) {
    await tambah(plain.name).click();
    await sleep(600);
    check("menu tanpa opsi langsung membuka keranjang", (await dialog()) === "Keranjang", plain.name);
    await page.keyboard.press("Escape");
    await sleep(300);
  } else check("menu tanpa opsi langsung membuka keranjang", true, "dilewati: semua menu punya opsi");

  if (withOpts) {
    await tambah(withOpts.name).click();
    await sleep(600);
    check("menu dengan opsi membuka sheet opsi", (await dialog()) === "Pilih opsi menu", withOpts.name);
    const add = page.locator("dialog[open] button", { hasText: /^Tambah ·/ });
    if (withOpts.opts.some((g) => g.required)) check("tombol tambah nonaktif sebelum opsi wajib dipilih", await add.isDisabled());
    for (const [gi, g] of withOpts.opts.entries()) if (g.required) await page.locator(`input[name=opt-${gi}]`).first().check();
    await page.screenshot({ path: `${out}/390-2-opsi.png` });
    await add.click();
    await sleep(600);
    const cart = await page.locator("dialog[open]").innerText().catch(() => "");
    const variant = withOpts.opts.filter((g) => g.required).map((g) => g.choices[0].name).join(", ");
    check("setelah pilih opsi, keranjang terbuka dengan varian", (await dialog()) === "Keranjang" && (!variant || cart.includes(variant)), variant);
  } else check("menu dengan opsi membuka sheet opsi", true, "dilewati: tidak ada menu dengan opsi");

  if ((await dialog()) !== "Keranjang") {
    await page.locator("header button").click();
    await sleep(500);
  }
  if (data.promo) {
    const before = await page.locator("dialog[open] [data-promo]").innerText();
    check("banner promo tampil sebelum syarat", /Tambah Rp/.test(before), before.replace(/\s+/g, " "));
    let confetti = 0;
    for (let i = 0; i < 30 && !/Hore/.test(await page.locator("dialog[open] [data-promo]").innerText()); i++) {
      await page.locator("dialog[open] [aria-label^='Tambah ']").first().click();
      await sleep(700);
      confetti = Math.max(confetti, await page.$$eval("body > div i", (e) => e.length));
    }
    await page.screenshot({ path: `${out}/390-3-promo.png` });
    const after = await page.locator("dialog[open]").innerText();
    check("promo tercapai: diskon dan total setelah diskon tampil", /Hore/.test(after) && /Setelah diskon/.test(after));
    check("confetti muncul saat promo tercapai", confetti > 0, `${confetti} partikel`);
  }

  const lines = page.locator("dialog[open] li");
  const n = await lines.count();
  const qty = () => lines.first().locator("[aria-live=polite]").innerText();
  const q0 = await qty();
  await lines.first().locator("[aria-label^='Tambah ']").click();
  await sleep(200);
  const q1 = await qty();
  await lines.first().locator("[aria-label^='Kurangi ']").click();
  await sleep(200);
  check("ubah qty di keranjang", +q1 === +q0 + 1 && +(await qty()) === +q0, `${q0} -> ${q1}`);
  if (n > 1) {
    await lines.last().getByRole("button", { name: "Hapus" }).click();
    await sleep(300);
    check("hapus item di keranjang", (await lines.count()) === n - 1);
  }

  await page.getByRole("link", { name: "Lanjut checkout" }).click();
  await page.waitForSelector("#map-search", { timeout: 15000 });
  await sleep(1200);
  check("checkout: Antar terpilih default", /Antar/.test(await page.locator("[role=radio][aria-checked=true]").innerText()));
  const map = await page.$eval("iframe", (f) => decodeURIComponent(f.src));
  check("checkout: peta berpusat di alamat resto", map.includes(data.address), map);
  const orderImgs = await page.$$eval("form ul img", (i) => i.filter((x) => x.naturalWidth > 0).length);
  const orderLines = await page.locator("form ul li").count();
  check("checkout: foto produk di Pesanan kamu", orderImgs === orderLines && orderLines > 0, `${orderImgs}/${orderLines}`);
  await page.screenshot({ path: `${out}/390-4-checkout.png` });

  const pay = page.locator(".fixed button[type=submit]");
  await pay.click();
  await sleep(300);
  const alerts = await page.$$eval("form [role=alert]", (a) => a.length);
  check("checkout: validasi form kosong, fokus ke alamat", alerts >= 2 && (await page.evaluate(() => document.activeElement?.id)) === "address", `${alerts} error`);
  await page.fill("#map-search", data.city);
  await page.press("#map-search", "Enter");
  await sleep(400);
  check("checkout: Enter di cari lokasi tidak submit form", page.url().endsWith("/checkout"));
  check("checkout: cari lokasi memindahkan pin", (await page.$eval("iframe", (f) => decodeURIComponent(f.src))).includes(data.city));
  await page.fill("#name", "QA Sopan");
  await page.fill("#phone", "081200000000");
  await pay.click();
  await page.waitForURL(/konfirmasi/, { timeout: 15000 });
  await sleep(1200);
  await page.screenshot({ path: `${out}/390-5-konfirmasi.png` });
  const wa = decodeURIComponent((await page.getAttribute("a[href^='https://wa.me']", "href")) ?? "");
  check("konfirmasi: link WA ke nomor resto", wa.startsWith(`https://wa.me/${data.whatsapp}?`), wa.split("?")[0]);
  check("konfirmasi: pesan WA berisi pesanan dan titik lokasi", /Total: Rp/.test(wa) && /Titik lokasi:/.test(wa));
} catch (e) {
  check("skenario selesai tanpa crash", false, e.message.split("\n")[0]);
} finally {
  closing = true;
  await browser?.close().catch(() => {});
}

// Headless Chrome on macOS quits by itself when the display sleeps or locks; that's not a page bug, so retry once.
if (browserQuit && !process.env.QA_RETRY) {
  console.log("Chrome tertutup sendiri (biasanya layar Mac tidur atau terkunci). Mengulang sekali...\n");
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, QA_RETRY: "1" } });
  process.exit(r.status ?? 1);
}
if (browserQuit) console.log("Chrome tertutup sendiri lagi. Pastikan layar Mac menyala dan tidak terkunci, lalu jalankan ulang.\n");

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
console.log(`\n${results.length - failed.length}/${results.length} lolos. Screenshot: ${out}/`);
process.exit(failed.length ? 1 : 0);
