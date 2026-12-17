import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { stockByProduct } from "@/lib/catalog";
import { SCHEDULE, type Schedule } from "@/lib/rules";
import { ProductCard } from "@/components/ProductCard";

type SP = { category?: string; schedule?: string; q?: string };

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = { active: true };
  if (sp.category) where.category = sp.category;
  if (sp.schedule && sp.schedule in SCHEDULE) where.schedule = sp.schedule;
  if (sp.q) where.OR = [{ name: { contains: sp.q } }, { activeIngredient: { contains: sp.q } }, { category: { contains: sp.q } }];

  const [products, stock, cats] = await Promise.all([
    db.product.findMany({ where, orderBy: [{ schedule: "asc" }, { name: "asc" }] }),
    stockByProduct(),
    db.product.findMany({ where: { active: true }, select: { category: true }, distinct: ["category"], orderBy: { category: "asc" } }),
  ]);
  const href = (patch: Partial<SP>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/shop${p.size ? `?${p}` : ""}`;
  };
  const chip = (active: boolean) => `inline-block rounded-full px-3 py-1 text-sm font-bold ${active ? "bg-ink text-white" : "border border-mist bg-white hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">{sp.category ?? (sp.schedule ? SCHEDULE[sp.schedule as Schedule]?.label : "All products")}</h1>
      <form className="mt-6 flex max-w-lg gap-2" role="search">
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        {sp.schedule && <input type="hidden" name="schedule" value={sp.schedule} />}
        <label className="sr-only" htmlFor="q">Search medicines</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Search by name or ingredient" className="input" />
        <button className="btn btn-primary">Search</button>
      </form>

      <div className="mt-6 grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-sm font-bold">Type</span>
          <Link href={href({ schedule: undefined })} className={chip(!sp.schedule)}>Any</Link>
          {(Object.keys(SCHEDULE) as Schedule[]).map((k) => <Link key={k} href={href({ schedule: k })} className={chip(sp.schedule === k)}>{SCHEDULE[k].label}</Link>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-sm font-bold">Category</span>
          <Link href={href({ category: undefined })} className={chip(!sp.category)}>Any</Link>
          {cats.map((c) => <Link key={c.category} href={href({ category: c.category })} className={chip(sp.category === c.category)}>{c.category}</Link>)}
        </div>
      </div>

      {sp.schedule && sp.schedule !== "OTC" && (
        <p className="mt-6 max-w-2xl rounded-lg bg-amber-wash p-4">{SCHEDULE[sp.schedule as Schedule]?.help}</p>
      )}

      {products.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} p={p} stock={stock.get(p.id) ?? 0} />)}
        </div>
      ) : (
        <div className="mt-10 panel p-8">
          <p className="text-lg font-bold">No products match.</p>
          <p className="mt-1 text-ink-soft">Try a different word, or <Link className="link" href="/shop">clear the filters</Link>.</p>
        </div>
      )}
    </div>
  );
}
