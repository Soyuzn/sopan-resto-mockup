"use client";

export default function QtyStepper({ qty, onChange, name, className = "" }: { qty: number; onChange: (q: number) => void; name: string; className?: string }) {
  const b = "flex h-full w-11 items-center justify-center text-lg font-bold hover:bg-brand hover:text-onbrand";
  return (
    <div className={`flex h-11 items-center justify-between overflow-hidden rounded-[var(--ds-radius)] border border-brand text-brand ${className}`}>
      <button type="button" className={b} onClick={() => onChange(qty - 1)} aria-label={`Kurangi ${name}`}>
        −
      </button>
      <span className="min-w-6 text-center text-sm font-bold text-ink" aria-live="polite">
        {qty}
      </span>
      <button type="button" className={b} onClick={() => onChange(qty + 1)} aria-label={`Tambah ${name}`}>
        +
      </button>
    </div>
  );
}
