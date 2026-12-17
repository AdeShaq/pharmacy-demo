"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { id: string; slug: string; name: string; priceCents: number; schedule: string; maxPerOrder: number; qty: number; packColor: string; brand: string; strength: string; form: string; coldChain?: boolean };
type Ctx = { lines: CartLine[]; ready: boolean; add: (l: Omit<CartLine, "qty">, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void };

const CartContext = createContext<Ctx | null>(null);
const KEY = "cart-v1"; // product ids and quantities only, never health data

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setLines(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, "qty">, qty = 1) =>
    setLines((cur) => {
      const found = cur.find((c) => c.id === l.id);
      if (found) return cur.map((c) => (c.id === l.id ? { ...c, qty: Math.min(c.maxPerOrder, c.qty + qty) } : c));
      return [...cur, { ...l, qty: Math.min(l.maxPerOrder, qty) }];
    }), []);
  const setQty = useCallback((id: string, qty: number) =>
    setLines((cur) => cur.map((c) => (c.id === id ? { ...c, qty: Math.max(1, Math.min(c.maxPerOrder, qty)) } : c))), []);
  const remove = useCallback((id: string) => setLines((cur) => cur.filter((c) => c.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => ({ lines, ready, add, setQty, remove, clear }), [lines, ready, add, setQty, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export function CartCount() {
  const { lines } = useCart();
  const n = lines.reduce((s, l) => s + l.qty, 0);
  return <span className="sr-only sm:not-sr-only">{n ? `Basket (${n})` : "Basket"}</span>;
}
