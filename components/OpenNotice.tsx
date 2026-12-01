"use client";

import { useCart } from "@/lib/cart";
import { dot } from "@/lib/schedule";

// Homepage info: opening hours, live open/closed status, and the "order now, processed next opening" rule.
export default function OpenNotice() {
  const { schedule, status } = useCart();
  if (!schedule) return null;
  return (
    <div style={{ "--d": "480ms" } as React.CSSProperties} className="rise mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-1.5 px-4 pb-3 text-sm leading-5 md:px-16">
      {status !== "unknown" && (
        <span className="inline-flex items-center gap-1.5 border border-line px-2.5 py-0.5 text-xs font-bold">
          <span className={`size-2 rounded-full ${status === "open" ? "bg-green-500" : "bg-red-500"}`} />
          {status === "open" ? `Buka, tutup pukul ${dot(schedule.close)}` : "Sedang tutup"}
        </span>
      )}
      <p className="text-muted">
        Jam operasional {dot(schedule.open)} sampai {dot(schedule.close)} WIB. Kalau toko tutup, kamu tetap bisa pesan sekarang dan pesanan langsung diproses besok.
      </p>
    </div>
  );
}
