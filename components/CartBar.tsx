"use client";

import { useCart } from "@/lib/cart";
import { rupiah } from "@/lib/format";

// Mobile only: sticky shortcut to the cart once something is added.
export default function CartBar() {
  const { count, subtotal, setOpen, open } = useCart();
  if (!count || open) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-page p-3 md:hidden">
      <button type="button" onClick={() => setOpen(true)} className="flex h-12 w-full items-center justify-between bg-brand px-4 text-sm font-bold text-onbrand">
        <span>Lihat keranjang · {count} item</span>
        <span>{rupiah(subtotal)}</span>
      </button>
    </div>
  );
}
