// Daily opening hours in Jakarta time (WIB). Opt-in per restaurant via `schedule` in its JSON.
export type Schedule = { open: string; close: string };

const mins = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// Minutes since midnight in Jakarta, whatever timezone the visitor's device is in.
export function jakartaMinutes(now: Date): number {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  return Number(p.find((x) => x.type === "hour")!.value) * 60 + Number(p.find((x) => x.type === "minute")!.value);
}

export const isOpen = (s: Schedule, now: Date) => {
  const t = jakartaMinutes(now);
  return t >= mins(s.open) && t < mins(s.close);
};

export const dot = (hhmm: string) => hhmm.replace(":", ".");

// When a late order starts being processed: still today if the shop hasn't opened yet, otherwise tomorrow.
export const processLabel = (s: Schedule, now: Date) => `${jakartaMinutes(now) < mins(s.open) ? "hari ini" : "besok"} pukul ${dot(s.open)}`;
