import "server-only";
import type { Prisma } from "@prisma/client";
import { sellableCutoff } from "./catalog";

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
