"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { btnPrimary, btnSecondary } from "./ui";

// Asked when switching to a branch that doesn't sell some cart lines: stay, or remove them and switch.
export default function BranchDialog() {
  const { switching, resolveSwitch, branchNames } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (switching && !d.open) d.showModal();
    if (!switching && d.open) d.close();
  }, [switching]);

  if (branchNames.length < 2) return null;
  const to = switching?.branch;
  return (
    <dialog
      ref={ref}
      onClose={() => resolveSwitch(false)}
      onClick={(e) => e.target === ref.current && resolveSwitch(false)}
      aria-label="Pindah cabang"
      className="m-auto w-[min(92vw,420px)] border border-line bg-page p-6 text-ink backdrop:bg-black/60"
    >
      <h2 className="font-display text-[26px] leading-8">Pindah ke cabang {to}?</h2>
      <p className="mt-3 text-[15px] leading-6 text-muted">Menu ini tidak tersedia di cabang {to}, jadi akan dihapus dari keranjang kalau kamu pindah:</p>
      <ul data-blocking className="mt-3 space-y-1 border-y border-line py-3 text-[15px]">
        {switching?.blocking.map((l) => (
          <li key={l.id} className="flex justify-between gap-3">
            <span>
              {l.name}
              {l.variant && <span className="text-muted"> ({l.variant})</span>}
            </span>
            <span className="shrink-0 text-muted">
              {l.qty}x, hanya di {l.branches?.join(" dan ")}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => resolveSwitch(false)} className={`${btnSecondary} press`}>
          Batal
        </button>
        <button type="button" onClick={() => resolveSwitch(true)} className={`${btnPrimary} press`}>
          Hapus dan pindah
        </button>
      </div>
    </dialog>
  );
}
