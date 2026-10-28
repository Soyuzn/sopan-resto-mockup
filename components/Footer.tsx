import Image from "next/image";
import type { Restaurant } from "@/lib/restaurant";
import Reveal from "./Reveal";
import { btnSecondary } from "./ui";

// Figma "Footer / Warm" (3911:1472), also serves as the info section (address, hours, WhatsApp).
export default function Footer({ r }: { r: Restaurant }) {
  return (
    <footer id="info" className="mx-auto max-w-[1440px] scroll-mt-20 px-4 pt-10 pb-28 md:px-16 md:pb-10">
      <div className="h-px bg-line heritage:h-7 heritage:bg-transparent heritage:tile-band" />
      <Reveal className="flex flex-col gap-6 py-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="font-display text-[44px] leading-[52px] md:w-[600px] md:text-[62px] md:leading-[87px] heritage:font-black bento:font-black bento:lowercase">{r.name}</p>
        <dl className="flex flex-col gap-3 text-sm leading-5 md:w-[500px]">
          <div>
            <dt className="font-medium text-ink">Alamat</dt>
            <dd className="text-muted">{r.address}</dd>
          </div>
          <div>
            <dt className="font-medium text-ink">Jam buka</dt>
            <dd className="text-muted">{r.hours}</dd>
          </div>
          <a href={`https://wa.me/${r.whatsapp}`} target="_blank" rel="noopener" className={`${btnSecondary} mt-1 self-start`}>
            Chat via WhatsApp
          </a>
        </dl>
      </Reveal>
      <p className="flex items-center gap-1.5 text-xs leading-[17px] text-muted">
        Dibuat dengan
        <Image src="/sopan/mark.svg" alt="" aria-hidden width={270} height={218} unoptimized className="h-3.5 w-auto" />
        <b className="font-semibold text-ink">Sopan</b>
      </p>
    </footer>
  );
}
