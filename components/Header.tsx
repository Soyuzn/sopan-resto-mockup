"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import type { Template } from "@/lib/format";
import { btnPrimary, btnSecondary } from "./ui";

// One header, styled per template. `overlay` puts editorial's nav over the hero photo (landing only).
export default function Header({
  name,
  logo,
  template = "classic",
  overlay = false,
  place,
  plainLogo = false,
}: {
  name: string;
  logo?: string;
  template?: Template;
  overlay?: boolean;
  place?: string;
  plainLogo?: boolean;
}) {
  const { count, setOpen, base } = useCart();
  const cart = (
    <>
      {template === "luxury" || template === "editorial" ? "KERANJANG" : "Keranjang"} (<span key={count} className="bump inline-block">{count}</span>)
    </>
  );

  if (overlay) {
    return (
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto grid h-20 max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 md:px-16">
          <button type="button" onClick={() => setOpen(true)} className="press inline-flex h-11 items-center border border-herotext bg-ink/70 px-4 text-sm font-bold text-herotext">
            {cart}
          </button>
          <p className="truncate text-center text-[13px] font-medium tracking-wide text-herotext uppercase">{place ?? name}</p>
          <Link href={`${base}#menu`} className="text-base font-medium text-herotext">
            MENU ☰
          </Link>
        </div>
      </header>
    );
  }

  // Restaurant logos are usually made for light backgrounds, so they sit on a white chip in every template.
  const brand = logo ? (
    <span className={`flex h-12 items-center rounded-md py-1 md:h-14 ${plainLogo ? "" : "bg-white px-2"}`}>
      <Image src={logo} alt={name} width={160} height={52} className="h-10 w-auto max-w-[140px] object-contain md:h-12 md:max-w-[180px]" />
    </span>
  ) : template === "bento" ? (
      <span className="flex min-w-0 items-center gap-2 font-display text-lg font-bold lowercase md:text-[22px]">
        <span className="size-3 shrink-0 rounded-full bg-[#e8406a]" />
        <span className="truncate">{name}</span>
      </span>
    ) : template === "playful" ? (
      <span className="truncate font-display text-[28px] leading-none uppercase md:text-[32px]">
        {name.split(" ")[0]} <span className="text-brand">{name.split(" ").slice(1).join(" ")}</span>
      </span>
    ) : (
      <span
        className={`truncate font-display text-2xl md:text-[32px] md:leading-[45px] heritage:font-semibold luxury:text-[22px] luxury:uppercase md:luxury:text-[25px] simple:font-extrabold simple:tracking-tight simple:text-brand simple:uppercase`}
      >
        {name}
        {template === "simple" && "."}
      </span>
    );

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-page/95 backdrop-blur luxury:border-0 luxury:bg-transparent luxury:backdrop-blur-none heritage:border-0 heritage:bg-ink heritage:text-page bento:border-0 bento:bg-transparent bento:backdrop-blur-none">
      <div className="mx-auto max-w-[1440px] luxury:px-4 luxury:pt-3 md:luxury:px-4 md:luxury:pt-4 bento:px-4 bento:pt-3 md:bento:px-16 md:bento:pt-5">
        <div className="flex h-16 items-center justify-between gap-4 px-4 md:h-[72px] md:px-16 luxury:h-14 luxury:rounded-[12px] luxury:border luxury:border-line luxury:bg-page luxury:px-3 md:luxury:h-14 md:luxury:px-4 bento:h-14 bento:rounded-full bento:border bento:border-line bento:bg-surface bento:pr-2 bento:pl-5 md:bento:h-16 md:bento:pr-2.5 md:bento:pl-7">
          <Link href={base} className="flex min-w-0 items-center gap-2.5">
            {!logo && (template === "classic" || template === "editorial") && <span className="icon size-6 md:size-7" style={{ "--src": "url(/icon-bowl.svg)" } as React.CSSProperties} />}
            {brand}
          </Link>
          <nav className="hidden gap-10 font-nav text-sm md:flex bento:font-semibold luxury:gap-6 luxury:text-xs playful:gap-8 playful:font-medium">
            <Link href={`${base}#menu`}>{template === "playful" || template === "bento" ? "Menu" : "MENU"}</Link>
            <Link href={`${base}#info`} className="luxury:text-muted">
              {template === "playful" || template === "bento" ? "Info" : "INFO"}
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`${template === "luxury" ? btnSecondary : btnPrimary} press shrink-0 md:w-[168px] simple:border simple:border-brand simple:bg-page simple:text-brand heritage:ring-1 heritage:ring-page/50`}
          >
            {cart}
          </button>
        </div>
      </div>
    </header>
  );
}
