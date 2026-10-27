"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CartLine = { id: string; name: string; price: number; image: string; qty: number };

export type Order = {
  number: string;
  lines: CartLine[];
  total: number;
  name: string;
  phone: string;
  type: string;
  address: string;
  note: string;
  payment: string;
};

type Cart = {
  slug: string;
  ready: boolean;
  lines: CartLine[];
  count: number;
  subtotal: number;
  qty: (id: string) => number;
  add: (line: Omit<CartLine, "qty">) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ slug, children }: { slug: string; children: React.ReactNode }) {
  const key = `sopan-cart:${slug}`;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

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

  const value: Cart = {
    slug,
    ready: loaded,
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
    qty: (id) => lines.find((l) => l.id === id)?.qty ?? 0,
    add: (line) =>
      setLines((ls) =>
        ls.some((l) => l.id === line.id) ? ls.map((l) => (l.id === line.id ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { ...line, qty: 1 }],
      ),
    setQty,
    clear: () => setLines([]),
    open,
    setOpen,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart di luar CartProvider");
  return c;
}

export const orderKey = (slug: string) => `sopan-order:${slug}`;
