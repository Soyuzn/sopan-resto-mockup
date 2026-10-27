"use client";

import { useEffect, useRef } from "react";

// Native <dialog> for focus trap and Esc. Bottom sheet on mobile, right drawer on desktop.
export default function Sheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={label}
      className="sheet m-0 mt-auto max-h-[85dvh] w-full max-w-none bg-page text-ink backdrop:bg-black/60 md:mt-0 md:ml-auto md:h-dvh md:max-h-none md:w-[440px]"
    >
      <div className="flex h-full max-h-[inherit] flex-col border-t border-line md:border-t-0 md:border-l">{children}</div>
    </dialog>
  );
}

export function SheetClose({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="flex size-11 shrink-0 items-center justify-center text-2xl text-muted hover:text-ink" aria-label={label}>
      ×
    </button>
  );
}
