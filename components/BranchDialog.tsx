"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { btnPrimary, btnSecondary } from "./ui";

// Asks to remove the blocking lines when a menu from another branch is added (menus of different branches never share a cart).
export default function BranchDialog() {
  const { conflict, resolveConflict, branchNames } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (conflict && !d.open) d.showModal();
    if (!conflict && d.open) d.close();
  }, [conflict]);

  if (branchNames.length < 2) return null;
  const where = (conflict?.line.branches ?? branchNames).join(" dan ");
  return (
    <dialog
      ref={ref}
      data-branch-conflict
      onClose={() => resolveConflict(false)}
      onClick={(e) => e.target === ref.current && resolveConflict(false)}
      aria-label="Menu beda cabang"
      className="m-auto w-[min(92vw,420px)] border border-line bg-page p-6 text-ink backdrop:bg-black/60"
    >
      <h2 className="font-display text-[26px] leading-8">Menu beda cabang</h2>
      <p className="mt-3 text-[15px] leading-6 text-muted">
        {conflict?.line.name} tersedia di cabang {where}. Menu dari cabang berbeda tidak bisa digabung dalam satu keranjang. Hapus menu ini dari
        keranjang supaya bisa menambahkan {conflict?.line.name}?
      </p>
      <ul className="mt-3 space-y-1 border-y border-line py-3 text-[15px]" data-blocking>
        {conflict?.blocking.map((l) => (
          <li key={l.id} className="flex justify-between gap-3">
            <span>
              {l.name}
              {l.variant && <span className="text-muted"> ({l.variant})</span>}
            </span>
            <span className="text-muted">
              {l.qty}x, {(l.branches ?? branchNames).join(" dan ")}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => resolveConflict(false)} className={`${btnSecondary} press`}>
          Batal
        </button>
        <button type="button" onClick={() => resolveConflict(true)} className={`${btnPrimary} press`}>
          Hapus dan tambah
        </button>
      </div>
    </dialog>
  );
}
