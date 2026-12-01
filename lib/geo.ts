export type Point = { lat: number; lng: number };

export function haversineKm(a: Point, b: Point) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// shortcut: straight-line distance x1.3 as a road estimate, no routing API. Swap for a routing API when real ongkir is needed.
export const roadKm = (a: Point, b: Point) => haversineKm(a, b) * 1.3;

export type Delivery = { baseFee: number; baseKm: number; perKm: number };

// Flat fee up to baseKm, then perKm for each started km after that.
export const shippingFor = (km: number, d: Delivery) => d.baseFee + Math.max(0, Math.ceil(km - d.baseKm)) * d.perKm;

// A pin is either "lat,lng" (GPS button) or free text (search box / typed address).
export async function resolvePin(pin: string): Promise<Point | null> {
  const m = pin.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (m) return { lat: +m[1], lng: +m[2] };
  // shortcut: keyless OpenStreetMap Nominatim, fine for a mock (1 request per search); use a paid geocoder for real traffic.
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=${encodeURIComponent(pin)}`);
  const [hit] = (await res.json()) as { lat: string; lon: string }[];
  return hit ? { lat: +hit.lat, lng: +hit.lon } : null;
}
