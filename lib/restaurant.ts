import fs from "node:fs";
import path from "node:path";
import { contrast, TEMPLATES, type Promo, type Template } from "./format.ts";
import type { Delivery } from "./geo.ts";
import type { Schedule } from "./schedule.ts";

export type { Promo, Template };

// Single-choice group, e.g. "Level pedas" or "Ukuran". price is the extra charge (0 = free).
export type OptionGroup = { name: string; required: boolean; choices: { name: string; price: number }[] };

export type MenuItem = {
  name: string;
  description: string;
  price: number;
  image: string;
  available: boolean;
  options?: OptionGroup[];
  // Branch names that sell this item; missing = every branch.
  branches?: string[];
};

// Category options apply to every item in it unless the item sets its own `options` ([] = none).
export type Category = { name: string; items: MenuItem[]; options?: OptionGroup[] };


// Branch with coordinates; checkout picks the nearest one to the customer and prices ongkir from it.
export type Branch = { name: string; address: string; lat: number; lng: number };

export type Restaurant = {
  slug: string;
  name: string;
  tagline: string;
  city: string;
  address: string;
  hours: string;
  whatsapp: string;
  brandColor: string;
  heroImage: string;
  // 1 to 3 templates; the first is the main version at /r/<slug>. `template` is the older single-template form.
  templates?: Template[];
  template?: Template;
  // Optional logo from the restaurant's own website, shown in the header instead of the text name.
  logo?: string;
  // Short punchy hero line for simple/playful/luxury, e.g. "Ayam kremes. Bikin nagih." Falls back to name.
  headline?: string;
  categories: Category[];
  promo?: Promo;
  // Optional daily opening hours (WIB). Outside them, ordering still works and a notice says it is processed next opening.
  schedule?: Schedule;
  // Optional: 2+ branches and ongkir rules. Checkout then picks the nearest branch and calculates ongkir.
  branches?: Branch[];
  delivery?: Delivery;
  // false hides "Makan di tempat" at checkout (online-only shops).
  dineIn?: boolean;
  // Optional override for the template's accent color (e.g. playful's neon line).
  accentColor?: string;
  // Logo already works on the template background (transparent PNG), so no white chip behind it.
  logoPlain?: boolean;
  meta: {
    scheme: "a" | "b";
    sources: string[];
    needsConfirmation: string[];
  };
};

const DIR = path.join(process.cwd(), "data/restaurants");

export const templatesOf = (r: Pick<Restaurant, "templates" | "template">): Template[] => r.templates ?? (r.template ? [r.template] : ["classic"]);

export function listSlugs(): string[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""));
}

export function getRestaurant(slug: string): Restaurant | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const errors = validate(data, slug);
  if (errors.length) {
    throw new Error(`data/restaurants/${slug}.json tidak valid:\n- ${errors.join("\n- ")}`);
  }
  return data as Restaurant;
}

// Runs at build time for every JSON, so a bad lead file fails `npm run build` with a readable list.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- validating untyped JSON
export function validate(d: any, slug: string): string[] {
  const e: string[] = [];
  const str = (v: unknown, k: string) => {
    if (typeof v !== "string" || !v.trim()) e.push(`${k} harus string tidak kosong`);
  };
  if (!d || typeof d !== "object") return ["file bukan objek JSON"];
  for (const k of ["slug", "name", "tagline", "city", "address", "hours", "whatsapp", "brandColor", "heroImage"]) str(d[k], k);
  if (d.slug !== slug) e.push(`slug "${d.slug}" harus sama dengan nama file "${slug}"`);
  if (typeof d.whatsapp === "string" && !/^62\d{8,13}$/.test(d.whatsapp)) e.push("whatsapp harus format 62xxxxxxxxxx tanpa + atau spasi");
  if (typeof d.brandColor === "string" && !/^#[0-9a-fA-F]{6}$/.test(d.brandColor)) e.push("brandColor harus hex 6 digit, misal #b88f4d");
  if (d.templates !== undefined && d.template !== undefined) e.push("pakai templates saja, jangan template dan templates sekaligus");
  const ts: unknown[] = d.templates ?? [d.template ?? "classic"];
  if (!Array.isArray(ts) || ts.length < 1 || ts.length > 3 || new Set(ts).size !== ts.length) e.push("templates harus array 1 sampai 3 template berbeda");
  else
    for (const t of ts) {
      if (typeof t !== "string" || !(t in TEMPLATES)) {
        e.push(`template "${t}" tidak dikenal. Pilihan: ${Object.keys(TEMPLATES).join(", ")}`);
        continue;
      }
      // Prices and buttons use brandColor on the page background, so it has to stay readable in every chosen template.
      if (/^#[0-9a-fA-F]{6}$/.test(d.brandColor ?? "")) {
        const c = contrast(d.brandColor, TEMPLATES[t as Template].bg);
        if (c < 3) e.push(`brandColor ${d.brandColor} kurang kontras di template ${t} (${c.toFixed(2)}:1, minimal 3:1). Contoh yang aman: ${TEMPLATES[t as Template].brand}`);
      }
    }
  if (d.headline !== undefined && (typeof d.headline !== "string" || !d.headline.trim() || d.headline.length > 40)) e.push("headline harus teks pendek, maksimal 40 karakter");
  // Local images must exist, so a typo in a /library/... or /restaurants/... path fails the build.
  const file = (v: unknown, k: string) => {
    if (typeof v !== "string" || !v.trim()) return;
    if (!v.startsWith("/")) return e.push(`${k} harus path lokal yang diawali /`);
    if (!fs.existsSync(path.join(process.cwd(), "public", v))) e.push(`${k} tidak ditemukan: public${v}`);
  };
  file(d.heroImage, "heroImage");
  if (d.logo !== undefined) file(d.logo, "logo");
  if (!Array.isArray(d.categories) || d.categories.length === 0) e.push("categories harus array berisi minimal 1 kategori");
  else
    d.categories.forEach((c: { name?: unknown; items?: unknown[] } | null, i: number) => {
      const p = `categories[${i}]`;
      str(c?.name, `${p}.name`);
      if (!Array.isArray(c?.items) || c.items.length === 0) return e.push(`${p}.items harus array berisi minimal 1 menu`);
      (c.items as (Record<string, unknown> | null)[]).forEach((it: Record<string, unknown> | null, j: number) => {
        const q = `${p}.items[${j}]`;
        str(it?.name, `${q}.name`);
        if (typeof it?.description !== "string") e.push(`${q}.description harus string`);
        if (!Number.isInteger(it?.price) || (it?.price as number) < 0) e.push(`${q}.price harus bilangan bulat rupiah, misal 32000`);
        str(it?.image, `${q}.image`);
        file(it?.image, `${q}.image`);
        if (typeof it?.available !== "boolean") e.push(`${q}.available harus true atau false`);
        const ib = it?.branches;
        if (ib !== undefined && (!Array.isArray(ib) || ib.length === 0 || ib.some((n) => !d.branches?.some?.((b: { name?: unknown }) => b?.name === n))))
          e.push(`${q}.branches harus array nama cabang yang ada di branches`);
      });
    });
  const groups = (g: unknown, p: string) => {
    if (g === undefined) return;
    if (!Array.isArray(g)) return e.push(`${p} harus array`);
    g.forEach((o, i) => {
      const q = `${p}[${i}]`;
      str(o?.name, `${q}.name`);
      if (typeof o?.required !== "boolean") e.push(`${q}.required harus true atau false`);
      if (!Array.isArray(o?.choices) || o.choices.length < 2) return e.push(`${q}.choices harus array berisi minimal 2 pilihan`);
      o.choices.forEach((c: { name?: unknown; price?: unknown }, j: number) => {
        str(c?.name, `${q}.choices[${j}].name`);
        if (!Number.isInteger(c?.price) || (c.price as number) < 0) e.push(`${q}.choices[${j}].price harus bilangan bulat, 0 kalau gratis`);
      });
    });
  };
  if (Array.isArray(d.categories))
    d.categories.forEach((c: { options?: unknown; items?: { options?: unknown }[] } | null, i: number) => {
      groups(c?.options, `categories[${i}].options`);
      if (Array.isArray(c?.items)) c.items.forEach((it, j) => groups(it?.options, `categories[${i}].items[${j}].options`));
    });
  const pr = d.promo;
  if (pr !== undefined) {
    if (!Number.isInteger(pr?.minSubtotal) || pr.minSubtotal <= 0) e.push("promo.minSubtotal harus bilangan bulat rupiah");
    if (!Number.isInteger(pr?.percent) || pr.percent < 1 || pr.percent > 100) e.push("promo.percent harus 1 sampai 100");
    if (pr?.maxDiscount !== undefined && (!Number.isInteger(pr.maxDiscount) || pr.maxDiscount <= 0)) e.push("promo.maxDiscount harus bilangan bulat rupiah");
  }
  if (d.schedule !== undefined) {
    const t = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!t.test(d.schedule?.open ?? "") || !t.test(d.schedule?.close ?? "") || d.schedule.open >= d.schedule.close) e.push('schedule harus { "open": "09:00", "close": "19:00" } dengan open lebih awal dari close');
  }
  if (d.branches !== undefined) {
    if (!Array.isArray(d.branches) || d.branches.length < 1) e.push("branches harus array berisi minimal 1 cabang");
    else
      d.branches.forEach((b: { name?: unknown; address?: unknown; lat?: unknown; lng?: unknown } | null, i: number) => {
        str(b?.name, `branches[${i}].name`);
        str(b?.address, `branches[${i}].address`);
        if (typeof b?.lat !== "number" || typeof b?.lng !== "number") e.push(`branches[${i}] harus punya lat dan lng berupa angka`);
      });
    const dl = d.delivery;
    if (![dl?.baseFee, dl?.baseKm, dl?.perKm].every((n) => Number.isInteger(n) && n >= 0)) e.push("branches butuh delivery { baseFee, baseKm, perKm } berupa bilangan bulat");
  }
  if (d.dineIn !== undefined && typeof d.dineIn !== "boolean") e.push("dineIn harus true atau false");
  if (d.logoPlain !== undefined && typeof d.logoPlain !== "boolean") e.push("logoPlain harus true atau false");
  if (d.accentColor !== undefined && !/^#[0-9a-fA-F]{6}$/.test(d.accentColor)) e.push("accentColor harus hex 6 digit");
  const m = d.meta;
  if (!m || (m.scheme !== "a" && m.scheme !== "b")) e.push('meta.scheme harus "a" atau "b"');
  if (!Array.isArray(m?.sources)) e.push("meta.sources harus array");
  if (!Array.isArray(m?.needsConfirmation)) e.push("meta.needsConfirmation harus array");
  return e;
}
