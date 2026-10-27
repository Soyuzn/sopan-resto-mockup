// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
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
