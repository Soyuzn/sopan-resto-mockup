import Link from "next/link";

export default function PageHeading({ href, back, title }: { href: string; back: string; title: string }) {
  return (
    <div className="mb-4 md:mb-6">
      <Link href={href} className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-brand">
        ← {back}
      </Link>
      <h1 className="font-display text-[34px] leading-[42px] md:text-[46px] md:leading-[58px]">{title}</h1>
    </div>
  );
}
