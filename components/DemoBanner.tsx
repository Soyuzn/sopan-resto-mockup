import Image from "next/image";

// Sopan-branded "this is a demo" strip. Uses Sopan greens, not the restaurant's brandColor, so it reads as ours.
export default function DemoBanner({ name }: { name: string }) {
  return (
    <div className="sopan-banner relative overflow-hidden bg-[linear-gradient(100deg,#2E7D2C_0%,#3CA33B_55%,#2E7D2C_100%)] text-white">
      {/* Outline "S" marks from the Sopan logo as a watermark. */}
      <Image src="/sopan/mark-outline.svg" alt="" aria-hidden width={272} height={220} unoptimized className="pointer-events-none absolute -top-6 right-2 h-24 w-auto opacity-25 md:right-24" />
      <Image src="/sopan/mark-outline.svg" alt="" aria-hidden width={272} height={220} unoptimized className="pointer-events-none absolute -bottom-10 -left-6 hidden h-20 w-auto opacity-15 md:block" />
      <div className="relative mx-auto flex max-w-[1440px] items-center justify-center gap-2 px-4 py-2 text-xs leading-5 md:gap-3 md:text-[13px]">
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#2E7D2C]">CONTOH</span>
        <p className="min-w-0 truncate">
          Tampilan website untuk <b className="font-bold">{name}</b>
          <span className="hidden sm:inline">, dibuat</span> oleh
        </p>
        <Image src="/sopan/logo-white.svg" alt="Sopan" width={909} height={218} unoptimized priority className="h-3.5 w-auto shrink-0 md:h-4" />
      </div>
    </div>
  );
}
