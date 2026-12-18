"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { adjustBatch, findRecall } from "@/app/actions/orders";
import { toast } from "sonner";

export function BatchQty({ batchId, quantity }: { batchId: string; quantity: number }) {
  const [v, setV] = useState(String(quantity));
  const [pending, start] = useTransition();
  const dirty = Number(v) !== quantity;
  return (
    <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => { await adjustBatch(batchId, Number(v)); toast.success("Stock updated", { description: `Quantity set to ${v}.` }); }); }}>
      <label className="sr-only" htmlFor={`q-${batchId}`}>Quantity</label>
      <input id={`q-${batchId}`} className="input w-20 py-1" type="number" min={0} value={v} onChange={(e) => setV(e.target.value)} />
      {dirty && <button className="text-sm font-bold text-green underline" disabled={pending}>Save</button>}
    </form>
  );
}

export function RecallLookup() {
  const [lot, setLot] = useState("");
  const [rows, setRows] = useState<Awaited<ReturnType<typeof findRecall>> | null>(null);
  const [pending, start] = useTransition();
  return (
    <form className="panel grid gap-3 p-5" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await findRecall(lot.trim()); setRows(r); toast(r.length ? `${r.length} order${r.length > 1 ? "s" : ""} received lot ${lot.trim()}` : `No orders received lot ${lot.trim()}`); }); }}>
      <h2 className="text-xl font-bold">Recall lookup</h2>
      <p className="text-sm text-ink-soft">Find every order that received a lot.</p>
      <label className="field"><span>Lot number</span><input className="input" value={lot} onChange={(e) => setLot(e.target.value)} placeholder="LP-2402" required /></label>
      <button className="btn btn-ghost w-fit" disabled={pending}>Find orders</button>
      {rows && (rows.length ? (
        <ul className="grid gap-1 text-sm">{rows.map((r) => <li key={r.orderId + r.product}><Link className="link" href={`/pharmacist/orders/${r.orderId}`}>{r.order}</Link>: {r.qty} × {r.product}</li>)}</ul>
      ) : <p className="text-sm">No orders received this lot.</p>)}
    </form>
  );
}
