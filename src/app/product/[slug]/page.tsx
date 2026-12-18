import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { cartProduct, sellableCutoff, stockByProduct } from "@/lib/catalog";
import { money } from "@/lib/format";
import { categoryHref } from "@/lib/categories";
import { SCHEDULE, type Schedule } from "@/lib/rules";
import { Packshot } from "@/components/Packshot";
import { ScheduleTag } from "@/components/ScheduleTag";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard } from "@/components/ProductCard";
import { Icon } from "@/components/Icon";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import AnimatedContent from "@/components/bits/AnimatedContent";

const load = (slug: string) =>
  db.product.findUnique({ where: { slug }, include: { batches: { where: { expiresAt: { gt: sellableCutoff() } } } } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p || !p.active) notFound();
  const stock = p.batches.reduce((s, b) => s + b.quantity, 0);
  const sched = SCHEDULE[p.schedule as Schedule];
  const saving = p.wasPriceCents && p.wasPriceCents > p.priceCents ? p.wasPriceCents - p.priceCents : 0;
  const [related, stockMap] = await Promise.all([
    db.product.findMany({ where: { category: p.category, active: true, id: { not: p.id } }, orderBy: { popularity: "desc" }, take: 4 }),
    stockByProduct(),
  ]);

  // Product structured data for search engines and shopping agents.
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.slug,
    brand: { "@type": "Brand", name: p.brand }, category: p.category,
    offers: { "@type": "Offer", priceCurrency: "NGN", price: (p.priceCents / 100).toFixed(2), availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <div className="container-x pb-28 pt-8 md:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap gap-1">
          <li><Link href="/" className="hover:underline">Home</Link> /</li>
          <li><Link href="/shop" className="hover:underline">Shop</Link> /</li>
          <li><Link href={categoryHref(p.category)} className="hover:underline">{p.category}</Link> /</li>
          <li aria-current="page" className="text-ink">{p.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div className="relative self-start rounded-[10px] border border-mist bg-white px-8 py-10 md:sticky md:top-4">
          <Packshot className="mx-auto h-[300px] w-auto md:h-[420px]" style={p.packStyle} color={p.packColor} brand={p.brand} strength={p.strength} slug={p.slug} />
          {saving > 0 && <span className="absolute left-4 top-4 rounded-full bg-red px-3 py-1 text-sm font-bold text-white">Save {money(saving)}</span>}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <ScheduleTag schedule={p.schedule} />
            {p.coldChain && <span className="inline-flex items-center gap-1 rounded-full bg-blue-wash px-2.5 py-0.5 text-sm font-bold text-blue"><Icon name="snowflake" size={14} />Chilled delivery</span>}
          </div>
          <p className="mt-4 font-bold text-ink-soft">{p.brand}</p>
          <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">{p.name}</h1>
          <p className="mt-3 text-ink-soft">{p.packSize}. {p.form}.</p>
          <p className="mt-1 text-sm text-ink-soft">NAFDAC reg. no. {p.nafdacNo}</p>
          <p className="mt-6 flex items-baseline gap-3">
            <span className="price text-3xl">{money(p.priceCents)}</span>
            {saving > 0 && <s className="text-lg text-ink-soft"><span className="sr-only">Was </span>{money(p.wasPriceCents!)}</s>}
          </p>
          <p className={`mt-2 flex items-center gap-2 text-sm font-bold ${stock > 0 ? (stock < 15 ? "text-red" : "text-green") : "text-red"}`}>
            <span className={`size-2 rounded-full ${stock > 0 ? (stock < 15 ? "bg-red" : "bg-green") : "bg-red"}`} aria-hidden />
            {stock > 0 ? (stock < 15 ? `Only ${stock} left in stock` : "In stock") : "Out of stock"}
            <span className="font-normal text-ink-soft">Limit {p.maxPerOrder} per order.</span>
          </p>

          <div className="mt-6"><AddToCart id="buy-box" product={cartProduct(p)} inStock={stock > 0} withQty /></div>

          {p.schedule !== "OTC" && (
            <div className={`mt-6 rounded-[10px] p-5 ${p.schedule === "PRESCRIPTION" ? "border-2 border-ink bg-white" : "bg-amber-wash"}`}>
              <p className="flex items-center gap-2 font-bold"><Icon name={p.schedule === "PRESCRIPTION" ? "upload" : "shield"} size={20} />{sched.label}</p>
              <p className="mt-1">{sched.help} <Link href="/prescriptions" className="link">How this works</Link></p>
            </div>
          )}

          <ul className="mt-6 grid gap-3 rounded-[10px] border border-mist p-5 text-[0.9375rem]">
            <li className="flex gap-3"><Icon name="truck" className="mt-0.5 text-green" /><span><b>Delivered from our Surulere pharmacy:</b> same or next day in Lagos, 1 to 3 working days elsewhere.{p.coldChain ? " Chilled items go to Lagos addresses only." : ""} <Link href="/delivery" className="link">Delivery details</Link></span></li>
            <li className="flex gap-3"><Icon name="lock" className="mt-0.5 text-green" /><span><b>Pay securely with Paystack.</b> Full refund if a pharmacist cannot approve your order.</span></li>
            <li className="flex gap-3"><Icon name="chat" className="mt-0.5 text-green" /><span><b>Questions?</b> <Link href="/contact" className="link">Ask a pharmacist</Link> or visit the store.</span></li>
          </ul>

          <div className="mt-10 divide-y divide-mist border-y border-mist">
            <Section title="About this product" open>{p.description}</Section>
            <Section title="How to use" open>{p.directions}</Section>
            <Section title="Warnings" open>{p.warnings}</Section>
            <Section title="Storage">{p.storage}</Section>
            <Section title="Product details">
              <dl className="grid grid-cols-[150px_1fr] gap-y-1.5">
                <dt className="text-ink-soft">Active ingredient</dt><dd>{p.activeIngredient}</dd>
                <dt className="text-ink-soft">Strength</dt><dd>{p.strength}</dd>
                <dt className="text-ink-soft">Form</dt><dd>{p.form}</dd>
                <dt className="text-ink-soft">Pack size</dt><dd>{p.packSize}</dd>
                <dt className="text-ink-soft">NAFDAC reg. no.</dt><dd>{p.nafdacNo}</dd>
              </dl>
            </Section>
          </div>
          <p className="mt-4 text-sm text-ink-soft">Always read the leaflet. This information does not replace advice from your doctor or pharmacist.</p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="section-title">More in {p.category}</h2>
          <AnimatedContent stagger={0.07} distance={30} duration={0.55} threshold={0.1} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} stock={stockMap.get(r.id) ?? 0} />)}
          </AnimatedContent>
        </section>
      )}

      {/* Mobile buy bar */}
      <MobileBuyBar targetId="buy-box">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1"><p className="truncate text-sm text-ink-soft">{p.name}</p><p className="price text-xl">{money(p.priceCents)}</p></div>
          <div className="w-44"><AddToCart product={cartProduct(p)} inStock={stock > 0} compact /></div>
        </div>
      </MobileBuyBar>
    </div>
  );
}

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group py-1">
      <summary className="flex min-h-12 list-none items-center justify-between gap-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
        {title}<Icon name="chevronDown" size={20} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="max-w-[65ch] pb-4">{children}</div>
    </details>
  );
}
