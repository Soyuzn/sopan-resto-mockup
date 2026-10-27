"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import type { MenuItem } from "@/lib/restaurant";
import QtyStepper from "./QtyStepper";
import { btnPrimary } from "./ui";

// Figma "Menu / nasi-goreng" (3911:1345): 104px photo, name, 1-line description, price + action.
export default function DishCard({ id, item }: { id: string; item: MenuItem }) {
  const { qty, add, setQty } = useCart();
  const n = qty(id);
  return (
    <article className="flex items-center gap-4 py-3 md:h-[132px] md:gap-5 md:py-0">
      <Image src={item.image} alt={item.name} width={104} height={104} className="size-[88px] shrink-0 rounded-[4px] object-cover md:size-[104px]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-2">
        <h3 className="font-display text-xl leading-6 md:text-2xl md:leading-7">{item.name}</h3>
        <p className="truncate text-sm leading-5 text-muted">{item.description}</p>
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-lg text-brand md:text-[21px] md:leading-[30px]">{rupiah(item.price)}</p>
          {!item.available ? (
            <button type="button" disabled className={`${btnPrimary} w-[104px] md:w-[116px]`}>
              Habis
            </button>
          ) : n > 0 ? (
            <QtyStepper qty={n} name={item.name} onChange={(q) => setQty(id, q)} className="w-[104px] md:w-[116px]" />
          ) : (
            <button type="button" onClick={() => add({ id, name: item.name, price: item.price, image: item.image })} className={`${btnPrimary} w-[104px] md:w-[116px]`}>
              + Tambah
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
