"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { confetti } from "./confetti";
import { discountFor, type Promo } from "./format";
import type { MenuItem, OptionGroup } from "./restaurant";
import { isOpen, type Schedule } from "./schedule";

// id is `<itemId>` or `<itemId>|<chosen options>`, so the same dish with different options gets its own line.
export type CartLine = { id: string; name: string; variant?: string; price: number; image: string; qty: number; branches?: string[] };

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
  // Only set when the restaurant has branches / opening hours.
  branch?: string;
  shipping?: number;
  processNote?: string;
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
  schedule?: Schedule;
  // "unknown" until mounted, so server and client render the same markup.
  status: "unknown" | "open" | "closed";
  // True when ongkir is calculated at checkout from the nearest branch.
  autoShipping: boolean;
  // Opens the "shop is closed, order is processed later" pop up, once per kind ("cart" or "form") per visit.
  warnClosed: (kind: "cart" | "form") => void;
  closedNotice: boolean;
  setClosedNotice: (v: boolean) => void;
  // Multi-branch shops: chosen branch, all branch names, and the ones every cart line is sold at.
  branch: string | null;
  setBranch: (name: string) => void;
  branchNames: string[];
  allowedBranches: string[];
  // Item refused because its branches differ from the cart's; shown in BranchDialog.
  conflict: { line: Omit<CartLine, "qty">; qty: number; blocking: CartLine[] } | null;
  resolveConflict: (replace: boolean) => void;
  countOf: (itemId: string) => number;
  // False when refused (branch conflict); callers then skip opening the cart.
  add: (line: Omit<CartLine, "qty">, qty?: number) => boolean;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  picking: Picking | null;
  setPicking: (p: Picking | null) => void;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({
  slug,
  base,
  promo,
  schedule,
  autoShipping = false,
  branchNames = [],
  children,
}: {
  slug: string;
  base: string;
  promo?: Promo;
  schedule?: Schedule;
  autoShipping?: boolean;
  branchNames?: string[];
  children: React.ReactNode;
}) {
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

  const [status, setStatus] = useState<Cart["status"]>("unknown");
  useEffect(() => {
    if (!schedule) return;
    const tick = () => setStatus(isOpen(schedule, new Date()) ? "open" : "closed");
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [schedule]);
  const [closedNotice, setClosedNotice] = useState(false);
  const warned = useRef(new Set<string>());
  const warnClosed = useCallback(
    (kind: "cart" | "form") => {
      if (status !== "closed" || warned.current.has(kind)) return;
      warned.current.add(kind);
      setClosedNotice(true);
    },
    [status],
  );

  const branchKey = `sopan-branch:${slug}`;
  const [branch, setBranch] = useState<string | null>(branchNames[0] ?? null);
  useEffect(() => {
    const saved = localStorage.getItem(branchKey);
    if (saved && branchNames.includes(saved)) setBranch(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restore once per slug
  }, [branchKey]);
  useEffect(() => {
    if (loaded && branch) localStorage.setItem(branchKey, branch);
  }, [branchKey, branch, loaded]);
  const allowedBranches = branchNames.filter((b) => lines.every((l) => !l.branches || l.branches.includes(b)));

  // Menus sold at different branch sets never share one cart (e.g. Cipete-only sop vs brisket at both).
  const branchSet = (l: { branches?: string[] }) => (l.branches ?? branchNames).join(",");
  const [conflict, setConflict] = useState<Cart["conflict"]>(null);
  const put = (line: Omit<CartLine, "qty">, qty: number, ls: CartLine[]) =>
    ls.some((l) => l.id === line.id) ? ls.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l)) : [...ls, { ...line, qty }];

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
    schedule,
    status,
    autoShipping,
    warnClosed,
    closedNotice,
    setClosedNotice,
    branch,
    setBranch,
    branchNames,
    allowedBranches,
    conflict,
    resolveConflict: (replace) => {
      if (replace && conflict) {
        const { line, qty, blocking } = conflict;
        setLines((ls) => put(line, qty, ls.filter((l) => !blocking.some((b) => b.id === l.id))));
        if (branch && line.branches && !line.branches.includes(branch)) setBranch(line.branches[0]);
        setOpen(true);
      }
      setConflict(null);
    },
    countOf: (itemId) => lines.filter((l) => l.id === itemId || l.id.startsWith(`${itemId}|`)).reduce((n, l) => n + l.qty, 0),
    add: (line, qty = 1) => {
      const blocking = branchNames.length > 1 ? lines.filter((l) => branchSet(l) !== branchSet(line)) : [];
      if (blocking.length) {
        setConflict({ line, qty, blocking });
        return false;
      }
      warnClosed("cart");
      setLines((ls) => put(line, qty, ls));
      return true;
    },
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
