// Live QA for one restaurant (every template version it has), driven by its JSON. Uses the Chrome installed on this machine.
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

const templates = data.templates ?? [data.template ?? "classic"];
const results = [];
let cur = templates[0]; // template being checked; prefixes check names and screenshot files
const check = (name, ok, detail = "") => results.push({ name: templates.length > 1 ? `[${cur}] ${name}` : name, ok: !!ok, detail });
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
  const res = await page.goto(`${base}/r/${slug}/${cur}`);
  check(`[${w}] halaman landing 200`, res?.status() === 200, `status ${res?.status()}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(1500);
  await page.screenshot({ path: `${out}/${cur}-${w}-1-landing.png` });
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
  for (const t of templates) {
    cur = t;
    await fresh();
    await (await landing(1440, 900)).close();
    await fresh();
    await (await landing(390, 844)).close();
    await fresh();
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    // Restaurants with opening hours: pretend it is 12.00 WIB so the main flow is not interrupted by the "closed" pop up.
    if (data.schedule) await page.clock.setFixedTime(new Date("2026-12-01T05:00:00Z"));
    await page.goto(`${base}/r/${slug}/${cur}`);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await sleep(1200);
    const dialog = () => page.$eval("dialog[open]", (d) => d.getAttribute("aria-label")).catch(() => null);
    const tambah = (name) => page.getByRole("button", { name: new RegExp(`^Tambah ${esc(name)}`) }).first();

    // Branch-only menus: at a branch that doesn't sell them, their button is disabled ("Hanya di ...").
    const local = items.find((i) => i.available && i.branches);
    const other = local && data.branches.find((b) => !local.branches.includes(b.name));
    if (other) {
      const picker = page.locator("[aria-label='Cabang pesanan']");
      await picker.getByRole("radio", { name: other.name }).click();
      await sleep(300);
      const btn = page.getByRole("button", { name: new RegExp(`^${esc(local.name)} hanya di`) }).first();
      check("cabang: menu khusus cabang lain tidak bisa ditambah", (await btn.count()) === 1 && (await btn.isDisabled()), `${local.name} di ${other.name}`);
      await picker.getByRole("radio", { name: local.branches[0] }).click();
      await sleep(300);
    }

    // Switching to a branch that doesn't sell a cart line asks first: Batal keeps the branch, the other removes it and switches.
    if (other) {
      const picker = page.locator("[aria-label='Cabang pesanan']");
      const cartKey = `sopan-cart:${slug}`;
      await page.evaluate(([k, l]) => localStorage.setItem(k, JSON.stringify([l])), [cartKey, { id: "qa-local", name: local.name, price: local.price, image: local.image, qty: 1, branches: local.branches }]);
      await page.reload();
      await sleep(1200);
      await picker.getByRole("radio", { name: other.name }).click();
      await sleep(500);
      const txt = await page.locator("[data-blocking]").innerText().catch(() => "");
      check("cabang: pindah cabang memunculkan pop up menu yang tidak tersedia", (await dialog()) === "Pindah cabang" && txt.includes(local.name), txt.replace(/\n/g, " "));
      await page.screenshot({ path: `${out}/${cur}-390-2b-pindah-cabang.png` });
      await page.getByRole("button", { name: "Batal" }).click();
      await sleep(400);
      const stay = await picker.getByRole("radio", { name: local.branches[0] }).getAttribute("aria-checked");
      check("cabang: Batal tidak jadi pindah cabang", stay === "true" && (await page.evaluate((k) => localStorage.getItem(k), cartKey)).includes(local.name));
      await picker.getByRole("radio", { name: other.name }).click();
      await sleep(500);
      await page.getByRole("button", { name: "Hapus dan pindah" }).click();
      await sleep(400);
      const moved = await picker.getByRole("radio", { name: other.name }).getAttribute("aria-checked");
      check("cabang: Hapus dan pindah menghapus menu dan pindah cabang", moved === "true" && !(await page.evaluate((k) => localStorage.getItem(k), cartKey)).includes(local.name));
      await page.evaluate(([k, bk, b]) => (localStorage.removeItem(k), localStorage.setItem(bk, b)), [cartKey, `sopan-branch:${slug}`, local.branches[0]]);
      await page.reload();
      await sleep(1200);
    }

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
      await page.screenshot({ path: `${out}/${cur}-390-2-opsi.png` });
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
      await page.screenshot({ path: `${out}/${cur}-390-3-promo.png` });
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
    check("checkout: Antar terpilih default", /Antar/.test(await page.locator("[aria-label='Tipe pesanan'] [role=radio][aria-checked=true]").innerText()));
    const map = await page.$eval("iframe", (f) => decodeURIComponent(f.src));
    check("checkout: peta berpusat di alamat resto", map.includes(data.address), map);
    const orderImgs = await page.$$eval("form ul img", (i) => i.filter((x) => x.naturalWidth > 0).length);
    const orderLines = await page.locator("form ul li").count();
    check("checkout: foto produk di Pesanan kamu", orderImgs === orderLines && orderLines > 0, `${orderImgs}/${orderLines}`);
    await page.screenshot({ path: `${out}/${cur}-390-4-checkout.png` });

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
    if (data.branches) {
      const radios = page.locator("[role=radiogroup][aria-label='Pilih cabang'] [role=radio]");
      check("checkout: pilihan cabang tampil", (await radios.count()) === data.branches.length, `${await radios.count()} cabang`);
      // Search next to the last branch: it gets the "Terdekat" label. It becomes the selected one, unless the cart
      // holds a menu it doesn't sell (radio disabled); then the first branch that sells everything stays selected.
      const far = data.branches.at(-1);
      const farRadio = radios.filter({ hasText: far.name });
      const want = (await farRadio.isDisabled()) ? (await radios.evaluateAll((r) => r.find((x) => !x.disabled)?.textContent)) ?? "" : far.name;
      await page.fill("#map-search", far.address.split(",").slice(-3).join(","));
      await page.press("#map-search", "Enter");
      await page.waitForFunction(() => /Terdekat/.test(document.querySelector("[aria-label='Pilih cabang']")?.textContent ?? ""), null, { timeout: 20000 }).catch(() => {});
      await sleep(500);
      const sel = await page.locator("[role=radiogroup][aria-label='Pilih cabang'] [aria-checked=true]").innerText();
      check("checkout: cabang terdekat yang tersedia dipilih otomatis", /Terdekat/.test(await farRadio.innerText()) && want.startsWith(sel.split("\n")[0].replace("Terdekat", "").trim()), `${sel.replace(/\s+/g, " ")} (diharapkan: ${want.slice(0, 20)})`);
      const summary = await page.locator("dl").innerText();
      check("checkout: ongkir dihitung dari cabang", /Ongkir\s*Rp/.test(summary), summary.replace(/\s+/g, " "));
      await page.screenshot({ path: `${out}/${cur}-390-4b-cabang.png` });
    }
    await page.fill("#name", "QA Sopan");
    await page.fill("#phone", "081200000000");
    await pay.click();
    await page.waitForURL(/konfirmasi/, { timeout: 15000 });
    await sleep(1200);
    await page.screenshot({ path: `${out}/${cur}-390-5-konfirmasi.png` });
    const wa = decodeURIComponent((await page.getAttribute("a[href^='https://wa.me']", "href")) ?? "");
    check("konfirmasi: link WA ke nomor resto", wa.startsWith(`https://wa.me/${data.whatsapp}?`), wa.split("?")[0]);
    check("konfirmasi: pesan WA berisi pesanan dan titik lokasi", /Total: Rp/.test(wa) && /Titik lokasi:/.test(wa));
    if (data.branches) check("konfirmasi: pesan WA berisi cabang dan ongkir", /Cabang: /.test(wa) && /Ongkir: Rp/.test(wa));
  }

  // Once per restaurant with opening hours: behaviour when the shop is closed (pretend it is 22.00 WIB).
  if (data.schedule) {
    cur = templates[0];
    await fresh();
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.clock.setFixedTime(new Date("2026-12-01T15:00:00Z"));
    await page.goto(`${base}/r/${slug}/${cur}`);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await sleep(1500);
    const notice = await page.locator("main").innerText();
    check("tutup: beranda menjelaskan jam operasional dan pesan diproses besok", /Sedang tutup/.test(notice) && /diproses besok/.test(notice) && notice.includes(`${data.schedule.open.replace(":", ".")} sampai ${data.schedule.close.replace(":", ".")}`));
    await page.screenshot({ path: `${out}/${cur}-390-6-tutup-beranda.png` });
    const item = plain ?? items.find((i) => i.available && i.opts.length === 0) ?? null;
    if (item) {
      await page.getByRole("button", { name: new RegExp(`^Tambah ${esc(item.name)}`) }).first().click();
      await sleep(700);
      const pop = page.locator("dialog[data-closed-notice][open]");
      check("tutup: pop up muncul saat tambah ke keranjang", (await pop.count()) === 1 && /diproses besok/.test(await pop.innerText()));
      await page.screenshot({ path: `${out}/${cur}-390-7-tutup-popup.png` });
      await pop.getByRole("button", { name: /mengerti/ }).click();
      await sleep(300);
      check("tutup: pop up bisa ditutup", (await page.locator("dialog[data-closed-notice][open]").count()) === 0);
      await page.keyboard.press("Escape");
      await sleep(300);
      await page.goto(`${base}/r/${slug}/${cur}/checkout`);
      await page.waitForSelector("#map-search", { timeout: 15000 });
      await sleep(800);
      check("tutup: pop up muncul di form pesan", (await page.locator("dialog[data-closed-notice][open]").count()) === 1);
    } else check("tutup: pop up muncul saat tambah ke keranjang", true, "dilewati: semua menu punya opsi");
  }

  // Once per restaurant: the link sent to leads, the template switcher and the Sopan logo link.
  cur = templates[0];
  await fresh();
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(`${base}/r/${slug}`);
  check("link /r/<slug> membuka template utama", p.url().endsWith(`/r/${slug}/${templates[0]}`), p.url());
  const pills = await p.$$eval(".sopan-banner nav a", (a) => a.map((x) => x.textContent));
  check("tombol pindah template di banner", pills.length === (templates.length > 1 ? templates.length : 0), pills.join(", ") || "tidak ada (1 template)");
  const sopan = await p.getAttribute(".sopan-banner a[aria-label^='Sopan']", "href");
  check("logo Sopan mengarah ke sopan.id", sopan === "https://www.sopan.id", sopan ?? "");
  if (templates.length > 1) {
    await p.locator(".sopan-banner nav a").nth(1).click();
    await p.waitForURL(new RegExp(`/r/${slug}/${templates[1]}$`), { timeout: 15000 }).catch(() => {});
    check("klik tombol template berpindah versi", p.url().endsWith(`/${templates[1]}`), p.url());
  }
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
