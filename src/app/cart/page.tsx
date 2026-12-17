"use client";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { Pack } from "@/components/Pack";
import { ScheduleTag } from "@/components/ScheduleTag";
import { money } from "@/lib/format";
import { DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS } from "@/lib/rules";

export default function CartPage() {
  const { lines, ready, setQty, remove } = useCart();
  if (!ready) return <div className="mx-auto max-w-4xl px-4 py-14" />;
  if (!lines.length)
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <h1 className="text-4xl font-extrabold">Your basket is empty</h1>
        <p className="mt-3"><Link href="/shop" className="btn btn-primary">Browse medicines</Link></p>
      </div>
    );
  const subtotal = lines.reduce((s, l) => s + l.priceCents * l.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM_CENTS ? 0 : DELIVERY_CENTS;
  const needsRx = lines.some((l) => l.schedule === "PRESCRIPTION");
  const needsP = lines.some((l) => l.schedule === "PHARMACY");

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_320px]">
      <section>
        <h1 className="text-4xl font-extrabold">Basket</h1>
        <ul className="mt-6 divide-y divide-mist border-y border-mist">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-4 py-5">
              <div className="w-24 shrink-0 scale-75"><Pack brand={l.brand} strength={l.strength} form={l.form} color={l.packColor} schedule={l.schedule} /></div>
              <div className="flex flex-1 flex-col gap-2">
                <Link href={`/product/${l.slug}`} className="font-bold hover:underline">{l.name}</Link>
                <ScheduleTag schedule={l.schedule} />
                <div className="mt-auto flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-sm">Quantity
                    <select className="input w-20 py-1" value={l.qty} onChange={(e) => setQty(l.id, Number(e.target.value))}>
                      {Array.from({ length: l.maxPerOrder }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </label>
                  <button onClick={() => remove(l.id)} className="text-sm underline">Remove</button>
                </div>
              </div>
              <p className="font-bold">{money(l.priceCents * l.qty)}</p>
            </li>
          ))}
        </ul>
      </section>
      <aside className="panel h-fit p-6">
        <dl className="grid grid-cols-[1fr_auto] gap-y-2">
          <dt>Subtotal</dt><dd>{money(subtotal)}</dd>
          <dt>Delivery</dt><dd>{delivery ? money(delivery) : "Free"}</dd>
          <dt className="border-t border-mist pt-2 font-bold">Total</dt><dd className="border-t border-mist pt-2 font-bold">{money(subtotal + delivery)}</dd>
        </dl>
        {delivery > 0 && <p className="mt-2 text-sm text-ink-soft">Free delivery from {money(FREE_DELIVERY_FROM_CENTS)}.</p>}
        {(needsRx || needsP) && (
          <p className="mt-4 rounded-lg bg-amber-wash p-3 text-sm">
            {needsRx ? "You will upload your prescription at checkout. " : ""}{needsP ? "You will answer a few health questions. " : ""}A pharmacist reviews your order after you pay. If they cannot approve it, you get a full refund.
          </p>
        )}
        <Link href="/checkout" className="btn btn-primary mt-5 w-full">Go to checkout</Link>
      </aside>
    </div>
  );
}
