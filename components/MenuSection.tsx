import type { Template } from "@/lib/format";
import type { Category } from "@/lib/restaurant";
import { categoryAnchor } from "./CategoryNav";
import DishCard from "./DishCard";
import Reveal from "./Reveal";

// Grid per template: classic = 2 columns with a center divider (Figma 3911:1340), editorial = 2 columns,
// luxury/playful = 3 columns of rows/cards, simple = photo-first cards (2 on mobile).
// Columns are minmax(0,1fr) so a long truncated description can't widen the grid past the screen.
const grid: Record<Template, string> = {
  classic:
    "grid-cols-[minmax(0,1fr)] divide-y divide-line/50 md:grid-cols-2 md:gap-x-16 md:gap-y-4 md:divide-y-0 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-px md:before:bg-line",
  editorial: "grid-cols-[minmax(0,1fr)] divide-y divide-line/60 md:grid-cols-2 md:gap-x-16 md:gap-y-6 md:divide-y-0",
  luxury: "grid-cols-[minmax(0,1fr)] divide-y divide-line/60 md:grid-cols-2 md:gap-6 md:divide-y-0 lg:grid-cols-3",
  simple: "grid-cols-[repeat(2,minmax(0,1fr))] gap-x-3 gap-y-6 md:grid-cols-3 md:gap-6",
  playful: "grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 lg:grid-cols-3",
  heritage: "grid-cols-[repeat(2,minmax(0,1fr))] gap-3 md:grid-cols-3 md:gap-9",
  bento: "grid-cols-[repeat(2,minmax(0,1fr))] gap-3 md:grid-cols-3 md:gap-5",
};

// Bento: each category gets its own pastel, cycling pink, butter, mint, lilac (Figma 3972:257).
const pastels = ["#ffc9d9", "#ffe7a3", "#c9eed8", "#dcd3ff"];

export default function MenuSection({ category, index, template, restaurant }: { category: Category; index: number; template: Template; restaurant: string }) {
  return (
    <section id={categoryAnchor(index)} style={{ "--tile": pastels[index % 4] } as React.CSSProperties} className="scroll-mt-20 md:scroll-mt-24">
      <Reveal className="flex h-11 items-center justify-between gap-4">
        <h2 className="font-display text-[28px] md:text-[32px] md:leading-[45px] simple:font-bold simple:tracking-tight playful:uppercase heritage:font-semibold md:heritage:text-[40px] bento:font-black md:bento:text-[36px]">
          {template === "playful" ? `Pilih ${category.name}.` : category.name}
        </h2>
        <p className="shrink-0 text-[11px] leading-4 font-medium text-muted playful:font-mono bento:rounded-full bento:bg-[var(--tile)] bento:px-3 bento:py-1.5 bento:font-bold bento:text-ink">{category.items.length} MENU</p>
      </Reveal>
      <div className={`relative mt-2 grid md:mt-4 ${grid[template]}`}>
        {category.items.map((item, i) => (
          // Stagger cards that enter together: pairs on desktop, one by one on mobile.
          <Reveal key={i} delay={(i % 4) * 70}>
            <DishCard
              id={`${index}-${i}`}
              item={item}
              options={item.options ?? category.options ?? []}
              template={template}
              crumb={`${category.name} / ${restaurant}`}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
