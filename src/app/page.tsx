import Link from "next/link";
import { db } from "@/lib/db";
import { stockByProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export default async function Home() {
  const [products, stock, cats] = await Promise.all([
    db.product.findMany({ where: { active: true, slug: { in: ["paracetamol-500", "loratadine-10", "omeprazole-20", "metformin-500"] } } }),
    stockByProduct(),
    db.product.groupBy({ by: ["category"], where: { active: true }, _count: true, orderBy: { category: "asc" } }),
  ]);
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 md:grid-cols-[1.1fr_1fr] md:pt-20">
        <div>
          <h1 className="text-5xl font-extrabold md:text-6xl">Your prescription, checked by a pharmacist and sent to your door.</h1>
          <p className="mt-5 max-w-[46ch] text-lg text-ink-soft">
            Upload your prescription when you order. A registered pharmacist checks it against your allergies and other medicines before anything is packed. Your card is only charged once they approve.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop?schedule=PRESCRIPTION" className="btn btn-primary">Order a prescription</Link>
            <Link href="/shop" className="btn btn-ghost">Shop everyday health</Link>
          </div>
        </div>
        <DispensingLabel />
      </section>

      <section className="border-y border-mist bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-3xl font-extrabold">Shop by need</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {cats.map((c) => (
              <li key={c.category}>
                <Link href={`/shop?category=${encodeURIComponent(c.category)}`} className="inline-block rounded-full border-[1.5px] border-ink px-4 py-2 font-bold hover:bg-green-wash">
                  {c.category} <span className="font-normal text-ink-soft">{c._count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold">Often ordered</h2>
          <Link href="/shop" className="link">See all products</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} p={p} stock={stock.get(p.id) ?? 0} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="text-3xl font-extrabold">How a prescription order works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-4">
          {[
            ["Add your medicine", "Prescription items are marked Rx. Add them to your basket like anything else."],
            ["Upload the prescription", "A clear photo or PDF of the paper prescription, at checkout."],
            ["A pharmacist checks it", "They confirm the prescription is valid and safe with your allergies and other medicines."],
            ["We charge and dispatch", "Only after approval. If it is not approved, the hold on your card is released."],
          ].map(([t, d], i) => (
            <li key={t} className="border-l-2 border-green pl-4">
              <span className="font-display text-4xl font-extrabold text-green">{i + 1}</span>
              <h3 className="mt-2 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-ink-soft">{d}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function DispensingLabel() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div className="rx-label p-6 font-sans">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-2xl font-extrabold leading-tight">Amoxicillin 500 mg capsules</p>
            <p className="text-ink-soft">21 capsules</p>
          </div>
          <span className="rounded-sm border-2 border-ink px-2 py-1 font-display text-lg font-extrabold">Rx</span>
        </div>
        <hr className="my-4" />
        <p className="text-xl font-bold leading-snug">Take ONE capsule THREE times a day for 7 days.</p>
        <p className="mt-2 text-ink-soft">Space the doses evenly. Finish the course.</p>
        <hr className="my-4" />
        <dl className="grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-ink-soft">Patient</dt><dd>J. Adeyemi</dd>
          <dt className="text-ink-soft">Prescriber</dt><dd>Dr. K. Bello</dd>
          <dt className="text-ink-soft">Dispensed</dt><dd>Today</dd>
        </dl>
      </div>
      <div className="stamp-in absolute -bottom-6 -right-2 rotate-[-8deg] rounded-md border-[3px] border-green bg-white/90 px-3 py-2 text-center font-display font-extrabold leading-tight text-green md:-right-8">
        Checked by<br />pharmacist
      </div>
      <figcaption className="sr-only">Example of a pharmacy dispensing label, stamped as checked by a pharmacist.</figcaption>
    </figure>
  );
}
