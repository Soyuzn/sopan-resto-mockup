"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import type { MenuItem, OptionGroup } from "@/lib/restaurant";
import { btnPrimary } from "./ui";

// Figma "Menu / nasi-goreng" (3911:1345): 104px photo, name, 1-line description, price + action.
// Tambah opens the option sheet when the dish has options, otherwise adds and opens the cart.
export default function DishCard({ id, item, options }: { id: string; item: MenuItem; options: OptionGroup[] }) {
  const { countOf, add, setOpen, setPicking } = useCart();
  const n = countOf(id);
  const onAdd = () => {
    if (options.length) return setPicking({ id, item, options });
    add({ id, name: item.name, price: item.price, image: item.image });
    setOpen(true);
  };
  return (
    <article className="reveal flex items-center gap-4 py-3 md:h-[132px] md:gap-5 md:py-0">
      <Image src={item.image} alt={item.name} width={104} height={104} className="size-[88px] shrink-0 rounded-[4px] object-cover md:size-[104px]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-2">
        <h3 className="font-display text-xl leading-6 md:text-2xl md:leading-7">{item.name}</h3>
        <p className="truncate text-sm leading-5 text-muted">{item.description}</p>
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-lg text-brand md:text-[21px] md:leading-[30px]">{rupiah(item.price)}</p>
          <button
            type="button"
            disabled={!item.available}
            onClick={onAdd}
            className={`${btnPrimary} press relative w-[104px] md:w-[116px]`}
            aria-label={item.available ? `Tambah ${item.name}${n ? `, ${n} di keranjang` : ""}` : `${item.name} habis`}
          >
            {item.available ? "+ Tambah" : "Habis"}
            {n > 0 && (
              <span key={n} className="bump absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-page bg-ink text-xs text-page">
                {n}
              </span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
