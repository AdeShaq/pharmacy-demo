"use client";
import { useState } from "react";
import { useCart, type CartLine } from "./cart";

export function AddToCart({ product, inStock, compact }: { product: Omit<CartLine, "qty">; inStock: boolean; compact?: boolean }) {
  const { add, lines } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = lines.find((l) => l.id === product.id)?.qty ?? 0;
  const atLimit = inCart >= product.maxPerOrder;

  if (!inStock) return <button className="btn btn-ghost" disabled>Out of stock</button>;
  return (
    <div className="flex flex-col gap-1">
      <button
        className={`btn btn-primary ${compact ? "w-full px-3 py-2 text-sm" : ""}`}
        disabled={atLimit}
        onClick={() => { add(product); setAdded(true); setTimeout(() => setAdded(false), 1500); }}
      >
        {atLimit ? `Limit ${product.maxPerOrder} per order` : added ? "Added to basket" : "Add to basket"}
      </button>
      <span role="status" className="sr-only">{added ? `${product.name} added to basket` : ""}</span>
    </div>
  );
}
