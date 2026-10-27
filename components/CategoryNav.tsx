import type { Category } from "@/lib/restaurant";

export const categoryAnchor = (i: number) => `kategori-${i}`;

// Figma "Menu categories & search" (3911:1322). Search dropped: menus are short.
export default function CategoryNav({ categories }: { categories: Category[] }) {
  const chip = "flex h-11 shrink-0 items-center border px-5 text-[13px] font-medium";
  return (
    <nav style={{ "--d": "520ms" } as React.CSSProperties} className="rise mx-auto flex max-w-[1440px] gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:px-16">
      <a href="#menu" className={`${chip} border-brand text-brand`}>
        Semua
      </a>
      {categories.map((c, i) => (
        <a key={c.name} href={`#${categoryAnchor(i)}`} className={`${chip} border-line text-muted hover:text-ink`}>
          {c.name}
        </a>
      ))}
    </nav>
  );
}
