import type { Product } from "@prisma/client";
import { Packshot } from "../Packshot";
import { Icon } from "../Icon";
import { money } from "@/lib/format";

/** A realistic order summary from the store's own checkout, used as the hero visual. */
export function OrderCard({ items }: { items: Product[] }) {
  const subtotal = items.reduce((s, p) => s + p.priceCents, 0);
  const delivery = 250000;
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div aria-hidden className="absolute -right-10 -top-10 size-[420px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#7fe0b4,#0a6b47_70%)] opacity-90 max-sm:hidden" />
      <div className="float-y relative rounded-[18px] border border-black/5 bg-white p-5 shadow-[0_30px_60px_-25px_rgba(15,20,18,.45)]">
        <div className="flex items-center justify-between border-b border-mist pb-3">
          <span className="flex items-center gap-2 text-sm font-bold">
            <svg width="22" height="22" viewBox="0 0 34 34" aria-hidden><rect width="34" height="34" rx="7" fill="#0a6b47" /><path d="M13.5 7h7v6.5H27v7h-6.5V27h-7v-6.5H7v-7h6.5z" fill="#fff" /></svg>
            Drug Consult
          </span>
          <span className="text-xs text-ink-soft">Order DC-20418</span>
        </div>
        <ul className="divide-y divide-mist">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-tile p-1"><Packshot className="h-full w-auto" style={p.packStyle} color={p.packColor} brand={p.brand} strength={p.strength} slug={p.slug} /></span>
              <span className="min-w-0 flex-1 text-sm"><span className="block truncate font-semibold">{p.name}</span><span className="text-ink-soft">{p.packSize}</span></span>
              <span className="text-sm font-bold">{money(p.priceCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t border-mist pt-3 text-sm">
          <dt className="text-ink-soft">Delivery to Surulere</dt><dd>{money(delivery)}</dd>
          <dt className="font-bold">Total</dt><dd className="font-bold">{money(subtotal + delivery)}</dd>
        </dl>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-wash px-3 py-2.5 text-sm font-semibold text-green-deep">
          <Icon name="truck" size={18} />Out for delivery, arriving today
        </div>
      </div>
      <div className="float-y-slow absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-black/5 bg-white px-4 py-3 shadow-[0_20px_40px_-20px_rgba(15,20,18,.5)] sm:-left-12">
        <span className="grid size-9 place-items-center rounded-full bg-green text-white"><Icon name="check" size={18} strokeWidth={2.5} /></span>
        <span className="text-sm leading-tight"><b className="block">Pharmacist approved</b><span className="text-ink-soft">Prescription checked</span></span>
      </div>
    </div>
  );
}
