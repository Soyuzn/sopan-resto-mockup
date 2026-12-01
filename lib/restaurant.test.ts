// Run: npm test
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { discountFor } from "./format.ts";
import { roadKm, shippingFor } from "./geo.ts";
import { isOpen, processLabel } from "./schedule.ts";
import { getRestaurant, listSlugs, validate } from "./restaurant.ts";

test("every data file is valid", () => {
  for (const slug of listSlugs()) assert.ok(getRestaurant(slug));
});

test("validator reports readable errors", () => {
  const d = structuredClone(getRestaurant("contoh")!) as unknown as Record<string, unknown>;
  d.whatsapp = "+62 812";
  d.brandColor = "gold";
  (d.categories as { items: { price: unknown }[] }[])[0].items[0].price = "32.000";
  const e = validate(d, "contoh");
  assert.equal(e.length, 3, e.join("\n"));
  assert.match(e.join(), /whatsapp[^]*brandColor[^]*price/);
});

test("validator rejects missing image files", () => {
  const d = structuredClone(getRestaurant("contoh")!) as unknown as Record<string, unknown>;
  d.heroImage = "/library/tidak-ada.webp";
  assert.match(validate(d, "contoh").join(), /heroImage tidak ditemukan/);
});

test("every library photo in the manifest exists", () => {
  const lib = JSON.parse(fs.readFileSync("data/library.json", "utf8")) as { photos: { image: string }[] };
  for (const p of lib.photos) assert.ok(fs.existsSync(`public${p.image}`), p.image);
});

test("validator checks template and brand contrast", () => {
  const d = structuredClone(getRestaurant("contoh")!) as unknown as Record<string, unknown>;
  delete d.templates;
  d.template = "retro";
  assert.match(validate(d, "contoh").join(), /template "retro" tidak dikenal/);
  d.template = "simple";
  d.brandColor = "#f6f3e8"; // cream on white
  assert.match(validate(d, "contoh").join(), /kurang kontras di template simple/);
  d.brandColor = "#de392d";
  assert.equal(validate(d, "contoh").length, 0);
  delete d.template;
  d.templates = ["simple", "simple"];
  assert.match(validate(d, "contoh").join(), /1 sampai 3 template berbeda/);
  // A mid-tone red reads on white, sage and black, so all three pass together.
  d.templates = ["simple", "editorial", "playful"];
  assert.equal(validate(d, "contoh").length, 0, validate(d, "contoh").join());
  d.brandColor = "#34462e"; // dark green: fine on sage, unreadable on black
  assert.match(validate(d, "contoh").join(), /kurang kontras di template playful/);
});

test("validator checks options and promo", () => {
  const d = structuredClone(getRestaurant("contoh")!) as unknown as Record<string, unknown>;
  (d.categories as { options?: unknown }[])[0].options = [{ name: "Level pedas", required: "ya", choices: [{ name: "Pedas", price: 0 }] }];
  d.promo = { minSubtotal: 100000, percent: 150 };
  const e = validate(d, "contoh");
  assert.equal(e.length, 3, e.join("\n"));
});

test("discount applies from minSubtotal and respects the cap", () => {
  const promo = { minSubtotal: 100000, percent: 55, maxDiscount: 30000 };
  assert.equal(discountFor(99000, promo), 0);
  assert.equal(discountFor(50000, { minSubtotal: 50000, percent: 55 }), 27500);
  assert.equal(discountFor(100000, promo), 30000);
  assert.equal(discountFor(100000, undefined), 0);
});

test("opening hours use Jakarta time and say when a late order is processed", () => {
  const s = { open: "09:00", close: "19:00" };
  assert.equal(isOpen(s, new Date("2026-12-01T03:00:00Z")), true); // 10.00 WIB
  assert.equal(isOpen(s, new Date("2026-12-01T12:00:00Z")), false); // 19.00 WIB, closing time itself is closed
  assert.equal(processLabel(s, new Date("2026-12-01T12:00:00Z")), "besok pukul 09.00");
  assert.equal(processLabel(s, new Date("2026-11-30T22:00:00Z")), "hari ini pukul 09.00"); // 05.00 WIB
});

test("ongkir follows the nearest branch", () => {
  const d = { baseFee: 10000, baseKm: 3, perKm: 3000 };
  assert.equal(shippingFor(2.5, d), 10000);
  assert.equal(shippingFor(4.2, d), 16000); // 2 started km over the base
  const cipete = { lat: -6.2602, lng: 106.7973 };
  const bintaro = { lat: -6.2775, lng: 106.7232 };
  const customer = { lat: -6.2615, lng: 106.81 }; // next to Cipete
  assert.ok(roadKm(customer, cipete) < roadKm(customer, bintaro));
});
