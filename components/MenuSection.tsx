import type { Category } from "@/lib/restaurant";
import { categoryAnchor } from "./CategoryNav";
import DishCard from "./DishCard";
import Reveal from "./Reveal";

// Figma "Menu section / Nasi" (3911:1340): title + count, two columns split by a center divider on desktop.
export default function MenuSection({ category, index }: { category: Category; index: number }) {
  return (
    <section id={categoryAnchor(index)} className="scroll-mt-20 md:scroll-mt-24">
      <Reveal className="flex h-11 items-center justify-between gap-4">
        <h2 className="font-display text-[28px] md:text-[32px] md:leading-[45px]">{category.name}</h2>
        <p className="text-[11px] font-medium leading-4 text-muted">{category.items.length} MENU</p>
      </Reveal>
      <div className="relative mt-2 grid divide-y divide-line/50 md:mt-4 md:grid-cols-2 md:gap-x-16 md:gap-y-4 md:divide-y-0 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-px md:before:bg-line">
        {category.items.map((item, i) => (
          // Stagger cards that enter together: pairs on desktop, one by one on mobile.
          <Reveal key={i} delay={(i % 4) * 70}>
            <DishCard id={`${index}-${i}`} item={item} options={item.options ?? category.options ?? []} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
