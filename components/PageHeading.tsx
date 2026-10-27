import Link from "next/link";

export default function PageHeading({ href, back, title }: { href: string; back: string; title: string }) {
  return (
    <div className="rise mb-5 md:mb-8">
      <nav aria-label="Breadcrumb" className="flex h-11 items-center gap-2 text-sm">
        <Link href={href} className="font-semibold text-brand">
          {back}
        </Link>
        <span className="text-muted" aria-hidden>
          ›
        </span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className="font-display text-[34px] leading-[42px] md:text-[46px] md:leading-[58px]">{title}</h1>
    </div>
  );
}
