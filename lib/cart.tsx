"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { confetti } from "./confetti";
import { discountFor, type Promo } from "./format";
import type { MenuItem, OptionGroup } from "./restaurant";

// id is `<itemId>` or `<itemId>|<chosen options>`, so the same dish with different options gets its own line.
export type CartLine = { id: string; name: string; variant?: string; price: number; image: string; qty: number };

export type Order = {
  number: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  total: number;
  name: string;
  phone: string;
  type: string;
  address: string;
  addressDetail?: string;
  pin?: string;
  note: string;
  payment: string;
};

export type Picking = { id: string; item: MenuItem; options: OptionGroup[] };

type Cart = {
  slug: string;
  // Path of the current template version, e.g. /r/<slug>/simple. Links stay inside the version being viewed.
  base: string;
  ready: boolean;
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  promo?: Promo;
  countOf: (itemId: string) => number;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  picking: Picking | null;
  setPicking: (p: Picking | null) => void;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ slug, base, promo, children }: { slug: string; base: string; promo?: Promo; children: React.ReactNode }) {
  const key = `sopan-cart:${slug}`;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState<Picking | null>(null);

  // shortcut: localStorage per device, survives reloads only; fine for a mock with no backend.
  useEffect(() => {
    try {
      setLines(JSON.parse(localStorage.getItem(key) ?? "[]"));
    } catch {}
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(lines));
    } catch {}
  }, [key, lines, loaded]);

  const setQty = (id: string, qty: number) =>
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))));

  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const discount = discountFor(subtotal, promo);

  // Celebrate only when the user crosses the promo threshold, not when a saved cart loads already past it.
  const prevDiscount = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (prevDiscount.current === 0 && discount > 0) {
      // Wait out the 0.3s sheet slide-in so the burst starts from the banner's final position.
      setTimeout(() => confetti([...document.querySelectorAll("[data-promo]")].find((el) => el.getBoundingClientRect().height > 0)), 320);
    }
    prevDiscount.current = discount;
  }, [loaded, discount]);

  const value: Cart = {
    slug,
    base,
    ready: loaded,
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal,
    discount,
    total: subtotal - discount,
    promo,
    countOf: (itemId) => lines.filter((l) => l.id === itemId || l.id.startsWith(`${itemId}|`)).reduce((n, l) => n + l.qty, 0),
    add: (line, qty = 1) =>
      setLines((ls) =>
        ls.some((l) => l.id === line.id) ? ls.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l)) : [...ls, { ...line, qty }],
      ),
    setQty,
    clear: () => setLines([]),
    open,
    setOpen,
    picking,
    setPicking,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart di luar CartProvider");
  return c;
}

export const orderKey = (slug: string) => `sopan-order:${slug}`;
