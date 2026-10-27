import Image from "next/image";
import type { Restaurant } from "@/lib/restaurant";
import { btnPrimary } from "./ui";

// Figma "Sofra · compact photographic hero" (3911:1302). Mobile stacks copy under the photo.
export default function Hero({ r }: { r: Restaurant }) {
  return (
    <section className="relative overflow-hidden">
      <div className="relative h-56 md:absolute md:inset-0 md:h-auto">
        <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="100vw" className="hero-img object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-page via-page/30 to-transparent md:bg-[linear-gradient(90deg,var(--ds-bg)_0%,color-mix(in_srgb,var(--ds-bg)_97%,transparent)_50%,color-mix(in_srgb,var(--ds-bg)_35%,transparent)_78%,color-mix(in_srgb,var(--ds-bg)_5%,transparent)_100%)]" />
      </div>
      <div className="relative mx-auto -mt-10 flex max-w-[1440px] flex-col items-start gap-2 px-4 pb-6 md:mt-0 md:min-h-[224px] md:justify-center md:px-16 md:py-10">
        <h1 style={{ "--d": "100ms" } as React.CSSProperties} className="rise font-display text-[38px] leading-[46px] md:max-w-[840px] md:text-[46px] md:leading-[58px]">{r.name}</h1>
        <p style={{ "--d": "220ms" } as React.CSSProperties} className="rise text-[15px] leading-[22px] text-muted md:max-w-[840px]">{r.tagline}</p>
        <a href="#menu" style={{ "--d": "340ms" } as React.CSSProperties} className={`${btnPrimary} press rise mt-2 w-full md:w-[196px]`}>
          LIHAT MENU ↓
        </a>
      </div>
    </section>
  );
}
