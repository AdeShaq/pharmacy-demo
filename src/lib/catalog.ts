import { db } from "./db";

/** Only stock that will not expire within 30 days can be sold. */
export const SELLABLE_AFTER_DAYS = 30;
export const sellableCutoff = () => new Date(Date.now() + SELLABLE_AFTER_DAYS * 864e5);

export async function stockByProduct() {
  const rows = await db.batch.groupBy({ by: ["productId"], where: { expiresAt: { gt: sellableCutoff() } }, _sum: { quantity: true } });
  return new Map(rows.map((r) => [r.productId, r._sum.quantity ?? 0]));
}

export const cartProduct = (p: { id: string; slug: string; name: string; priceCents: number; schedule: string; maxPerOrder: number; packColor: string; packStyle: string; brand: string; strength: string; form: string; coldChain: boolean }) => ({
  id: p.id, slug: p.slug, name: p.name, priceCents: p.priceCents, schedule: p.schedule, maxPerOrder: p.maxPerOrder,
  packColor: p.packColor, packStyle: p.packStyle, brand: p.brand, strength: p.strength, form: p.form, coldChain: p.coldChain,
});
