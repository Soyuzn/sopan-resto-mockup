"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { dot, processLabel } from "@/lib/schedule";
import { btnPrimary } from "./ui";

// Pop up shown once when someone adds to cart or opens the order form while the shop is closed.
export default function ClosedDialog() {
  const { closedNotice, setClosedNotice, schedule } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (closedNotice && !d.open) d.showModal();
    if (!closedNotice && d.open) d.close();
  }, [closedNotice]);

  if (!schedule) return null;
  return (
    <dialog
      ref={ref}
      data-closed-notice
      onClose={() => setClosedNotice(false)}
      onClick={(e) => e.target === ref.current && setClosedNotice(false)}
      aria-label="Toko sedang tutup"
      className="m-auto w-[min(92vw,420px)] border border-line bg-page p-6 text-ink backdrop:bg-black/60"
    >
      <h2 className="font-display text-[26px] leading-8">Toko sedang tutup</h2>
      <p className="mt-3 text-[15px] leading-6 text-muted">
        Jam operasional {dot(schedule.open)} sampai {dot(schedule.close)} WIB. Kamu tetap bisa pesan sekarang, pesananmu akan diproses {processLabel(schedule, new Date())}.
      </p>
      <button type="button" onClick={() => setClosedNotice(false)} className={`${btnPrimary} press mt-5 w-full`}>
        Oke, mengerti
      </button>
    </dialog>
  );
}
