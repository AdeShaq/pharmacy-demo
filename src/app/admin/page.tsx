import Link from "next/link";
import { db } from "@/lib/db";
import { expireUnpaidOrders } from "@/lib/orders";
import { requireRole } from "@/lib/auth";
import { dateTime, money } from "@/lib/format";
import { STATUS } from "@/lib/rules";
import { StaffNav } from "@/components/staff/StaffNav";
import { StatusPill } from "@/components/StatusPill";
import { AdvanceButton } from "../pharmacist/orders/[id]/ReviewForm";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireRole("ADMIN");
  await expireUnpaidOrders();
  const { status } = await searchParams;
  const [orders, counts, revenue] = await Promise.all([
    db.order.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { name: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.aggregate({ where: { paymentStatus: { in: ["PAID"] } }, _sum: { totalCents: true } }),
  ]);
  const count = (k: string) => counts.find((c) => c.status === k)?._count ?? 0;
  const tiles: [string, string | number][] = [
    ["Waiting for pharmacist", count("AWAITING_REVIEW")],
    ["To dispatch", count("APPROVED")],
    ["On their way", count("DISPATCHED")],
    ["Charged to date", money(revenue._sum.totalCents ?? 0)],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StaffNav active="/admin" admin />
      <h1 className="mt-8 text-3xl font-extrabold">Orders</h1>
      <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([k, v]) => <div key={k} className="panel p-4"><dt className="text-sm text-ink-soft">{k}</dt><dd className="font-display text-3xl font-bold">{v}</dd></div>)}
      </dl>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/admin" className={`rounded-full px-3 py-1 text-sm font-bold ${!status ? "bg-ink text-white" : "border border-mist bg-white"}`}>All</Link>
        {Object.entries(STATUS).map(([k, v]) => <Link key={k} href={`/admin?status=${k}`} className={`rounded-full px-3 py-1 text-sm font-bold ${status === k ? "bg-ink text-white" : "border border-mist bg-white"}`}>{v.label} ({count(k)})</Link>)}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead className="border-b-2 border-ink text-sm"><tr><th className="py-2">Order</th><th>Placed</th><th>Customer</th><th>Total</th><th>Status</th><th /></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-mist">
                <td className="py-3"><Link href={`/pharmacist/orders/${o.id}`} className="font-bold hover:underline">{o.number}</Link></td>
                <td className="text-sm">{dateTime(o.createdAt)}</td>
                <td>{o.user.name}</td>
                <td>{money(o.totalCents)}</td>
                <td><StatusPill status={o.status} /></td>
                <td className="text-right">{(o.status === "APPROVED" || o.status === "DISPATCHED") && <AdvanceButton orderId={o.id} status={o.status} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length && <p className="py-6 text-ink-soft">No orders with this status.</p>}
      </div>
    </div>
  );
}
