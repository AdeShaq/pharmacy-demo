"use client";
import { useTransition } from "react";
import { cancelOrder } from "@/app/actions/orders";

export function CancelButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  return (
    <button className="btn btn-ghost" disabled={pending}
      onClick={() => { if (confirm("Cancel this order? The hold on your card will be released.")) start(() => cancelOrder(orderId)); }}>
      {pending ? "Cancelling…" : "Cancel order"}
    </button>
  );
}
