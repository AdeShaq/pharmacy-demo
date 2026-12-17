"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./Icon";
import { money } from "@/lib/format";

export type CartLine = {
  id: string; slug: string; name: string; priceCents: number; schedule: string; maxPerOrder: number; qty: number;
  packColor: string; packStyle?: string; brand: string; strength: string; form: string; coldChain?: boolean;
};
type Added = { name: string; qty: number; priceCents: number; at: number };
type Ctx = {
  lines: CartLine[]; ready: boolean; count: number;
  add: (l: Omit<CartLine, "qty">, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "cart-v1"; // product ids and quantities only, never health data

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [added, setAdded] = useState<Added | null>(null);
  useEffect(() => {
    try { setLines(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, "qty">, qty = 1) => {
    setLines((cur) => {
      const found = cur.find((c) => c.id === l.id);
      if (found) return cur.map((c) => (c.id === l.id ? { ...c, qty: Math.min(c.maxPerOrder, c.qty + qty) } : c));
      return [...cur, { ...l, qty: Math.min(l.maxPerOrder, qty) }];
    });
    setAdded({ name: l.name, qty, priceCents: l.priceCents, at: Date.now() });
  }, []);
  const setQty = useCallback((id: string, qty: number) =>
    setLines((cur) => cur.map((c) => (c.id === id ? { ...c, qty: Math.max(1, Math.min(c.maxPerOrder, qty)) } : c))), []);
  const remove = useCallback((id: string) => setLines((cur) => cur.filter((c) => c.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const value = useMemo(() => ({ lines, ready, count, add, setQty, remove, clear }), [lines, ready, count, add, setQty, remove, clear]);
  return (
    <CartContext.Provider value={value}>
      {children}
      <AddedToast added={added} count={count} onClose={() => setAdded(null)} />
    </CartContext.Provider>
  );
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

/** Basket count in the header. aria-live so screen readers hear the change. */
export function CartCount() {
  const { count, ready } = useCart();
  return (
    <span aria-live="polite" className="flex items-center">
      <span className="sr-only">Basket, {count} {count === 1 ? "item" : "items"}</span>
      {ready && count > 0 && (
        <span aria-hidden className="absolute right-0 top-0.5 grid min-w-5 place-items-center rounded-full bg-red px-1 text-xs font-bold leading-5 text-white md:left-7 md:right-auto">{count}</span>
      )}
    </span>
  );
}

function AddedToast({ added, count, onClose }: { added: Added | null; count: number; onClose: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!added) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(onClose, 5000);
    return () => clearTimeout(timer.current);
  }, [added, onClose]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:justify-end">
      {added && (
        <div key={added.at} className="toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[10px] bg-ink p-4 text-white shadow-[0_12px_32px_-12px_rgba(22,32,43,.6)] on-dark">
          <span className="mt-0.5 grid size-7 place-items-center rounded-full bg-green"><Icon name="check" size={16} strokeWidth={2.5} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Added to your basket</p>
            <p className="truncate text-sm text-white/80">{added.name}, {money(added.priceCents)}</p>
            <div className="mt-3 flex gap-2">
              <Link href="/cart" onClick={onClose} className="btn btn-sm bg-white text-ink hover:bg-mint">View basket ({count})</Link>
              <Link href="/checkout" onClick={onClose} className="btn btn-sm border border-white/40 text-white hover:bg-white/10">Checkout</Link>
            </div>
          </div>
          <button onClick={onClose} className="-m-1 grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label="Close"><Icon name="x" size={18} /></button>
        </div>
      )}
    </div>
  );
}
