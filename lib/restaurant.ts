import fs from "node:fs";
import path from "node:path";

export type MenuItem = {
  name: string;
  description: string;
  price: number;
  image: string;
  available: boolean;
};

export type Category = { name: string; items: MenuItem[] };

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
  categories: Category[];
  meta: {
    scheme: "a" | "b";
    sources: string[];
    needsConfirmation: string[];
  };
};

const DIR = path.join(process.cwd(), "data/restaurants");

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
  if (typeof d.heroImage === "string" && !d.heroImage.startsWith("/")) e.push("heroImage harus path lokal yang diawali /");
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
        if (typeof it?.available !== "boolean") e.push(`${q}.available harus true atau false`);
      });
    });
  const m = d.meta;
  if (!m || (m.scheme !== "a" && m.scheme !== "b")) e.push('meta.scheme harus "a" atau "b"');
  if (!Array.isArray(m?.sources)) e.push("meta.sources harus array");
  if (!Array.isArray(m?.needsConfirmation)) e.push("meta.needsConfirmation harus array");
  return e;
}
