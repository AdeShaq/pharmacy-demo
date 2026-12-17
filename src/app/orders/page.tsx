import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { date, money } from "@/lib/format";
import { StatusPill } from "@/components/StatusPill";

export default async function Orders() {
  const s = await requireRole();
  const orders = await db.order.findMany({ where: { userId: s.uid }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">My orders</h1>
      {orders.length === 0 ? (
        <p className="mt-6">No orders yet. <Link href="/shop" className="link">Start shopping</Link></p>
      ) : (
        <ul className="mt-8 divide-y divide-mist border-y border-mist">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 hover:bg-white">
                <span className="w-28 font-bold">{o.number}</span>
                <span className="w-28 text-ink-soft">{date(o.createdAt)}</span>
                <span className="w-20">{o._count.items} item{o._count.items > 1 ? "s" : ""}</span>
                <span className="w-24 font-bold">{money(o.totalCents)}</span>
                <span className="ml-auto"><StatusPill status={o.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
