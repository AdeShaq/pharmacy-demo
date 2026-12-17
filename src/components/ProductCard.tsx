import Link from "next/link";
import type { Product } from "@prisma/client";
import { money } from "@/lib/format";
import { cartProduct } from "@/lib/catalog";
import { Pack } from "./Pack";
import { ScheduleTag } from "./ScheduleTag";
import { AddToCart } from "./AddToCart";

export function ProductCard({ p, stock }: { p: Product; stock: number }) {
  return (
    <article className="flex flex-col border-t-2 border-ink pt-4">
      <Link href={`/product/${p.slug}`} className="group block rounded-lg bg-[#e9eeeb] py-6">
        <div className="transition-transform duration-200 group-hover:-translate-y-1"><Pack brand={p.brand} strength={p.strength} form={p.form} color={p.packColor} schedule={p.schedule} coldChain={p.coldChain} /></div>
      </Link>
      <div className="mt-3 flex flex-1 flex-col gap-2">
        <div><ScheduleTag schedule={p.schedule} /></div>
        <h3 className="font-sans text-base font-bold leading-snug tracking-normal">
          <Link href={`/product/${p.slug}`} className="hover:underline">{p.name}</Link>
        </h3>
        <p className="text-sm text-ink-soft">{p.packSize}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="font-display text-xl font-bold">{money(p.priceCents)}</span>
          <div className="w-full sm:w-36"><AddToCart product={cartProduct(p)} inStock={stock > 0} compact /></div>
        </div>
      </div>
    </article>
  );
}
