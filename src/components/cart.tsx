"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { money } from "@/lib/format";

export type CartLine = {
  id: string; slug: string; name: string; priceCents: number; schedule: string; maxPerOrder: number; qty: number;
  packColor: string; packStyle?: string; brand: string; strength: string; form: string; coldChain?: boolean;
};
type Ctx = {
  lines: CartLine[]; ready: boolean; count: number;
  add: (l: Omit<CartLine, "qty">, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "cart-v1"; // product ids and quantities only, never health data

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const router = useRouter();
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
    toast.success("Added to your basket", {
      description: `${qty > 1 ? `${qty} × ` : ""}${l.name}, ${money(l.priceCents * qty)}`,
      action: { label: "View basket", onClick: () => router.push("/cart") },
    });
  }, [router]);
  const setQty = useCallback((id: string, qty: number) =>
    setLines((cur) => cur.map((c) => (c.id === id ? { ...c, qty: Math.max(1, Math.min(c.maxPerOrder, qty)) } : c))), []);
  const remove = useCallback((id: string) => {
    setLines((cur) => {
      const gone = cur.find((c) => c.id === id);
      if (gone) {
        const index = cur.indexOf(gone);
        toast("Removed from your basket", {
          description: gone.name,
          action: { label: "Undo", onClick: () => setLines((now) => (now.some((c) => c.id === id) ? now : [...now.slice(0, index), gone, ...now.slice(index)])) },
        });
      }
      return cur.filter((c) => c.id !== id);
    });
  }, []);
  const clear = useCallback(() => setLines([]), []);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const value = useMemo(() => ({ lines, ready, count, add, setQty, remove, clear }), [lines, ready, count, add, setQty, remove, clear]);
  return (
    <CartContext.Provider value={value}>
      {children}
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
        <span aria-hidden className="absolute -right-2.5 -top-2 grid min-w-5 place-items-center rounded-full bg-red px-1 text-xs font-bold leading-5 text-white">{count}</span>
      )}
    </span>
  );
}
