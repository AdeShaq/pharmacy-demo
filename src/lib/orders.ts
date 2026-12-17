import "server-only";
import type { Prisma } from "@prisma/client";
import { sellableCutoff } from "./catalog";
import { db } from "./db";
import { audit } from "./audit";
import { PaymentError, provider, refundPayment, verifyPayment } from "./payments";

export type Allocation = { batchId: string; lotNumber: string; expiresAt: string; quantity: number };

/** First-expiry-first-out: take stock from the batch that expires soonest. Throws if short. */
export async function allocate(tx: Prisma.TransactionClient, productId: string, name: string, qty: number) {
  const batches = await tx.batch.findMany({
    where: { productId, expiresAt: { gt: sellableCutoff() }, quantity: { gt: 0 } },
    orderBy: { expiresAt: "asc" },
  });
  const out: Allocation[] = [];
  let need = qty;
  for (const b of batches) {
    if (!need) break;
    const take = Math.min(need, b.quantity);
    const res = await tx.batch.updateMany({ where: { id: b.id, quantity: { gte: take } }, data: { quantity: { decrement: take } } });
    if (res.count !== 1) throw new Error(`Stock for ${name} changed while you were ordering. Try again.`);
    out.push({ batchId: b.id, lotNumber: b.lotNumber, expiresAt: b.expiresAt.toISOString(), quantity: take });
    need -= take;
  }
  if (need) throw new Error(`Only ${qty - need} of ${name} left in stock. Lower the quantity and try again.`);
  return out;
}

export async function releaseStock(tx: Prisma.TransactionClient, items: { allocations: string }[]) {
  for (const i of items)
    for (const a of JSON.parse(i.allocations) as Allocation[])
      await tx.batch.update({ where: { id: a.batchId }, data: { quantity: { increment: a.quantity } } });
}

export const orderNumber = () => "LP-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();

/** Unpaid orders keep their stock reserved for this long, then are cancelled. */
export const PAYMENT_WINDOW_MIN = 30;

/**
 * Marks an order paid after checking with Paystack. Safe to call more than once
 * (the customer's redirect and the webhook can both arrive): only the first call changes anything.
 */
export async function confirmPayment(reference: string) {
  const order = await db.order.findFirst({ where: { paymentRef: reference } });
  if (!order) return { ok: false as const, reason: "unknown reference" };
  if (order.paymentStatus === "PAID" || order.status !== "AWAITING_PAYMENT") return { ok: true as const, order };

  const v = await verifyPayment(reference);
  if (v.status !== "success") return { ok: false as const, order, reason: v.status };
  if (v.amount !== order.totalCents || v.currency !== "NGN") {
    await audit(null, "payment.mismatch", "Order", order.id, `paid ${v.amount} ${v.currency}, expected ${order.totalCents} NGN`);
    return { ok: false as const, order, reason: "amount mismatch" };
  }
  const res = await db.order.updateMany({
    where: { id: order.id, status: "AWAITING_PAYMENT" },
    data: { paymentStatus: "PAID", status: order.needsReview ? "AWAITING_REVIEW" : "APPROVED", cardLast4: v.last4 ?? "" },
  });
  if (res.count) await audit(null, "payment.confirmed", "Order", order.id, reference);
  return { ok: true as const, order };
}

/** Releases stock held by orders nobody paid for. Checks Paystack first in case a webhook was missed. */
export async function expireUnpaidOrders() {
  const cutoff = new Date(Date.now() - PAYMENT_WINDOW_MIN * 60_000);
  const stale = await db.order.findMany({ where: { status: "AWAITING_PAYMENT", createdAt: { lt: cutoff } }, include: { items: true } });
  for (const o of stale) {
    if (provider() === "paystack") {
      try {
        if ((await confirmPayment(o.paymentRef)).ok) continue;
      } catch {
        continue; // Paystack unreachable: try again later rather than cancel a possibly paid order
      }
    }
    await db.$transaction(async (tx) => {
      const r = await tx.order.updateMany({ where: { id: o.id, status: "AWAITING_PAYMENT" }, data: { status: "CANCELLED", paymentStatus: "FAILED" } });
      if (r.count) await releaseStock(tx, o.items);
    });
    await audit(null, "order.expire", "Order", o.id, "not paid in time");
  }
}

/** Refunds a paid order. Throws a PaymentError with a readable message if Paystack refuses. */
export async function refundOrder(o: { paymentStatus: string; paymentRef: string }) {
  if (o.paymentStatus !== "PAID") return;
  if (provider() === "paystack") await refundPayment(o.paymentRef);
}

export { PaymentError };
