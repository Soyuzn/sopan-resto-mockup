"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { btnPrimary } from "./ui";

export default function Header({ name, slug }: { name: string; slug: string }) {
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-page/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:h-[72px] md:px-16">
        <Link href={`/r/${slug}`} className="flex min-w-0 items-center gap-2.5">
          <span className="icon size-6 md:size-7" style={{ "--src": "url(/icon-bowl.svg)" } as React.CSSProperties} />
          <span className="truncate font-display text-2xl md:text-[32px] md:leading-[45px]">{name}</span>
        </Link>
        <nav className="hidden gap-10 font-nav text-sm md:flex">
          <Link href={`/r/${slug}#menu`}>MENU</Link>
          <Link href={`/r/${slug}#info`}>INFO</Link>
        </nav>
        <button type="button" onClick={() => setOpen(true)} className={`${btnPrimary} press shrink-0 md:w-[168px]`}>
          Keranjang (<span key={count} className="bump inline-block">{count}</span>)
        </button>
      </div>
    </header>
  );
}
