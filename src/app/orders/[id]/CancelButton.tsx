"use client";
import { useState, useTransition } from "react";
import { cancelOrder, retryPayment } from "@/app/actions/orders";
import { toast } from "sonner";

export function CancelButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div>
      <button className="btn btn-ghost" disabled={pending}
        onClick={() => {
          if (!confirm("Cancel this order? If you have paid, we refund you in full.")) return;
          start(async () => { const r = await cancelOrder(orderId); if (r.error) { setError(r.error); toast.error("Order not cancelled", { description: r.error }); } else toast.success("Order cancelled", { description: "Any payment will be refunded in full." }); });
        }}>
        {pending ? "Cancelling…" : "Cancel order"}
      </button>
      {error && <p role="alert" className="mt-2 text-red">{error}</p>}
    </div>
  );
}

export function PayButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div>
      <button className="btn btn-primary" disabled={pending}
        onClick={() => start(async () => {
          const r = await retryPayment(orderId);
          if (r.redirectUrl) window.location.href = r.redirectUrl;
          else if (r.error) { setError(r.error); toast.error("Could not open Paystack", { description: r.error }); }
          else window.location.reload();
        })}>
        {pending ? "Opening Paystack…" : "Pay with Paystack"}
      </button>
      {error && <p role="alert" className="mt-2 text-red">{error}</p>}
    </div>
  );
}
