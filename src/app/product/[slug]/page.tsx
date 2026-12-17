import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { cartProduct, sellableCutoff } from "@/lib/catalog";
import { money } from "@/lib/format";
import { SCHEDULE, type Schedule } from "@/lib/rules";
import { Pack } from "@/components/Pack";
import { ScheduleTag } from "@/components/ScheduleTag";
import { AddToCart } from "@/components/AddToCart";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug }, include: { batches: { where: { expiresAt: { gt: sellableCutoff() } } } } });
  if (!p || !p.active) notFound();
  const stock = p.batches.reduce((s, b) => s + b.quantity, 0);
  const sched = SCHEDULE[p.schedule as Schedule];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <Link href="/shop" className="hover:underline">Shop</Link> / <Link href={`/shop?category=${encodeURIComponent(p.category)}`} className="hover:underline">{p.category}</Link>
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,420px)_1fr]">
        <div className="rounded-xl bg-[#e9eeeb] py-14"><Pack size="lg" brand={p.brand} strength={p.strength} form={p.form} color={p.packColor} schedule={p.schedule} coldChain={p.coldChain} /></div>
        <div>
          <ScheduleTag schedule={p.schedule} />
          <h1 className="mt-3 text-4xl font-extrabold">{p.name}</h1>
          <p className="mt-2 text-ink-soft">{p.packSize}. Active ingredient: {p.activeIngredient}.</p>
          {p.nafdacNo && <p className="mt-1 text-sm text-ink-soft">NAFDAC reg. no. {p.nafdacNo}</p>}
          <p className="mt-5 max-w-[60ch] text-lg">{p.description}</p>
          <p className="mt-6 font-display text-3xl font-bold">{money(p.priceCents)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <AddToCart product={cartProduct(p)} inStock={stock > 0} />
            <span className="text-sm text-ink-soft">{stock > 0 ? (stock < 20 ? `Only ${stock} left` : "In stock") : "Out of stock"}. Limit {p.maxPerOrder} per order.</span>
          </div>
          {p.schedule !== "OTC" && (
            <div className={`mt-6 max-w-xl rounded-lg p-4 ${p.schedule === "PRESCRIPTION" ? "border-2 border-ink bg-white" : "bg-amber-wash"}`}>
              <p className="font-bold">{sched.label}</p>
              <p className="mt-1">{sched.help} <Link href="/prescriptions" className="link">How this works</Link></p>
            </div>
          )}
          {p.coldChain && <p className="mt-4 max-w-xl rounded-lg bg-sky-50 p-4">Shipped in a chilled box to Lagos and FCT Abuja only. Someone must be home to receive it.</p>}
          <dl className="mt-8 grid max-w-xl gap-5">
            <div><dt className="font-display text-xl font-bold">How to take it</dt><dd className="mt-1">{p.directions}</dd></div>
            <div><dt className="font-display text-xl font-bold">Before you take it</dt><dd className="mt-1">{p.warnings}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
