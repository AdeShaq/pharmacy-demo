import Link from "next/link";
import { db } from "@/lib/db";
import { stockByProduct } from "@/lib/catalog";
import { CATEGORIES, categoryHref } from "@/lib/categories";
import { BUSINESS, fullAddress } from "@/lib/business";
import { DELIVERY_STATES } from "@/lib/rules";
import { ProductCard } from "@/components/ProductCard";
import { Packshot } from "@/components/Packshot";
import { Icon } from "@/components/Icon";
import { OrderCard } from "@/components/home/OrderCard";
import { Parallax } from "@/components/home/Parallax";
import SplitText from "@/components/bits/SplitText";
import CountUp from "@/components/bits/CountUp";
import AnimatedContent from "@/components/bits/AnimatedContent";
import SpotlightCard from "@/components/bits/SpotlightCard";
import Magnet from "@/components/bits/Magnet";
import LogoLoop from "@/components/bits/LogoLoop";

const AREAS = ["Surulere", "Yaba", "Ebute Metta", "Mushin", "Ikeja", "Lekki", "Victoria Island", "Ikoyi", "Gbagada", "Festac", "Apapa", "Maryland", "Ajah", "Ojota"];

const FEATURES: [string, string][] = [
  ["Checked by a pharmacist", "Every prescription and pharmacist-check medicine is reviewed before it is packed."],
  ["Refund if not approved", "If a pharmacist cannot approve your order, you get your money back in full."],
  ["Pay with Paystack", "Card, bank transfer or USSD. We never see your card details."],
  ["NAFDAC-registered stock", "Every product shows its NAFDAC number, and every pack's batch is recorded."],
  ["Cold-chain insulin", "Chilled medicines travel at 2 to 8 °C to Lagos addresses."],
  ["Discreet packaging", "Plain boxes with no product names on the outside."],
  ["Upload or walk in", "Upload a prescription at checkout, or bring the paper one to the store."],
  ["Your data stays private", "Only pharmacists see your health answers, and every view is logged."],
];

export default async function Home() {
  const [products, stock] = await Promise.all([db.product.findMany({ where: { active: true } }), stockByProduct()]);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const pick = (...slugs: string[]) => slugs.map((s) => bySlug.get(s)!).filter(Boolean);
  const heroItems = pick("amoxicillin-500", "paracetamol-500", "oral-rehydration-salts");
  const collage = products.filter((p) => p.schedule !== "PRESCRIPTION").sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const cols = [collage.slice(0, 2), collage.slice(2, 4), collage.slice(4, 6), collage.slice(6, 8)];
  const cats = CATEGORIES.slice(0, 8);

  return (
    <div className="home-root">
      {/* Hero */}
      <section className="overflow-hidden bg-[linear-gradient(120deg,#d4f3e2_0%,#c9ecef_45%,#e4ebff_100%)]">
        <div className="container-x grid items-center gap-14 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="eyebrow text-green-deep">Drug Consult Pharmacy, Surulere</p>
            <SplitText tag="h1" text="Medicines you can trust, delivered across Lagos." splitType="words" effect="rise" trigger="load" duration={0.7} delay={45} textAlign="left"
              className="mt-4 max-w-[16ch] text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-6xl" />
            <p className="mt-6 max-w-[48ch] text-lg text-ink/80">
              Order everyday medicines or upload a prescription. Our pharmacist checks every order before it leaves the pharmacy on Gbaja, Randle.
            </p>
            <dl className="mt-9 grid max-w-md grid-cols-3 gap-6">
              {[[products.length, "medicines and health products"], [CATEGORIES.length, "categories to shop"], [DELIVERY_STATES.length, "states we deliver to"]].map(([n, label]) => (
                <div key={label as string}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-3xl font-extrabold tracking-tight"><CountUp to={n as number} duration={1.6} trigger="view" /></dd>
                  <dd className="mt-1 text-sm leading-snug text-ink/70">{label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Magnet padding={40} magnetStrength={6} maxOffset={10}><Link href="/shop" className="btn btn-primary px-7">Shop medicines</Link></Magnet>
              <Link href="/prescriptions" className="btn btn-ghost px-6"><Icon name="upload" size={18} />Upload a prescription</Link>
            </div>
          </div>
          <OrderCard items={heroItems} />
        </div>
        <div className="border-t border-black/5 bg-white/40" aria-label="Areas we deliver to">
          <div className="container-x flex items-center gap-6 py-5">
            <span className="hidden shrink-0 text-sm font-bold text-ink/60 sm:block">We deliver to</span>
            <div className="min-w-0 flex-1 overflow-hidden">
              <LogoLoop logos={AREAS.map((a) => ({ node: <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-ink/70">{a}</span>, title: a }))}
                speed={40} gap={48} logoHeight={28} pauseOnHover fadeOut fadeOutColor="#e2edf6" ariaLabel="Lagos areas we deliver to" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories, dark band */}
      <section className="on-dark bg-[#0f1412] py-20 text-white md:py-28">
        <div className="container-x">
          <AnimatedContent distance={30} duration={0.7} threshold={0.2} className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">Shop by what you need</h2>
            <p className="mt-4 text-lg text-white/70">From malaria tests to baby care, browse medicines the way you would ask for them at the counter.</p>
          </AnimatedContent>
          <AnimatedContent stagger={0.06} distance={30} duration={0.6} threshold={0.15} className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {cats.map((c) => {
              const f = bySlug.get(c.feature);
              return (
                <SpotlightCard key={c.name} theme="dark" spotlightColor="rgba(127, 224, 180, 0.35)" className="!rounded-2xl !p-0">
                  <Link href={categoryHref(c.name)} className="flex h-full flex-col gap-4 p-5">
                    <span className="grid h-24 place-items-center">
                      {f && <Packshot className="h-full w-auto" style={f.packStyle} color={f.packColor} brand={f.brand} strength={f.strength} slug={f.slug} />}
                    </span>
                    <span><span className="block font-bold">{c.name}</span><span className="mt-1 block text-sm text-white/60">{c.blurb}</span></span>
                  </Link>
                </SpotlightCard>
              );
            })}
          </AnimatedContent>
          <div className="mt-10 text-center"><Link href="/shop" className="btn border border-white/40 px-6 text-white hover:bg-white hover:text-ink">See all {CATEGORIES.length} categories</Link></div>
        </div>
      </section>

      {/* Collage, after the Shopify "Express your brand" section */}
      <section className="overflow-hidden py-20 md:py-28">
        <Parallax className="container-x grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_1fr_1.3fr_1fr_1fr]">
          <div className="text-center lg:col-start-3 lg:row-start-1 lg:pt-24">
            <h2 className="section-title">Bestsellers this week</h2>
            <p className="mx-auto mt-4 max-w-[34ch] text-lg text-ink-soft">The everyday essentials Surulere families order most, ready to add to your basket.</p>
            <Link href="/shop?sort=popular" className="btn btn-primary mt-7 px-7">Shop bestsellers</Link>
          </div>
          {cols.map((col, i) => (
            <div key={i} data-speed={[60, -40, 50, -70][i]}
              className={`hidden gap-6 lg:grid lg:row-start-1 ${["lg:col-start-1 lg:pt-10", "lg:col-start-2 lg:pt-40", "lg:col-start-4 lg:pt-32", "lg:col-start-5"][i]}`}>
              {col.map((p) => <ProductCard key={p.id} p={p} stock={stock.get(p.id) ?? 0} />)}
            </div>
          ))}
          <div className="no-scrollbar -mx-4 flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:hidden">
            {collage.map((p) => <div key={p.id} className="w-[44vw] max-w-[220px] shrink-0 snap-start"><ProductCard p={p} stock={stock.get(p.id) ?? 0} /></div>)}
          </div>
        </Parallax>
      </section>

      {/* Prescriptions, colour band */}
      <section className="on-dark overflow-hidden bg-green-deep py-20 text-white md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <AnimatedContent distance={50} duration={0.8} threshold={0.2} className="relative mx-auto w-full max-w-[320px]">
            <div aria-hidden className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,#2fa577_0%,transparent_65%)]" />
            <div className="relative rounded-[42px] border-[10px] border-[#0f1412] bg-white p-5 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)]">
              <p className="text-center text-xs font-bold text-ink-soft">Checkout</p>
              <p className="mt-4 font-bold">Your prescription</p>
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-mist p-3 text-sm"><Icon name="upload" size={18} className="text-green" />prescription-photo.jpg</div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div className="rounded-lg bg-paper px-3 py-2"><dt className="text-xs text-ink-soft">Prescriber</dt><dd className="font-semibold">Dr. K. Bello</dd></div>
                <div className="rounded-lg bg-paper px-3 py-2"><dt className="text-xs text-ink-soft">Date written</dt><dd className="font-semibold">Last week</dd></div>
              </dl>
              <div className="mt-4 rounded-xl bg-green-wash p-3 text-sm"><b className="flex items-center gap-1.5 text-green-deep"><Icon name="check" size={16} strokeWidth={2.5} />Approved by pharmacist</b><span className="text-ink-soft">Packing your order now</span></div>
              <div className="mt-4 rounded-full bg-[#0f1412] py-3 text-center text-sm font-bold text-white">Track order</div>
            </div>
          </AnimatedContent>
          <div>
            <p className="eyebrow text-[#7fe0b4]">Prescriptions</p>
            <h2 className="section-title mt-3">Upload it at checkout. We do the rest.</h2>
            <AnimatedContent stagger={0.12} distance={24} duration={0.6} threshold={0.2} className="mt-10 grid gap-7">
              {[
                ["Photo or PDF is enough", "Snap the paper prescription with your phone. It must show the prescriber, the medicine and the date."],
                ["A pharmacist checks it", "They confirm it is genuine and safe with your allergies and other medicines, and may call you or your prescriber."],
                ["Refunded if not approved", "You pay at checkout. If the pharmacist cannot dispense it, the full amount goes back to you."],
              ].map(([t, d]) => (
                <div key={t} className="border-l-2 border-white/25 pl-5">
                  <h3 className="text-lg font-bold">{t}</h3>
                  <p className="mt-1 max-w-[52ch] text-white/75">{d}</p>
                </div>
              ))}
            </AnimatedContent>
            <Link href="/prescriptions" className="btn mt-10 bg-white px-7 text-ink hover:bg-mint">How prescriptions work</Link>
          </div>
        </div>
      </section>

      {/* Features, text only */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <h2 className="section-title text-center">How we look after your order</h2>
          <AnimatedContent stagger={0.05} distance={20} duration={0.5} threshold={0.15} className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(([t, d]) => (
              <div key={t}><h3 className="text-lg font-bold">{t}</h3><p className="mt-2 text-ink-soft">{d}</p></div>
            ))}
          </AnimatedContent>
        </div>
      </section>

      {/* Visit, gradient call to action */}
      <section className="bg-[linear-gradient(110deg,#b9f0d4_0%,#a7dcf0_50%,#c9c6ff_100%)] py-20 md:py-24">
        <AnimatedContent distance={30} duration={0.7} threshold={0.3} className="container-x max-w-3xl text-center">
          <h2 className="section-title">Visit us on Gbaja, Randle</h2>
          <p className="mt-4 text-lg text-ink/75">{fullAddress}. {BUSINESS.landmark}. Walk in to speak with a pharmacist.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary px-7"><Icon name="pin" size={18} />Get directions</a>
            <Link href="/shop" className="btn btn-ghost px-7">Shop online</Link>
          </div>
        </AnimatedContent>
      </section>
    </div>
  );
}
