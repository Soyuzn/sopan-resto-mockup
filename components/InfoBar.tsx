import type { Restaurant } from "@/lib/restaurant";
import OpenNotice from "./OpenNotice";

// Figma "Choose branch · practical ordering" (3911:1313), single location so no branch switcher.
export default function InfoBar({ r }: { r: Restaurant }) {
  return (
    <>
    <div style={{ "--d": "440ms" } as React.CSSProperties} className="rise mx-auto flex max-w-[1440px] items-start gap-3 px-4 py-3 text-sm leading-5 md:items-center md:px-16 md:py-2 md:min-h-[60px]">
      <span className="icon mt-px size-[18px] md:mt-0" style={{ "--src": "url(/icon-pin.svg)" } as React.CSSProperties} />
      <p className="text-muted">
        <span className="font-semibold text-ink">{r.city}</span> · {r.address} · {r.hours}
      </p>
    </div>
    <OpenNotice />
    </>
  );
}
