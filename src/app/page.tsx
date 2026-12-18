import Link from "next/link";
import { db } from "@/lib/db";
import { stockByProduct } from "@/lib/catalog";
import { CATEGORIES, categoryHref } from "@/lib/categories";
import { BUSINESS, fullAddress } from "@/lib/business";
import { ProductCard } from "@/components/ProductCard";
import { Packshot } from "@/components/Packshot";
import { Icon } from "@/components/Icon";
import SplitText from "@/components/bits/SplitText";
import AnimatedContent from "@/components/bits/AnimatedContent";
import SpotlightCard from "@/components/bits/SpotlightCard";
import Magnet from "@/components/bits/Magnet";
import LogoLoop from "@/components/bits/LogoLoop";

const AREAS = ["Surulere", "Yaba", "Ebute Metta", "Mushin", "Ikeja", "Lekki", "Victoria Island", "Ikoyi", "Gbagada", "Festac", "Apapa", "Ojota", "Maryland", "Ajah"];

// The home page is a front door, not the whole shop: it points to categories, bestsellers and the store.
export default async function Home() {
  const [products, stock] = await Promise.all([db.product.findMany({ where: { active: true } }), stockByProduct()]);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const bestsellers = products.filter((p) => p.schedule !== "PRESCRIPTION").sort((a, b) => b.popularity - a.popularity).slice(0, 5);
  const categories = CATEGORIES.slice(0, 8);

  return (
    <>
      <section className="container-x grid gap-4 pt-6 md:pt-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="on-dark flex flex-col justify-center rounded-[10px] bg-green px-6 py-10 text-white sm:px-10 sm:py-14">
          <SplitText tag="h1" text="Your neighbourhood pharmacy in Surulere, now online." splitType="words" effect="rise" trigger="load" duration={0.7} delay={45} className="max-w-[20ch] text-3xl font-extrabold leading-[1.15] sm:text-[2.6rem]" />
          <p className="mt-4 max-w-[52ch] text-white/85 sm:text-lg">
            Order everyday medicines and health products, or upload a prescription for our pharmacist to check. We deliver to your door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnet padding={40} magnetStrength={6} maxOffset={10}><Link href="/shop" className="btn bg-white text-green-deep hover:bg-mint">Shop medicines</Link></Magnet>
            <Link href="/prescriptions" className="btn border border-white/60 text-white hover:bg-white/10"><Icon name="upload" size={18} />Upload a prescription</Link>
          </div>
        </div>

        <aside className="flex flex-col rounded-[10px] border border-mist p-6 sm:p-8" aria-labelledby="visit-title">
          <h2 id="visit-title" className="text-xl font-extrabold">Visit the pharmacy</h2>
          <address className="mt-3 not-italic">
            <span className="font-semibold">{BUSINESS.name}</span><br />
            {fullAddress}<br />
            <span className="text-ink-soft">{BUSINESS.landmark}</span>
          </address>
          {BUSINESS.hours.length > 0 && (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
              {BUSINESS.hours.map(([d, t]) => <div key={d} className="contents"><dt className="text-ink-soft">{d}</dt><dd>{t}</dd></div>)}
            </dl>
          )}
          <p className="mt-4 text-[0.9375rem] text-ink-soft">Walk in to speak with a pharmacist, or order here and we deliver.</p>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-6">
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Icon name="pin" size={18} />Get directions</a>
            <Link href="/contact" className="btn btn-ghost">Store details</Link>
          </div>
        </aside>
      </section>

      <section className="container-x pt-6" aria-label="Areas we deliver to">
        <div className="flex items-center gap-4 rounded-[10px] border border-mist py-3 pl-4">
          <span className="flex shrink-0 items-center gap-2 text-sm font-bold text-green"><Icon name="truck" size={18} />We deliver to</span>
          <div className="min-w-0 flex-1">
            <LogoLoop logos={AREAS.map((a) => ({ node: <span className="whitespace-nowrap font-semibold text-ink">{a}</span>, title: a }))}
              speed={38} gap={36} logoHeight={22} pauseOnHover fadeOut fadeOutColor="#ffffff" ariaLabel="Lagos areas we deliver to" />
          </div>
        </div>
      </section>

      <AnimatedContent distance={40} duration={0.7} ease="power3.out" threshold={0.15}>
      <section className="container-x pt-14" aria-labelledby="cat-title">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="cat-title" className="section-title">Shop by category</h2>
          <Link href="/shop" className="link shrink-0 font-semibold">All categories</Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((c) => {
            const f = bySlug.get(c.feature);
            return (
              <li key={c.name}>
                <SpotlightCard theme="light" spotlightColor="rgba(10, 107, 71, 0.22)" className="!h-full !rounded-[10px] !p-0">
                <Link href={categoryHref(c.name)} className="flex h-full min-h-14 items-center gap-3 rounded-[10px] px-3.5 py-3">
                  <span className="hidden h-14 w-12 shrink-0 place-items-center sm:grid">
                    {f && <Packshot className="h-full w-auto" style={f.packStyle} color={f.packColor} brand={f.brand} strength={f.strength} slug={f.slug} />}
                  </span>
                  <span className="font-semibold leading-snug">{c.name}</span>
                </Link>
                </SpotlightCard>
              </li>
            );
          })}
        </ul>
      </section>

      </AnimatedContent>

      <section className="pt-14" aria-labelledby="best-title">
        <div className="container-x flex items-baseline justify-between gap-4">
          <h2 id="best-title" className="section-title">Bestsellers</h2>
          <Link href="/shop?sort=popular" className="link shrink-0 font-semibold">See all</Link>
        </div>
        {/* Swipeable row on phones, grid on wider screens. */}
        <div className="container-x">
          <AnimatedContent stagger={0.08} distance={36} duration={0.6} ease="power3.out" threshold={0.1} className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-5">
            {bestsellers.map((p) => (
              <div key={p.id} className="w-[42vw] max-w-[220px] shrink-0 snap-start md:w-auto md:max-w-none">
                <ProductCard p={p} stock={stock.get(p.id) ?? 0} />
              </div>
            ))}
          </AnimatedContent>
        </div>
      </section>

      <AnimatedContent distance={30} duration={0.6} threshold={0.2}>
      <section className="container-x pt-14">
        <div className="flex flex-col gap-4 rounded-[10px] border border-mist bg-paper p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-xl font-extrabold">Have a prescription?</h2>
            <p className="mt-1 max-w-[60ch] text-ink-soft">Add your medicine to the basket and upload the prescription at checkout. Our pharmacist checks it before anything is packed, and refunds you in full if it cannot be dispensed.</p>
          </div>
          <Link href="/prescriptions" className="btn btn-primary shrink-0">How prescriptions work</Link>
        </div>
      </section>
      </AnimatedContent>
    </>
  );
}
