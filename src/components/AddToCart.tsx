"use client";
import { useState } from "react";
import { useCart, type CartLine } from "./cart";
import { Icon } from "./Icon";

type Props = { product: Omit<CartLine, "qty">; inStock: boolean; compact?: boolean; withQty?: boolean; id?: string };

/** Add-to-basket button. The toast in CartProvider announces the result, so this button only changes its own label. */
export function AddToCart({ product, inStock, compact, withQty, id }: Props) {
  const { add, lines } = useCart();
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const inCart = lines.find((l) => l.id === product.id)?.qty ?? 0;
  const left = Math.max(0, product.maxPerOrder - inCart);
  const atLimit = left === 0;

  if (!inStock) return <button className={`btn btn-ghost ${compact ? "btn-sm w-full" : ""}`} disabled>Out of stock</button>;
  return (
    <div id={id} className={`flex gap-2 ${compact ? "" : "flex-wrap items-end"}`}>
      {withQty && !atLimit && product.maxPerOrder > 1 && (
        <label className="field w-24">
          <span className="text-sm">Quantity</span>
          <select className="input" value={Math.min(qty, left)} onChange={(e) => setQty(Number(e.target.value))}>
            {Array.from({ length: left }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      )}
      <button
        type="button"
        className={`btn btn-primary ${compact ? "btn-sm w-full px-2 max-sm:text-[0.875rem]" : "min-w-52 flex-1 sm:flex-none"}`}
        disabled={atLimit}
        onClick={() => { add(product, Math.min(qty, left)); setAdded(true); setTimeout(() => setAdded(false), 1500); }}
      >
        {added ? <><Icon name="check" size={18} strokeWidth={2.5} />Added to basket</> : atLimit ? `Limit ${product.maxPerOrder} per order` : <><Icon name="bag" size={18} className={compact ? "max-sm:hidden" : ""} />Add to basket</>}
      </button>
    </div>
  );
}
