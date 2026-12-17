"use client";
import { useState, useTransition } from "react";
import { advanceOrder, reviewOrder } from "@/app/actions/orders";

export function ReviewForm({ orderId, hasFlags }: { orderId: string; hasFlags: boolean }) {
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const decide = (d: "approve" | "reject") => start(async () => { const r = await reviewOrder(orderId, d, note); if (r?.error) setError(r.error); });

  return (
    <div className="rounded-xl border-2 border-ink bg-white p-5">
      <h2 className="text-xl font-bold">Your decision</h2>
      <label className="field mt-3"><span>Note to the patient</span>
        <textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Required when you reject. Optional advice when you approve." />
      </label>
      {hasFlags && (
        <label className="mt-3 flex items-start gap-2">
          <input type="checkbox" className="mt-1.5 size-4 accent-green" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <span>I have checked the warnings above and it is safe to supply.</span>
        </label>
      )}
      {error && <p role="alert" className="mt-3 text-red">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-primary" disabled={pending || (hasFlags && !checked)} onClick={() => decide("approve")}>Approve and charge card</button>
        <button className="btn btn-danger" disabled={pending} onClick={() => decide("reject")}>Reject and release hold</button>
      </div>
    </div>
  );
}

export function AdvanceButton({ orderId, status }: { orderId: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <button className="btn btn-primary" disabled={pending} onClick={() => start(() => advanceOrder(orderId))}>
      {status === "APPROVED" ? "Mark as dispatched" : "Mark as delivered"}
    </button>
  );
}
