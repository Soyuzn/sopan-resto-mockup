// DS / Button (Figma 3890:68): 44px, DM Sans Bold 14. Radius comes from the template (--ds-radius).
export const btn =
  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-[var(--ds-radius)] px-4 text-sm font-bold transition-opacity disabled:cursor-not-allowed disabled:opacity-40";
export const btnPrimary = `${btn} bg-brand text-onbrand hover:opacity-90`;
export const btnSecondary = `${btn} border border-line bg-surface text-brand hover:border-brand`;
// Small controls (fields, chips, choice cards) round a little, but never into pills.
export const soft = "rounded-[min(var(--ds-radius),8px)]";
export const field = `${soft} w-full border border-line bg-page px-3 py-2.5 text-[15px] text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none`;
export const card = "rounded-[var(--ds-card-radius)] border border-line bg-surface p-4 md:p-6";
