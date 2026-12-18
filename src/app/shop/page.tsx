import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { stockByProduct } from "@/lib/catalog";
import { CATEGORIES, CATEGORY_NOTES, PRICE_BANDS } from "@/lib/categories";
import { SCHEDULE, type Schedule } from "@/lib/rules";
import { ProductCard } from "@/components/ProductCard";
import { Icon } from "@/components/Icon";
import { SortSelect } from "./SortSelect";
import AnimatedContent from "@/components/bits/AnimatedContent";

type SP = { category?: string; schedule?: string; q?: string; price?: string; offers?: string; sort?: string; page?: string };
const PER_PAGE = 24;
const SORTS = { popular: "Most popular", "price-asc": "Price, low to high", "price-desc": "Price, high to low", name: "Name, A to Z" } as const;

// Common brand names people search for, mapped to the generic medicine we stock.
const ALIASES: Record<string, string> = {
  panadol: "paracetamol", emzor: "paracetamol", coartem: "artemether", lonart: "artemether", ventolin: "salbutamol",
  flagyl: "metronidazole", postinor: "levonorgestrel", buscopan: "hyoscine", piriton: "chlorphenamine", imodium: "loperamide",
  ors: "rehydration", bp: "blood pressure", glucometer: "glucose", diflucan: "fluconazole", vaseline: "petroleum", dettol: "antiseptic",
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  return { title: sp.q ? `Search: ${sp.q}` : sp.category ?? "Shop all products" };
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const sort = (sp.sort && sp.sort in SORTS ? sp.sort : "popular") as keyof typeof SORTS;
  const band = PRICE_BANDS.find((b) => b.key === sp.price);
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.ProductWhereInput = { active: true };
  if (sp.category) where.category = sp.category;
  if (sp.schedule && sp.schedule in SCHEDULE) where.schedule = sp.schedule;
  if (band) where.priceCents = { gte: band.min, lte: band.max };
  if (sp.offers) where.wasPriceCents = { not: null };
  const q = (sp.q ?? "").trim().slice(0, 60);
  if (q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => ALIASES[w] ?? w);
    where.AND = words.map((w) => ({
      OR: (["name", "activeIngredient", "category", "brand", "description"] as const).map((f) => ({ [f]: { contains: w, mode: "insensitive" as const } })),
    }));
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price-asc" ? [{ priceCents: "asc" }] : sort === "price-desc" ? [{ priceCents: "desc" }] : sort === "name" ? [{ name: "asc" }] : [{ popularity: "desc" }];

  const [total, products, stock, catCounts] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({ where, orderBy, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    stockByProduct(),
    db.product.groupBy({ by: ["category"], where: { active: true }, _count: true }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const href = (patch: Partial<SP>) => {
    const next = { ...sp, page: undefined, ...patch };
    const p = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]);
    return `/shop${p.size ? `?${p}` : ""}`;
  };
  const title = q ? `Results for “${q}”` : sp.category ?? (sp.offers ? "Offers" : sp.schedule ? SCHEDULE[sp.schedule as Schedule]?.label : "All products");
  const active: [string, Partial<SP>][] = [
    ...(sp.category ? [[sp.category, { category: undefined }] as [string, Partial<SP>]] : []),
    ...(sp.schedule && sp.schedule in SCHEDULE ? [[SCHEDULE[sp.schedule as Schedule].label, { schedule: undefined }] as [string, Partial<SP>]] : []),
    ...(band ? [[band.label, { price: undefined }] as [string, Partial<SP>]] : []),
    ...(sp.offers ? [["On offer", { offers: undefined }] as [string, Partial<SP>]] : []),
    ...(q ? [[`“${q}”`, { q: undefined }] as [string, Partial<SP>]] : []),
  ];

  const filters = (
    <div className="grid gap-7">
      <FilterGroup title="Category">
        <FilterLink href={href({ category: undefined })} on={!sp.category}>All categories</FilterLink>
        {CATEGORIES.map((c) => (
          <FilterLink key={c.name} href={href({ category: c.name })} on={sp.category === c.name} count={catCounts.find((x) => x.category === c.name)?._count}>{c.name}</FilterLink>
        ))}
      </FilterGroup>
      <FilterGroup title="Type">
        <FilterLink href={href({ schedule: undefined })} on={!sp.schedule}>Any type</FilterLink>
        {(Object.keys(SCHEDULE) as Schedule[]).map((k) => <FilterLink key={k} href={href({ schedule: k })} on={sp.schedule === k}>{SCHEDULE[k].label}</FilterLink>)}
      </FilterGroup>
      <FilterGroup title="Price">
        <FilterLink href={href({ price: undefined })} on={!band}>Any price</FilterLink>
        {PRICE_BANDS.map((b) => <FilterLink key={b.key} href={href({ price: b.key })} on={band?.key === b.key}>{b.label}</FilterLink>)}
      </FilterGroup>
      <FilterGroup title="Offers">
        <FilterLink href={href({ offers: sp.offers ? undefined : "1" })} on={!!sp.offers}>On offer only</FilterLink>
      </FilterGroup>
    </div>
  );

  return (
    <div className="container-x py-8 md:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap gap-1"><li><Link href="/" className="hover:underline">Home</Link> /</li><li><Link href="/shop" className="hover:underline">Shop</Link>{sp.category && " /"}</li>{sp.category && <li aria-current="page">{sp.category}</li>}</ol>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{title}</h1>
      {sp.category && CATEGORIES.find((c) => c.name === sp.category) && (
        <p className="mt-2 text-ink-soft">{CATEGORIES.find((c) => c.name === sp.category)!.blurb}.</p>
      )}
      {sp.category && CATEGORY_NOTES[sp.category] && (
        <p className="mt-4 flex max-w-3xl gap-3 rounded-[10px] border border-amber bg-amber-wash p-4"><Icon name="info" className="mt-0.5 shrink-0" />{CATEGORY_NOTES[sp.category]}</p>
      )}
      {sp.schedule && sp.schedule !== "OTC" && (
        <p className="mt-4 flex max-w-2xl gap-3 rounded-[10px] bg-amber-wash p-4"><Icon name="info" className="mt-0.5" />{SCHEDULE[sp.schedule as Schedule]?.help}</p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-4">{filters}</div>
        </aside>

        <div>
          <details className="group mb-5 rounded-[10px] border border-mist bg-white lg:hidden">
            <summary className="flex min-h-12 list-none items-center justify-between gap-2 px-4 font-bold [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2"><Icon name="filter" size={18} />Filters{active.length ? ` (${active.length})` : ""}</span>
              <Icon name="chevronDown" size={18} className="transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-mist p-4">{filters}</div>
          </details>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mist pb-4">
            <p aria-live="polite"><b>{total}</b> {total === 1 ? "product" : "products"}</p>
            <SortSelect value={sort} options={SORTS} hidden={Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && k !== "sort" && k !== "page")) as Record<string, string>} />
          </div>
          {active.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
              {active.map(([label, patch]) => (
                <li key={label}><Link href={href(patch)} className="chip" aria-label={`Remove filter ${label}`}>{label}<Icon name="x" size={14} /></Link></li>
              ))}
              <li><Link href="/shop" className="chip border-transparent text-green underline">Clear all</Link></li>
            </ul>
          )}

          <h2 className="sr-only">Products</h2>
          {products.length ? (
            <AnimatedContent key={`${q}|${sp.category}|${sp.schedule}|${sp.price}|${sp.offers}|${sort}|${page}`} stagger={0.04} distance={28} duration={0.5} ease="power2.out" threshold={0.05}
              className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} stock={stock.get(p.id) ?? 0} />)}
            </AnimatedContent>
          ) : (
            <div className="mt-8 rounded-[10px] bg-white p-8 ring-1 ring-mist">
              <p className="text-xl font-bold">Nothing matches {q ? `“${q}”` : "these filters"}.</p>
              <p className="mt-2 text-ink-soft">Check the spelling, try the generic name of the medicine, or search for a symptom.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Paracetamol", "Malaria", "Cough", "Vitamin", "Diarrhoea", "Allergy"].map((t) => <Link key={t} href={`/shop?q=${t}`} className="chip">{t}</Link>)}
              </div>
              <p className="mt-6">Can&apos;t find a medicine? <Link href="/contact" className="link">Ask a pharmacist</Link> and we will tell you if we can get it.</p>
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              {page > 1 && <Link href={href({ page: String(page - 1) })} className="btn btn-sm btn-ghost"><Icon name="chevronLeft" size={16} />Previous</Link>}
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={href({ page: String(n) })} aria-current={n === page ? "page" : undefined}
                  className="grid size-11 place-items-center rounded-full font-bold hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white">{n}</Link>
              ))}
              {page < pages && <Link href={href({ page: String(page + 1) })} className="btn btn-sm btn-ghost">Next<Icon name="chevronRight" size={16} /></Link>}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-display text-lg font-bold">{title}</legend>
      <ul className="grid gap-0.5">{children}</ul>
    </fieldset>
  );
}

function FilterLink({ href, on, count, children }: { href: string; on: boolean; count?: number; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} aria-current={on ? "true" : undefined}
        className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-2.5 text-[0.95rem] hover:bg-white aria-[current=true]:bg-green-wash aria-[current=true]:font-bold aria-[current=true]:text-green-deep">
        <span>{children}</span>{count !== undefined && <span className="text-sm text-ink-soft">{count}</span>}
      </Link>
    </li>
  );
}
