import type { Category } from "@/lib/restaurant";
import { soft } from "./ui";

export const categoryAnchor = (i: number) => `kategori-${i}`;

// Figma "Menu categories & search" (3911:1322). Search dropped: menus are short.
// Chips for classic/luxury/playful, pills for heritage/bento, underlined text tabs for simple/editorial.
export default function CategoryNav({ categories }: { categories: Category[] }) {
  const chip = `${soft} flex h-11 shrink-0 items-center border px-5 text-[13px] font-medium luxury:uppercase playful:uppercase simple:border-0 simple:px-3 editorial:border-0 editorial:px-3 heritage:rounded-full heritage:border-[1.5px] bento:rounded-full bento:border-0 bento:font-bold`;
  return (
    <nav style={{ "--d": "520ms" } as React.CSSProperties} className="rise mx-auto flex max-w-[1440px] gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:px-16">
      <a
        href="#menu"
        className={`${chip} border-brand text-brand simple:underline simple:decoration-2 simple:underline-offset-8 editorial:text-ink editorial:underline editorial:decoration-1 editorial:underline-offset-8 playful:bg-brand playful:text-onbrand heritage:bg-ink heritage:text-page bento:bg-ink bento:text-page`}
      >
        Semua
      </a>
      {categories.map((c, i) => (
        <a key={c.name} href={`#${categoryAnchor(i)}`} className={`${chip} border-line text-muted hover:text-ink heritage:border-ink heritage:text-ink bento:bg-surface bento:text-ink`}>
          {c.name}
        </a>
      ))}
    </nav>
  );
}
