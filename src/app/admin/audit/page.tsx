import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { StaffNav } from "@/components/staff/StaffNav";

export default async function Audit() {
  await requireRole("ADMIN");
  const rows = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { actor: { select: { name: true, role: true } } } });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StaffNav active="/admin/audit" admin />
      <h1 className="mt-8 text-4xl font-extrabold">Audit log</h1>
      <p className="mt-1 text-ink-soft">Every view of patient data and every order decision. The app has no way to edit or delete entries. Latest 200.</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="border-b-2 border-ink"><tr><th className="py-2">When</th><th>Who</th><th>Action</th><th>Record</th><th>Detail</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-mist">
                <td className="py-2 whitespace-nowrap">{dateTime(r.createdAt)}</td>
                <td>{r.actor ? `${r.actor.name} (${r.actor.role.toLowerCase()})` : "System"}</td>
                <td className="font-bold">{r.action}</td>
                <td>{r.entity} {r.entityId.slice(-6)}</td>
                <td className="text-ink-soft">{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
