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
  const { countOf, add, setOpen, setPicking, branch, clashes } = useCart();
  const n = countOf(id);
  // Sold only at other branches than the one picked on the landing page.
  const elsewhere = item.branches && branch && !item.branches.includes(branch) ? item.branches.join(" dan ") : null;
  // Cart already holds menus of another branch; menus of different branches never share a cart.
  const clash = !elsewhere && clashes(item.branches);
  const note = clash && <p className="mt-2 text-xs leading-4 text-card-muted">Keranjangmu berisi menu dari cabang lain. Hapus dulu untuk pesan menu ini.</p>;
  const onAdd = () => {
    if (options.length) return setPicking({ id, item, options });
    if (add({ id, name: item.name, price: item.price, image: item.image, branches: item.branches })) setOpen(true);
  };

  const button = (extra: string) => (
    <button
      type="button"
      disabled={!item.available || !!elsewhere || clash}
      onClick={onAdd}
      className={`${template === "luxury" || template === "editorial" ? btnSecondary : btnPrimary} press relative ${extra}`}
      aria-label={!item.available ? `${item.name} habis` : elsewhere ? `${item.name} hanya di ${elsewhere}` : clash ? `${item.name} beda cabang dengan isi keranjang` : `Tambah ${item.name}${n ? `, ${n} di keranjang` : ""}`}
    >
      {!item.available ? "Habis" : elsewhere ? `Hanya di ${elsewhere}` : clash ? "Beda cabang" : "+ Tambah"}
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
        {note}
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
        {note}
      </article>
    );
  }

  // Figma "06 / Menu card" (3971:161): outlined paper card, photo with an arched top.
  if (template === "heritage") {
    return (
      <article className="flex h-full flex-col rounded-[var(--ds-card-radius)] border-[1.5px] border-ink bg-card p-2 pb-3 md:p-3.5 md:pb-5">
        <div className="relative aspect-[382/250] overflow-hidden rounded-[var(--ds-photo-radius)] border-[3px] border-[#d9a441] bg-backdrop">
          <Image src={item.image} alt={item.name} fill sizes="(min-width: 768px) 400px, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-1 flex-col gap-1 px-1 pt-3 md:gap-1.5 md:px-1.5 md:pt-4">
          <h3 className="font-display text-base leading-5 font-semibold md:text-[22px] md:leading-7">{item.name}</h3>
          <p className={desc}>{item.description}</p>
          <div className="mt-auto flex flex-col gap-2 pt-2 md:flex-row md:items-center md:justify-between">
            <p className="text-[15px] font-bold text-accent md:text-lg">{rupiah(item.price)}</p>
            {button("w-full md:w-[116px]")}
          </div>
          {note}
        </div>
      </article>
    );
  }

  // Figma "07 / Menu tile" (3972:258): pastel tile (color per category via --tile), round photo, white body.
  if (template === "bento") {
    return (
      <article className="flex h-full flex-col items-center gap-3 rounded-[var(--ds-card-radius)] bg-[var(--tile)] p-2.5 pt-4 md:gap-4 md:rounded-[32px] md:p-6 md:pt-7">
        <div className="rounded-full bg-white p-1.5 md:p-2.5">
          <Image src={item.image} alt={item.name} width={200} height={200} className="size-28 rounded-full object-cover md:size-[200px]" />
        </div>
        <div className="flex w-full flex-1 flex-col gap-1 rounded-[20px] bg-white p-3 md:gap-1.5 md:rounded-[22px] md:px-5 md:py-4">
          <h3 className="font-display text-sm leading-5 font-semibold md:text-[17px] md:leading-6">{item.name}</h3>
          <p className={desc}>{item.description}</p>
          <div className="mt-auto flex flex-col gap-2 pt-2 md:flex-row md:items-center md:justify-between">
            <p className="text-[15px] font-extrabold md:text-lg">{rupiah(item.price)}</p>
            {button("w-full md:w-[116px]")}
          </div>
          {note}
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
        {note}
      </div>
    </article>
  );
}
