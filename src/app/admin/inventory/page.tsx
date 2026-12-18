import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { date } from "@/lib/format";
import { SELLABLE_AFTER_DAYS } from "@/lib/catalog";
import { addBatch } from "@/app/actions/orders";
import { StaffNav } from "@/components/staff/StaffNav";
import { RequiredNote } from "@/components/RequiredNote";
import { BatchQty, RecallLookup } from "./client";

export default async function Inventory() {
  await requireRole("ADMIN");
  const products = await db.product.findMany({ orderBy: { name: "asc" }, include: { batches: { orderBy: { expiresAt: "asc" } } } });
  const days = (d: Date) => Math.round((d.getTime() - Date.now()) / 864e5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StaffNav active="/admin/inventory" admin />
      <h1 className="mt-8 text-3xl font-extrabold">Stock and recalls</h1>
      <p className="mt-1 max-w-[70ch] text-ink-soft">Stock is sold from the batch that expires first. Batches within {SELLABLE_AFTER_DAYS} days of expiry are held back from sale.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="border-b-2 border-ink text-sm"><tr><th className="py-2">Product</th><th>Lot</th><th>Expires</th><th>Quantity</th></tr></thead>
            <tbody>
              {products.flatMap((p) => p.batches.map((b, i) => {
                const d = days(b.expiresAt);
                return (
                  <tr key={b.id} className={`border-b border-mist ${d <= SELLABLE_AFTER_DAYS ? "bg-red-wash" : d <= 90 ? "bg-amber-wash" : ""}`}>
                    <td className="py-2 pr-3">{i === 0 ? <b>{p.name}</b> : ""}</td>
                    <td className="font-bold">{b.lotNumber}</td>
                    <td>{date(b.expiresAt)} <span className="text-sm text-ink-soft">{d <= SELLABLE_AFTER_DAYS ? "(held back)" : d <= 90 ? `(${d} days)` : ""}</span></td>
                    <td><BatchQty batchId={b.id} quantity={b.quantity} /></td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
        <div className="grid content-start gap-6">
          <form action={addBatch} className="panel grid gap-3 p-5">
            <h2 className="text-xl font-bold">Receive stock</h2>
            <RequiredNote />
            <label className="field"><span>Product</span><select className="input" name="productId" required>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label className="field"><span>Lot number</span><input className="input" name="lotNumber" required /></label>
            <label className="field"><span>Expiry date</span><input className="input" type="date" name="expiresAt" required /></label>
            <label className="field"><span>Quantity</span><input className="input" type="number" min={1} name="quantity" required /></label>
            <button className="btn btn-primary w-fit">Add batch</button>
          </form>
          <RecallLookup />
        </div>
      </div>
    </div>
  );
}
