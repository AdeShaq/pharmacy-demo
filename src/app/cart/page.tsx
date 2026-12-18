"use client";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { Packshot } from "@/components/Packshot";
import { Icon } from "@/components/Icon";
import { ScheduleTag } from "@/components/ScheduleTag";
import { money } from "@/lib/format";
import { DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS } from "@/lib/rules";

export default function CartPage() {
  const { lines, ready, setQty, remove } = useCart();
  if (!ready) return <div className="mx-auto max-w-4xl px-4 py-14" />;
  if (!lines.length)
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <h1 className="text-3xl font-extrabold">Your basket is empty</h1>
        <p className="mt-3"><Link href="/shop" className="btn btn-primary"><Icon name="search" size={18} />Browse medicines</Link></p>
      </div>
    );
  const subtotal = lines.reduce((s, l) => s + l.priceCents * l.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM_CENTS ? 0 : DELIVERY_CENTS;
  const needsRx = lines.some((l) => l.schedule === "PRESCRIPTION");
  const needsP = lines.some((l) => l.schedule === "PHARMACY");

  return (
    <div className="container-x grid max-w-6xl gap-8 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <section className="min-w-0">
        <h1 className="text-3xl font-extrabold">Basket</h1>
        <ul className="mt-6 divide-y divide-mist border-y border-mist">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-4 py-5">
              <Link href={`/product/${l.slug}`} tabIndex={-1} aria-hidden className="grid h-24 w-20 shrink-0 place-items-center rounded-xl bg-tile p-2 sm:h-28 sm:w-24"><Packshot className="h-full w-auto" style={l.packStyle ?? "box"} color={l.packColor} brand={l.brand} strength={l.strength} slug={l.slug} /></Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/product/${l.slug}`} className="min-w-0 font-bold hover:underline">{l.name}</Link>
                  <p className="shrink-0 font-bold">{money(l.priceCents * l.qty)}</p>
                </div>
                <ScheduleTag schedule={l.schedule} />
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                  <label className="flex items-center gap-2 text-sm">Quantity
                    <select className="input w-20 py-1" value={l.qty} onChange={(e) => setQty(l.id, Number(e.target.value))}>
                      {Array.from({ length: l.maxPerOrder }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </label>
                  <button onClick={() => remove(l.id)} className="text-sm underline">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <aside className="panel h-fit p-5 sm:p-6 lg:sticky lg:top-28">
        <dl className="grid grid-cols-[1fr_auto] gap-y-2">
          <dt>Subtotal</dt><dd>{money(subtotal)}</dd>
          <dt>Delivery</dt><dd>{delivery ? money(delivery) : "Free"}</dd>
          <dt className="border-t border-mist pt-2 font-bold">Total</dt><dd className="border-t border-mist pt-2 font-bold">{money(subtotal + delivery)}</dd>
        </dl>
        {delivery > 0 ? (
          <div className="mt-4">
            <p className="text-sm">Add <b>{money(FREE_DELIVERY_FROM_CENTS - subtotal)}</b> more for free delivery.</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-label="Progress to free delivery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((subtotal / FREE_DELIVERY_FROM_CENTS) * 100)}>
              <div className="h-full rounded-full bg-green" style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_FROM_CENTS) * 100)}%` }} />
            </div>
          </div>
        ) : <p className="mt-3 flex items-center gap-2 text-sm font-bold text-green"><Icon name="check" size={16} />You get free delivery.</p>}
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
