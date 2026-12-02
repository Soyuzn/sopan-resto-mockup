"use client";

import { useCart } from "@/lib/cart";
import { dot } from "@/lib/schedule";

// Homepage info: opening hours with live status, the "order now, processed next opening" rule,
// and for multi-branch shops the branch the order comes from (menu availability follows it).
export default function OpenNotice() {
  const { schedule, status, branch, setBranch, branchNames, allowedBranches } = useCart();
  if (!schedule && branchNames.length < 2) return null;
  const blocked = branchNames.filter((b) => !allowedBranches.includes(b));
  return (
    <div style={{ "--d": "480ms" } as React.CSSProperties} className="rise mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pb-3 text-sm leading-5 md:px-16">
      {schedule && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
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
      )}
      {branchNames.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Pesan dari cabang:</span>
          <div role="radiogroup" aria-label="Cabang pesanan" className="flex gap-2">
            {branchNames.map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={branch === b}
                disabled={!allowedBranches.includes(b)}
                onClick={() => setBranch(b)}
                className={`press border px-3 py-1.5 text-sm font-bold transition-colors disabled:opacity-40 ${branch === b ? "border-brand bg-brand text-onbrand" : "border-line hover:border-brand"}`}
              >
                {b}
              </button>
            ))}
          </div>
          {blocked.length > 0 && <p className="w-full text-xs text-muted">{blocked.join(" dan ")} belum bisa dipilih karena keranjangmu berisi menu yang tidak tersedia di sana.</p>}
        </div>
      )}
    </div>
  );
}
