import Link from "next/link";
import type { Product } from "@prisma/client";
import { money } from "@/lib/format";
import { cartProduct } from "@/lib/catalog";
import { Packshot } from "./Packshot";
import { ScheduleTag } from "./ScheduleTag";
import { AddToCart } from "./AddToCart";
import { Icon } from "./Icon";

export function ProductCard({ p, stock }: { p: Product; stock: number }) {
  const saving = p.wasPriceCents && p.wasPriceCents > p.priceCents ? p.wasPriceCents - p.priceCents : 0;
  return (
    <article className="relative flex h-full flex-col rounded-[10px] border border-mist bg-white p-3 transition-colors hover:border-line sm:p-4" aria-labelledby={`p-${p.id}`}>
      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden px-4 pb-1 pt-7" tabIndex={-1} aria-hidden>
        <Packshot className="mx-auto h-full w-auto" style={p.packStyle} color={p.packColor} brand={p.brand} strength={p.strength} slug={p.slug} />
        <span className="absolute left-0 top-0 flex flex-wrap gap-1">
          {p.schedule !== "OTC" && <ScheduleTag schedule={p.schedule} small />}
          {p.coldChain && <span className="inline-flex items-center gap-1 rounded bg-blue-wash px-1.5 py-0.5 text-xs font-bold text-blue"><Icon name="snowflake" size={12} />Chilled</span>}
        </span>
        {saving > 0 && <span className="absolute right-0 top-0 rounded bg-red px-1.5 py-0.5 text-xs font-bold text-white">Save {money(saving)}</span>}
      </Link>
      <div className="mt-2 flex flex-1 flex-col border-t border-mist pt-3">
        <p className="text-[0.8125rem] text-ink-soft">{p.brand}</p>
        <h3 id={`p-${p.id}`} className="text-[0.9375rem] font-semibold leading-snug">
          <Link href={`/product/${p.slug}`} className="line-clamp-2 [overflow-wrap:anywhere] hover:underline">{p.name}</Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-soft">{p.packSize}</p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="price text-lg">{money(p.priceCents)}</span>
          {saving > 0 && <s className="text-sm text-ink-soft"><span className="sr-only">Was </span>{money(p.wasPriceCents!)}</s>}
        </p>
        {stock > 0 && stock < 15 && <p className="text-sm font-bold text-red">Only {stock} left</p>}
        <div className="mt-auto pt-3"><AddToCart product={cartProduct(p)} inStock={stock > 0} compact /></div>
      </div>
    </article>
  );
}
