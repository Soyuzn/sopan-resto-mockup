import Image from "next/image";
import { rupiah, type Template } from "@/lib/format";
import type { Restaurant } from "@/lib/restaurant";
import { btnPrimary } from "./ui";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

// Headline lines split on ". ", e.g. "Ayam kremes. Bikin nagih." -> ["AYAM KREMES.", "BIKIN NAGIH."].
const lines = (text: string) =>
  text
    .split(/(?<=\.)\s+/)
    .filter(Boolean)
    .map((l) => l.toUpperCase());

const available = (r: Restaurant) => r.categories.flatMap((c) => c.items).filter((i) => i.available);

export default function Hero({ r, template }: { r: Restaurant; template: Template }) {
  switch (template) {
    case "luxury":
      return <LuxuryHero r={r} />;
    case "simple":
      return <SimpleHero r={r} />;
    case "editorial":
      return <EditorialHero r={r} />;
    case "playful":
      return <PlayfulHero r={r} />;
    case "heritage":
      return <HeritageHero r={r} />;
    case "bento":
      return <BentoHero r={r} />;
    default:
      return <ClassicHero r={r} />;
  }
}

// Figma "Sofra · compact photographic hero" (3911:1302). Mobile stacks copy under the photo.
function ClassicHero({ r }: { r: Restaurant }) {
  return (
    <section className="relative overflow-hidden">
      <div className="relative h-56 md:absolute md:inset-0 md:h-auto">
        <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="100vw" className="hero-img object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-page via-page/30 to-transparent md:bg-[linear-gradient(90deg,var(--ds-bg)_0%,color-mix(in_srgb,var(--ds-bg)_97%,transparent)_50%,color-mix(in_srgb,var(--ds-bg)_35%,transparent)_78%,color-mix(in_srgb,var(--ds-bg)_5%,transparent)_100%)]" />
      </div>
      <div className="relative mx-auto -mt-10 flex max-w-[1440px] flex-col items-start gap-2 px-4 pb-6 md:mt-0 md:min-h-[224px] md:justify-center md:px-16 md:py-10">
        <h1 style={d(100)} className="rise font-display text-[38px] leading-[46px] md:max-w-[840px] md:text-[46px] md:leading-[58px]">
          {r.name}
        </h1>
        <p style={d(220)} className="rise text-[15px] leading-[22px] text-muted md:max-w-[840px]">
          {r.tagline}
        </p>
        <a href="#menu" style={d(340)} className={`${btnPrimary} press rise mt-2 w-full md:w-[196px]`}>
          LIHAT MENU ↓
        </a>
      </div>
    </section>
  );
}

// Figma "Qitchen screenshot composition" (3911:1103): rounded photo cover + image rail on desktop.
function LuxuryHero({ r }: { r: Restaurant }) {
  const [a, b] = available(r);
  const tile = (img: string | undefined, label: string, ms: number) =>
    img && (
      <div style={d(ms)} className="rise relative h-[112px] overflow-hidden rounded-[16px]">
        <Image src={img} alt="" fill sizes="452px" className="object-cover" />
        <div className="absolute inset-0 bg-black/20" />
        <p className="absolute right-3 bottom-3 bg-page px-2 py-1.5 font-display text-[17px] leading-6 uppercase">{label}</p>
      </div>
    );
  return (
    <section className="mx-auto grid max-w-[1440px] gap-4 p-4 md:grid-cols-[1fr_minmax(0,452px)]">
      <div className="relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[18px] p-6 md:min-h-[352px] md:p-10">
        <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="(min-width: 768px) 940px, 100vw" className="hero-img object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
        <h1 style={d(100)} className="rise relative font-display text-[clamp(40px,8vw,74px)] leading-[1] uppercase [overflow-wrap:anywhere]">
          {r.headline ?? r.name}
        </h1>
        <p style={d(220)} className="rise relative mt-2 text-[15px] leading-[21px]">
          {r.tagline}
        </p>
      </div>
      <div className="hidden flex-col gap-3 md:flex">
        {tile(a?.image, "Menu favorit", 300)}
        {tile(b?.image, "Dari dapur kami", 400)}
        <div style={d(500)} className="rise flex flex-1 flex-col justify-center gap-2 rounded-[16px] bg-surface p-5">
          <p className="font-display text-2xl">Antar atau ambil sendiri</p>
          <p className="text-sm text-muted">Pilih menu. Tambah. Pesan langsung.</p>
        </div>
      </div>
    </section>
  );
}

// Figma "Savaro · food-led campaign header" (3911:1490): brand block with stacked headline, plate on a warm backdrop.
// Library photos have their own linen background, so the edges fade into the backdrop instead of showing a square.
function SimpleHero({ r }: { r: Restaurant }) {
  const [hero] = available(r);
  return (
    <section className="grid bg-brand text-onbrand md:grid-cols-[822fr_618fr]">
      <div className="flex flex-col justify-center gap-2 px-4 py-8 md:min-h-[206px] md:py-6 md:pr-8 md:pl-16">
        <p style={d(60)} className="rise text-xs font-semibold tracking-[0.1em]">
          FAVORIT DARI {r.name.toUpperCase()}
        </p>
        <h1 style={d(140)} className="rise font-display text-[clamp(36px,6vw,52px)] leading-[0.98] font-bold tracking-[-0.02em] [overflow-wrap:anywhere]">
          {lines(r.headline ?? r.name).map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h1>
        {hero && (
          <p style={d(240)} className="rise text-sm font-semibold">
            {hero.name} · {rupiah(hero.price)}
          </p>
        )}
      </div>
      <div className="relative h-56 bg-backdrop md:h-auto md:min-h-[206px]">
        <Image src={hero?.image ?? r.heroImage} alt={hero ? hero.name : `Hidangan ${r.name}`} fill priority sizes="(min-width: 768px) 618px, 100vw" className="hero-img object-contain [mask-image:radial-gradient(closest-side,black_72%,transparent)]" />
      </div>
    </section>
  );
}

// Figma "Bramble screenshot composition" (3911:1668): full-bleed photo, oversized centered name. Header overlays it.
function EditorialHero({ r }: { r: Restaurant }) {
  return (
    <section className="relative flex min-h-[300px] items-center justify-center overflow-hidden px-4 pt-20 pb-8 md:min-h-[352px] md:px-16">
      <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="100vw" className="hero-img object-cover" />
      <div className="absolute inset-0 bg-black/30" />
      <h1 style={d(120)} className="rise relative text-center font-display text-[clamp(44px,9.8vw,142px)] leading-[1.04] text-herotext uppercase [overflow-wrap:anywhere]">
        {r.name}
      </h1>
    </section>
  );
}

// Figma "StreetWok screenshot composition" (3911:1845): black typographic half, neon phrase, kitchen photo
// with a neon opening-hours sign and a tilted featured-menu ticket, then a dish ticker.
function PlayfulHero({ r }: { r: Restaurant }) {
  const items = available(r);
  const [hero] = items;
  const hours = r.hours.match(/\d{1,2}[.:]\d{2}\D+\d{1,2}[.:]\d{2}/)?.[0].replace(/\s*sampai\s*/, " - ");
  return (
    <>
      <section className="grid md:grid-cols-[620fr_820fr]">
        <div className="flex flex-col justify-center px-4 py-8 md:px-12 md:py-10">
          <h1 style={d(80)} className="rise font-display text-[clamp(56px,9vw,98px)] leading-[0.92] [overflow-wrap:anywhere]">
            {lines(r.headline ?? "Hangat. Cepat.").map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h1>
          <p style={d(200)} className="rise font-neon text-[clamp(32px,5vw,54px)] leading-[1.2] text-accent [text-shadow:0_0_12px_color-mix(in_srgb,currentColor_35%,transparent)]">
            {r.name.toLowerCase()}
            {/\.\w+$/.test(r.name) ? "" : "."}
          </p>
          <p style={d(300)} className="rise mt-1 text-base text-muted">
            {r.tagline}
          </p>
        </div>
        <div className="relative h-64 overflow-hidden md:h-auto md:min-h-[360px]">
          <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="(min-width: 768px) 820px, 100vw" className="hero-img object-cover" />
          {hours && (
            <div style={d(420)} className="rise absolute top-4 right-4 rounded-[10px] border-2 border-[#b3e5e7] px-3 py-1.5 text-center md:top-20 md:right-16">
              <p className="font-neon text-xl leading-7 md:text-[27px] md:leading-[38px]">BUKA</p>
              <p className="font-mono text-[11px] md:text-xs">{hours}</p>
            </div>
          )}
          {hero && (
            <div style={d(520)} className="rise absolute right-4 bottom-4 w-52 rotate-3 bg-card p-3 text-card-ink md:right-16 md:bottom-6 md:w-60 md:p-4">
              <p className="font-mono text-[11px] text-card-muted">MENU PILIHAN</p>
              <p className="font-display text-2xl leading-8 uppercase md:text-[27px] md:leading-[38px]">{hero.name}</p>
              <p className="font-mono text-[13px]">{rupiah(hero.price)}</p>
            </div>
          )}
        </div>
      </section>
      <div className="overflow-hidden bg-brand py-1.5 font-mono text-xs whitespace-nowrap text-onbrand uppercase" aria-hidden>
        <p className="ticker inline-block">{`${items.map((i) => i.name).join("   /   ")}   /   `.repeat(4)}</p>
      </div>
    </>
  );
}

// Figma "06 · Kopitiam / Heritage Peranakan" (3971:158): tile band, serif headline, photo in a shophouse-window arch.
function HeritageHero({ r }: { r: Restaurant }) {
  return (
    <>
      <div className="tile-band" aria-hidden />
      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-8 md:grid-cols-[1fr_minmax(0,500px)] md:gap-16 md:px-16 md:py-16">
        <div className="flex flex-col items-start gap-4 md:gap-5">
          <p style={d(60)} className="rise text-xs font-bold tracking-[0.2em] text-accent uppercase">
            {[...r.categories.slice(0, 3).map((c) => c.name), r.city].join(" · ")}
          </p>
          <h1 style={d(140)} className="rise font-display text-[clamp(40px,5.4vw,76px)] leading-[1.04] font-black [overflow-wrap:anywhere]">
            {r.headline ?? r.name}
          </h1>
          <p style={d(240)} className="rise max-w-[560px] text-base leading-[1.5] text-muted md:text-lg">
            {r.tagline}
          </p>
          <a href="#menu" style={d(340)} className={`${btnPrimary} press rise mt-1 w-full px-7 md:w-auto`}>
            Lihat Menu
          </a>
        </div>
        <div className="relative mx-auto w-full max-w-[420px] md:max-w-none">
          <div className="relative aspect-[5/5.6] overflow-hidden rounded-t-full border-[8px] border-ink bg-backdrop md:border-[10px]">
            <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="(min-width: 768px) 500px, 90vw" className="hero-img object-cover" />
          </div>
          <div style={d(420)} className="rise absolute bottom-6 -left-2 flex size-24 flex-col items-center justify-center rounded-full bg-accent text-center text-[#fffaee] md:-left-5 md:size-[132px]">
            <p className="text-[10px] font-bold tracking-[0.2em] md:text-xs">RESEP</p>
            <p className="font-display text-base leading-none font-black md:text-[22px]">keluarga</p>
          </div>
        </div>
      </section>
    </>
  );
}

// Figma "07 · Bento / Pastel modular" (3972:257): headline tile + photo tile, then four small pastel tiles.
function BentoHero({ r }: { r: Restaurant }) {
  const [fav] = available(r);
  const tile = "rise flex min-h-[120px] flex-col justify-between gap-2 rounded-[28px] p-5 md:min-h-[168px] md:rounded-[32px] md:p-6";
  const label = "text-xs font-bold tracking-[0.06em] uppercase";
  const big = "font-display text-lg leading-[1.25] font-bold md:text-[22px]";
  return (
    <section className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pt-3 md:gap-4 md:px-16 md:pt-5">
      <div className="grid gap-3 md:grid-cols-[760fr_552fr] md:gap-4">
        <div style={d(80)} className="rise flex flex-col items-start justify-between gap-6 rounded-[32px] bg-[#ffc9d9] p-6 md:min-h-[420px] md:rounded-[40px] md:p-12">
          <p className="rounded-full bg-white px-3.5 py-2 text-xs font-bold tracking-[0.08em] text-[#c42f57] uppercase">{r.city}</p>
          <h1 className="font-display text-[clamp(36px,5vw,64px)] leading-[1.08] font-black [overflow-wrap:anywhere]">{r.headline ?? r.name}</h1>
          <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <a href="#menu" className={`${btnPrimary} press w-full px-7 md:w-auto`}>
              Lihat Menu
            </a>
            <p className="text-sm font-medium md:text-[15px]">{r.tagline}</p>
          </div>
        </div>
        <div style={d(180)} className="rise relative h-60 overflow-hidden rounded-[32px] bg-backdrop md:h-auto md:rounded-[40px]">
          <Image src={r.heroImage} alt={`Hidangan ${r.name}`} fill priority sizes="(min-width: 768px) 560px, 100vw" className="hero-img object-cover" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <div style={d(260)} className={`${tile} bg-[#ffe7a3]`}>
          <p className={label}>Jam buka</p>
          <p className={big}>{r.hours}</p>
        </div>
        <div style={d(320)} className={`${tile} bg-[#c9eed8]`}>
          <p className={label}>{r.promo ? "Promo" : "Pesan langsung"}</p>
          <p className={big}>{r.promo ? `Diskon ${r.promo.percent}%, min. ${rupiah(r.promo.minSubtotal)}` : "Antar atau ambil sendiri"}</p>
        </div>
        {fav && (
          <div style={d(380)} className={`${tile} relative bg-[#dcd3ff]`}>
            <p className={label}>Favorit</p>
            <p className={`${big} pr-14 md:pr-20`}>{fav.name}</p>
            <Image src={fav.image} alt="" width={88} height={88} className="absolute top-4 right-4 size-12 rounded-full border-4 border-white object-cover md:size-[72px]" />
          </div>
        )}
        <a href={`https://wa.me/${r.whatsapp}`} target="_blank" rel="noopener" style={d(440)} className={`${tile} press bg-ink text-page`}>
          <span className={label}>Antar dan ambil</span>
          <span className={big}>Pesan via WhatsApp ↗</span>
        </a>
      </div>
    </section>
  );
}
