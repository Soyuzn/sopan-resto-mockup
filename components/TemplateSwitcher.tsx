"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TEMPLATES, type Template } from "@/lib/format";

// Switches between the 3 mockup versions of one restaurant, staying on the same page (menu, checkout, ...).
export default function TemplateSwitcher({ slug, current, templates }: { slug: string; current: Template; templates: Template[] }) {
  const path = usePathname();
  const prefix = `/r/${slug}/${current}`;
  const rest = path.startsWith(prefix) ? path.slice(prefix.length) : "";
  return (
    <nav aria-label="Pilih gaya website" className="flex shrink-0 items-center gap-1.5">
      <span className="mr-0.5 text-[11px] font-medium text-white/85">Lihat gaya:</span>
      {templates.map((t) => (
        <Link
          key={t}
          href={`/r/${slug}/${t}${rest}`}
          aria-current={t === current ? "page" : undefined}
          className={`press rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${t === current ? "border-white bg-white text-[#2E7D2C]" : "border-white/60 text-white hover:bg-white/15"}`}
        >
          {TEMPLATES[t].label}
        </Link>
      ))}
    </nav>
  );
}
