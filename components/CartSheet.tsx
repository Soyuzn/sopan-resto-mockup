"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import PromoBanner from "./PromoBanner";
import QtyStepper from "./QtyStepper";
import Sheet, { SheetClose } from "./Sheet";
import { btnPrimary, btnSecondary } from "./ui";

// Figma "Clean / Cart / Desktop" (3895:1606) as a sheet: bottom sheet on mobile, right drawer on desktop.
export default function CartSheet({ name }: { name: string }) {
  const { lines, subtotal, discount, total, setQty, open, setOpen, base, autoShipping } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onClose={close} label="Keranjang">
      <div className="flex items-center justify-between px-4 pt-4 md:px-6 md:pt-6">
        <div>
          <h2 className="font-display text-[28px]">Keranjangmu</h2>
          <p className="text-sm text-muted">{name}</p>
        </div>
        <SheetClose onClick={close} label="Tutup keranjang" />
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-4 p-4 md:p-6">
          <p className="text-muted">Keranjang masih kosong. Yuk pilih menu dulu.</p>
          <button type="button" onClick={close} className={btnSecondary}>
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
                    <div className="min-w-0">
                      <p className="font-display text-lg leading-6">{l.name}</p>
                      {l.variant && <p className="text-xs text-muted">{l.variant}</p>}
                    </div>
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
            <PromoBanner />
            <div className="flex items-baseline justify-between">
              <span className="text-muted">Subtotal</span>
              <span className={discount ? "text-sm text-muted line-through" : "font-display text-2xl"}>{rupiah(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Setelah diskon</span>
                <span className="font-display text-2xl">{rupiah(total)}</span>
              </div>
            )}
            <p className="text-xs text-muted">{autoShipping ? "Ongkir dihitung di checkout dari cabang terdekat." : "Ongkir dikonfirmasi oleh resto."}</p>
            <Link href={`${base}/checkout`} onClick={close} className={`${btnPrimary} press w-full`}>
              Lanjut checkout
            </Link>
          </div>
        </>
      )}
    </Sheet>
  );
}
