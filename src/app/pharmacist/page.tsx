import Link from "next/link";
import { db } from "@/lib/db";
import { expireUnpaidOrders } from "@/lib/orders";
import { requireRole } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { StaffNav } from "@/components/staff/StaffNav";
import { StatusPill } from "@/components/StatusPill";

export default async function Queue() {
  const s = await requireRole("PHARMACIST", "ADMIN");
  await expireUnpaidOrders();
  const [waiting, recent] = await Promise.all([
    db.order.findMany({ where: { status: "AWAITING_REVIEW" }, orderBy: { createdAt: "asc" }, include: { items: true, prescriptions: true } }),
    db.order.findMany({ where: { reviewedAt: { not: null } }, orderBy: { reviewedAt: "desc" }, take: 10, include: { reviewedBy: { select: { name: true } } } }),
  ]);
  const ageMin = (d: Date) => Math.round((Date.now() - d.getTime()) / 60000);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StaffNav active="/pharmacist" admin={s.role === "ADMIN"} />
      <h1 className="mt-8 text-4xl font-extrabold">Review queue</h1>
      <p className="mt-1 text-ink-soft">{waiting.length ? `${waiting.length} order${waiting.length > 1 ? "s" : ""} waiting, oldest first.` : "Nothing waiting. New orders that need a check appear here."}</p>
      {waiting.length > 0 && (
        <table className="mt-6 w-full border-collapse text-left">
          <thead className="border-b-2 border-ink text-sm"><tr><th className="py-2">Order</th><th>Waiting</th><th>Needs</th><th>Items</th><th /></tr></thead>
          <tbody>
            {waiting.map((o) => (
              <tr key={o.id} className="border-b border-mist">
                <td className="py-3 font-bold">{o.number}</td>
                <td className={ageMin(o.createdAt) > 120 ? "font-bold text-red" : ""}>{ageMin(o.createdAt)} min</td>
                <td>{o.prescriptions.length ? "Prescription" : "Health questions"}</td>
                <td className="max-w-xs text-sm">{o.items.map((i) => i.name).join(", ")}</td>
                <td className="text-right"><Link href={`/pharmacist/orders/${o.id}`} className="btn btn-primary px-4 py-2 text-sm">Review</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2 className="mt-14 text-2xl font-bold">Recently reviewed</h2>
      <ul className="mt-3 divide-y divide-mist">
        {recent.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-4 py-3">
            <Link href={`/pharmacist/orders/${o.id}`} className="w-28 font-bold hover:underline">{o.number}</Link>
            <StatusPill status={o.status} />
            <span className="text-sm text-ink-soft">{o.reviewedBy?.name}, {dateTime(o.reviewedAt!)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
