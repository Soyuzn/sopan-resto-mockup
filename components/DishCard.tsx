"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart";
import { rupiah, type Template } from "@/lib/format";
import type { MenuItem, OptionGroup } from "@/lib/restaurant";
import { btnPrimary, btnSecondary } from "./ui";

// Menu item per template. Classic: Figma "Menu / nasi-goreng" (3911:1345). Luxury: 3911:1159.
// Simple, editorial and playful follow their reference frames (3893:1575, 3893:1204, 3893:462).
// Tambah opens the option sheet when the dish has options, otherwise adds and opens the cart.
export default function DishCard({ id, item, options, template, crumb }: { id: string; item: MenuItem; options: OptionGroup[]; template: Template; crumb: string }) {
  const { countOf, add, setOpen, setPicking } = useCart();
  const n = countOf(id);
  const onAdd = () => {
    if (options.length) return setPicking({ id, item, options });
    add({ id, name: item.name, price: item.price, image: item.image });
    setOpen(true);
  };

  const button = (extra: string) => (
    <button
      type="button"
      disabled={!item.available}
      onClick={onAdd}
      className={`${template === "luxury" || template === "editorial" ? btnSecondary : btnPrimary} press relative ${extra}`}
      aria-label={item.available ? `Tambah ${item.name}${n ? `, ${n} di keranjang` : ""}` : `${item.name} habis`}
    >
      {item.available ? "+ Tambah" : "Habis"}
      {n > 0 && (
        <span key={n} className="bump absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-page bg-ink text-xs text-page">
          {n}
        </span>
      )}
    </button>
  );
  const name = "font-display text-xl leading-6 md:text-2xl md:leading-7 luxury:uppercase luxury:text-[22px] md:luxury:text-2xl";
  const desc = "truncate text-sm leading-5 text-card-muted";

  if (template === "simple") {
    return (
      <article className="flex h-full flex-col gap-1.5">
        <div className="relative mb-1.5 aspect-[4/3] overflow-hidden bg-backdrop">
          <Image src={item.image} alt={item.name} fill sizes="(min-width: 768px) 420px, 50vw" className="object-cover" />
        </div>
        <h3 className="font-display text-base leading-5 font-bold md:text-lg">{item.name}</h3>
        <p className={desc}>{item.description}</p>
        <div className="mt-auto flex flex-col gap-2 pt-1 md:flex-row md:items-center md:justify-between">
          <p className="text-[15px] font-bold text-brand md:text-base">{rupiah(item.price)}</p>
          {button("w-full md:w-[116px]")}
        </div>
      </article>
    );
  }

  if (template === "playful") {
    return (
      <article className="flex h-full flex-col bg-card p-3 text-card-ink md:p-4">
        <p className="truncate font-mono text-[10px] text-card-muted uppercase">{crumb}</p>
        <div className="mt-2 flex gap-3">
          <Image src={item.image} alt={item.name} width={88} height={88} className="size-16 shrink-0 object-cover md:size-[88px]" />
          <div className="min-w-0">
            <h3 className="font-display text-2xl leading-7 uppercase md:text-[26px]">{item.name}</h3>
            <p className={desc}>{item.description}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-card-muted/30 pt-3">
          <p className="font-mono text-[15px]">{rupiah(item.price)}</p>
          {button("w-[116px]")}
        </div>
      </article>
    );
  }

  // Row layouts: classic, luxury, editorial.
  return (
    <article className="flex items-center gap-4 py-3 md:min-h-[132px] md:gap-5 md:py-0 luxury:md:min-h-[154px]">
      <Image
        src={item.image}
        alt={item.name}
        width={104}
        height={116}
        className="size-[88px] shrink-0 rounded-[var(--ds-photo-radius)] object-cover md:size-[104px] luxury:h-[98px] md:luxury:h-[116px]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-2">
        <h3 className={name}>{item.name}</h3>
        <p className={desc}>{item.description}</p>
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-lg text-brand md:text-[21px] md:leading-[30px] luxury:font-sans luxury:font-bold md:luxury:text-lg editorial:font-sans editorial:font-bold md:editorial:text-lg">
            {rupiah(item.price)}
          </p>
          {button("w-[104px] md:w-[116px]")}
        </div>
      </div>
    </article>
  );
}
