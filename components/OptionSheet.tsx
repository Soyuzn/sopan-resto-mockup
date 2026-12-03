"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import QtyStepper from "./QtyStepper";
import Sheet, { SheetClose } from "./Sheet";
import { btnPrimary } from "./ui";

// Option picker modeled on GoFood-style "Pilihan Isi / PILIH 1 · WAJIB" sheets, single choice per group.
export default function OptionSheet() {
  const { picking: p, setPicking, add, setOpen } = useCart();
  const [sel, setSel] = useState<Record<number, number>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSel({});
    setQty(1);
  }, [p]);

  const close = () => setPicking(null);
  const chosen = p ? p.options.flatMap((g, gi) => (sel[gi] === undefined ? [] : [g.choices[sel[gi]]])) : [];
  const unit = (p?.item.price ?? 0) + chosen.reduce((n, c) => n + c.price, 0);
  const missing = p?.options.find((g, gi) => g.required && sel[gi] === undefined);

  const confirm = () => {
    if (!p || missing) return;
    const variant = chosen.map((c) => c.name).join(", ");
    const added = add({ id: variant ? `${p.id}|${variant}` : p.id, name: p.item.name, variant: variant || undefined, price: unit, image: p.item.image, branches: p.item.branches }, qty);
    close();
    if (added) setOpen(true);
  };

  return (
    <Sheet open={!!p} onClose={close} label="Pilih opsi menu">
      {p && (
        <>
          <div className="flex gap-4 border-b border-line p-4 md:p-6">
            <Image src={p.item.image} alt="" width={104} height={104} className="size-20 shrink-0 rounded-[4px] object-cover md:size-[104px]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[22px] leading-7">{p.item.name}</h2>
              <p className="line-clamp-2 text-sm text-muted">{p.item.description}</p>
              <p className="mt-1 font-display text-lg text-brand">{rupiah(p.item.price)}</p>
            </div>
            <SheetClose onClick={close} label="Tutup pilihan" />
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-4 md:px-6">
            {p.options.map((g, gi) => (
              <fieldset key={g.name} className="mt-5">
                <legend className="flex w-full items-center justify-between gap-3">
                  <span className="font-semibold">{g.name}</span>
                  <span className={`text-[11px] font-bold tracking-wide ${g.required ? "text-brand" : "text-muted"}`}>
                    PILIH 1 · {g.required ? "WAJIB" : "OPSIONAL"}
                  </span>
                </legend>
                <div className="mt-3 flex flex-col gap-2">
                  {g.choices.map((c, ci) => (
                    <label key={c.name} className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 transition-colors ${sel[gi] === ci ? "border-brand bg-brand/10" : "border-line"}`}>
                      <input
                        type="radio"
                        name={`opt-${gi}`}
                        checked={sel[gi] === ci}
                        onChange={() => setSel((s) => ({ ...s, [gi]: ci }))}
                        // Optional groups can be cleared by tapping the selected choice again.
                        onClick={() => {
                          if (g.required || sel[gi] !== ci) return;
                          setSel((s) => {
                            const next = { ...s };
                            delete next[gi];
                            return next;
                          });
                        }}
                        className="size-4 accent-[var(--ds-brand)]"
                      />
                      <span className="flex-1 text-[15px]">{c.name}</span>
                      <span className="text-sm text-muted">{c.price ? `+${rupiah(c.price)}` : "Rp0"}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="flex flex-col gap-2 border-t border-line p-4 md:p-6">
            {missing && <p className="text-xs text-muted">Pilih {missing.name.toLowerCase()} dulu, ya.</p>}
            <div className="flex gap-3">
              <QtyStepper qty={qty} name={p.item.name} onChange={(q) => setQty(Math.max(1, q))} className="w-[116px]" />
              <button type="button" disabled={!!missing} onClick={confirm} className={`${btnPrimary} press flex-1`}>
                Tambah · {rupiah(unit * qty)}
              </button>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}
