"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import QtyStepper from "./QtyStepper";
import { btnPrimary, btnSecondary } from "./ui";

// Figma "Clean / Cart / Desktop" (3895:1606) as a sheet: bottom sheet on mobile, right drawer on desktop.
export default function CartSheet({ name }: { name: string }) {
  const { lines, subtotal, setQty, open, setOpen, slug } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === ref.current && setOpen(false)}
      aria-label="Keranjang"
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none bg-page text-ink backdrop:bg-black/60 md:mt-0 md:ml-auto md:h-dvh md:max-h-none md:w-[440px]"
    >
      <div className="flex h-full max-h-[inherit] flex-col border-t border-line md:border-t-0 md:border-l">
        <div className="flex items-center justify-between px-4 pt-4 md:px-6 md:pt-6">
          <div>
            <h2 className="font-display text-[28px]">Keranjangmu</h2>
            <p className="text-sm text-muted">{name}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="flex size-11 items-center justify-center text-2xl text-muted hover:text-ink" aria-label="Tutup keranjang">
            ×
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-col items-start gap-4 p-4 md:p-6">
            <p className="text-muted">Keranjang masih kosong. Yuk pilih menu dulu.</p>
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>
              Lihat menu
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line/60 overflow-y-auto px-4 md:px-6">
              {lines.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-4">
                  <Image src={l.image} alt="" width={64} height={64} className="size-16 shrink-0 rounded-[4px] object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg leading-6">{l.name}</p>
                      <p className="shrink-0 text-sm text-ink">{rupiah(l.price * l.qty)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QtyStepper qty={l.qty} name={l.name} onChange={(q) => setQty(l.id, q)} className="w-[116px]" />
                      <button type="button" onClick={() => setQty(l.id, 0)} className="h-11 px-2 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-t border-line p-4 md:p-6">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-display text-2xl">{rupiah(subtotal)}</span>
              </div>
              <p className="text-xs text-muted">Ongkir dikonfirmasi oleh resto.</p>
              <Link href={`/r/${slug}/checkout`} onClick={() => setOpen(false)} className={`${btnPrimary} w-full`}>
                Lanjut checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
