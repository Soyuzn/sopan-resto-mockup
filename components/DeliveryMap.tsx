"use client";

import { useState } from "react";
import { field } from "./ui";

// shortcut: keyless Google Maps embed (`output=embed`), pin moves via search or GPS but can't be dragged.
// Upgrade to Leaflet/Maps JS if a draggable pin or reverse geocoding is ever needed.
export const mapsLink = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;

export default function DeliveryMap({ fallback, pin, onPin }: { fallback: string; pin: string; onPin: (pin: string, label?: string) => void }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  const search = () => {
    if (!query.trim()) return;
    setStatus("");
    onPin(query.trim(), query.trim());
  };

  const locate = () => {
    if (!navigator.geolocation) return setStatus("Browser ini tidak mendukung lokasi. Cari alamat secara manual, ya.");
    setStatus("Mencari lokasimu...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus("");
        onPin(`${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`);
      },
      (e) =>
        setStatus(
          e.code === e.PERMISSION_DENIED ? "Izin lokasi ditolak. Cari alamat secara manual, ya." : "Lokasi belum ketemu. Coba lagi atau cari alamat secara manual, ya.",
        ),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="map-search" className="text-sm font-semibold">
          Titik lokasi
        </label>
        <button type="button" onClick={locate} className="flex shrink-0 items-center gap-1.5 py-2 text-sm font-semibold whitespace-nowrap text-brand">
          <span className="icon size-4" style={{ "--src": "url(/icon-pin.svg)" } as React.CSSProperties} />
          Gunakan lokasi saat ini
        </button>
      </div>
      <div className="flex gap-2">
        <input
          id="map-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Enter searches the map instead of submitting the checkout form.
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), search())}
          className={field}
          placeholder="Cari nama jalan, gedung, atau kompleks"
          enterKeyHint="search"
        />
        <button type="button" onClick={search} className="press shrink-0 border border-line bg-page px-4 text-sm font-bold text-brand hover:border-brand">
          Cari
        </button>
      </div>
      <div className="relative h-56 overflow-hidden border border-line md:h-72">
        <iframe
          key={pin || fallback}
          title="Peta titik lokasi pengiriman"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(pin || fallback)}&z=16&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
        />
      </div>
      <p className="text-xs text-muted" aria-live="polite">
        {status || (pin ? "Pin sudah dipindah ke lokasimu. Resto akan menerima link titik ini." : "Peta masih menunjukkan area resto. Cari alamatmu atau pakai lokasi saat ini.")}
      </p>
    </div>
  );
}
