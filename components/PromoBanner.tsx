"use client";

import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";

// "Tambah RpX lagi untuk diskon" nudge, the pattern GoFood/GrabFood/ShopeeFood carts use above the total.
export default function PromoBanner() {
  const { promo, subtotal, discount } = useCart();
  if (!promo) return null;
  const left = promo.minSubtotal - subtotal;
  const cap = promo.maxDiscount ? ` s.d. ${rupiah(promo.maxDiscount)}` : "";
  return (
    <div key={left > 0 ? "nudge" : "won"} data-promo className={`border border-brand/50 bg-brand/10 p-3 text-sm ${left > 0 ? "" : "pop"}`} aria-live="polite">
      <p>
        {left > 0 ? (
          <>
            Tambah <b className="text-brand">{rupiah(left)}</b> lagi untuk dapat diskon {promo.percent}%{cap}
          </>
        ) : (
          <>
            Hore! Diskon {promo.percent}% dipakai, kamu hemat <b className="text-brand">{rupiah(discount)}</b>
          </>
        )}
      </p>
      <div className="mt-2 h-1.5 bg-line">
        <div className="h-full bg-brand transition-[width] duration-500 ease-out" style={{ width: `${Math.min(100, (subtotal / promo.minSubtotal) * 100)}%` }} />
      </div>
    </div>
  );
}
