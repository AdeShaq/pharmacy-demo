"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession, requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import type { Prisma } from "@prisma/client";
import { allocate, confirmPayment, expireUnpaidOrders, orderNumber, refundOrder, releaseStock, type Allocation } from "@/lib/orders";
import { initializePayment, provider } from "@/lib/payments";
import { deleteUpload, MAX_BYTES, saveUpload, sniff } from "@/lib/uploads";
import { COLD_CHAIN_STATES, DELIVERY_CENTS, DELIVERY_STATES, FREE_DELIVERY_FROM_CENTS, NG_PHONE } from "@/lib/rules";

export type PlaceResult = { error?: string; orderId?: string; redirectUrl?: string };

const Base = z.object({
  items: z.string().transform((s, ctx) => {
    try {
      return z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(20) })).min(1).parse(JSON.parse(s));
    } catch {
      ctx.addIssue({ code: "custom", message: "Your basket is empty." });
      return z.NEVER;
    }
  }),
  shipName: z.string().trim().min(2, "Enter the name for delivery."),
  shipLine1: z.string().trim().min(4, "Enter the street address."),
  shipCity: z.string().trim().min(2, "Enter the town or area."),
  shipRegion: z.enum(DELIVERY_STATES as [string, ...string[]], { message: "Choose a state we deliver to." }),
  shipPhone: z.string().transform((s) => s.replace(/[\s-]/g, "")).pipe(z.string().regex(NG_PHONE, "Enter a Nigerian mobile number, for example 0803 123 4567.")),
});

/** Only used by the demo provider. With Paystack, card details never touch this server. */
const DemoCard = z.object({
  card: z.string().transform((s) => s.replace(/\s+/g, "")),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Enter the card expiry as MM/YY."),
  cardCvc: z.string().regex(/^\d{3,4}$/, "Enter the 3 or 4 digit security code."),
});

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export async function placeOrder(form: FormData): Promise<PlaceResult> {
  const s = await getSession();
  if (!s) return { error: "Your session ended. Sign in again to place the order." };
  await expireUnpaidOrders(); // frees stock held by abandoned payments

  const parsed = Base.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const pay = provider();
  let last4 = "";
  if (pay === "demo") {
    const card = DemoCard.safeParse(Object.fromEntries(form));
    if (!card.success) return { error: card.error.issues[0].message };
    if (card.data.card !== "4242424242424242") return { error: "Card declined. In this demo use the test card 4242 4242 4242 4242." };
    last4 = card.data.card.slice(-4);
  }

  const products = await db.product.findMany({ where: { id: { in: d.items.map((i) => i.id) }, active: true } });
  const lines = d.items.map((i) => ({ ...i, p: products.find((p) => p.id === i.id) }));
  const missing = lines.find((l) => !l.p);
  if (missing) return { error: "An item in your basket is no longer sold. Remove it and try again." };
  for (const l of lines) if (l.qty > l.p!.maxPerOrder) return { error: `You can order at most ${l.p!.maxPerOrder} of ${l.p!.name}.` };

  const chilled = lines.find((l) => l.p!.coldChain);
  if (chilled && !COLD_CHAIN_STATES.includes(d.shipRegion))
    return { error: `${chilled.p!.name} must stay chilled, so we can only deliver it in ${COLD_CHAIN_STATES.join(" and ")}. Remove it or change the delivery state.` };

  const needsRx = lines.some((l) => l.p!.schedule === "PRESCRIPTION");
  const needsP = lines.some((l) => l.p!.schedule === "PHARMACY");

  let questionnaire: string | null = null;
  if (needsP || needsRx) {
    const q = {
      forWhom: String(form.get("q_forWhom") || ""),
      otherMeds: String(form.get("q_otherMeds") || "").trim().slice(0, 500),
      pregnant: String(form.get("q_pregnant") || ""),
      conditions: String(form.get("q_conditions") || "").trim().slice(0, 500),
      allergies: String(form.get("q_allergies") || "").trim().slice(0, 200),
    };
    if (!q.forWhom || !q.pregnant) return { error: "Answer the health questions so the pharmacist can check your order." };
    questionnaire = JSON.stringify(q);
  }

  let upload: { stored: string; original: string; mime: string; size: number; prescriber: string; issuedOn: string } | null = null;
  if (needsRx) {
    const file = form.get("prescription");
    if (!(file instanceof File) || file.size === 0) return { error: "Upload a photo or PDF of your prescription." };
    if (file.size > MAX_BYTES) return { error: "The prescription file is over 5 MB. Upload a smaller photo or PDF." };
    const prescriber = String(form.get("prescriberName") || "").trim();
    const issuedOn = String(form.get("issuedOn") || "");
    if (prescriber.length < 3) return { error: "Enter the name of the prescriber on your prescription." };
    const issued = new Date(issuedOn);
    const ageDays = (Date.now() - issued.getTime()) / 864e5;
    if (isNaN(ageDays) || ageDays < -1) return { error: "Enter the date the prescription was written." };
    if (ageDays > 183) return { error: "Prescriptions older than 6 months cannot be dispensed. Ask your prescriber for a new one." };
    const buf = Buffer.from(await file.arrayBuffer());
    const kind = sniff(buf);
    if (!kind) return { error: "The prescription must be a PDF, JPG or PNG file." };
    upload = { stored: await saveUpload(buf, kind.ext), original: file.name.slice(0, 120), mime: kind.mime, size: file.size, prescriber, issuedOn };
  }

  const subtotal = lines.reduce((sum, l) => sum + l.p!.priceCents * l.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM_CENTS ? 0 : DELIVERY_CENTS;
  const needsReview = needsRx || needsP;
  const number = orderNumber();

  let order;
  try {
    order = await db.$transaction(async (tx) => {
      const items = [];
      for (const l of lines) {
        const allocations = await allocate(tx, l.p!.id, l.p!.name, l.qty);
        items.push({ productId: l.p!.id, name: l.p!.name, schedule: l.p!.schedule, priceCents: l.p!.priceCents, quantity: l.qty, allocations: JSON.stringify(allocations) });
      }
      const o = await tx.order.create({
        data: {
          number, userId: s.uid, needsReview, questionnaire,
          // Demo payments succeed at once. Paystack orders wait until Paystack confirms the payment.
          status: pay === "demo" ? (needsReview ? "AWAITING_REVIEW" : "APPROVED") : "AWAITING_PAYMENT",
          paymentStatus: pay === "demo" ? "PAID" : "PENDING",
          paymentRef: pay === "demo" ? "demo_" + Math.random().toString(36).slice(2, 12) : `${number}-1`,
          cardLast4: last4,
          subtotalCents: subtotal, deliveryCents: delivery, totalCents: subtotal + delivery,
          shipName: d.shipName, shipLine1: d.shipLine1, shipCity: d.shipCity, shipRegion: d.shipRegion, shipPhone: d.shipPhone,
          items: { create: items },
        },
      });
      if (upload)
        await tx.prescription.create({
          data: { orderId: o.id, userId: s.uid, storedName: upload.stored, originalName: upload.original, mimeType: upload.mime, sizeBytes: upload.size, prescriberName: upload.prescriber, issuedOn: upload.issuedOn },
        });
      return o;
    });
  } catch (e) {
    if (upload) await deleteUpload(upload.stored);
    return { error: message(e, "The order could not be placed. Try again.") };
  }
  await audit(s.uid, "order.create", "Order", order.id, `${order.number}; review=${needsReview}; provider=${pay}`);
  if (upload) await audit(s.uid, "prescription.upload", "Order", order.id);
  if (pay === "demo") return { orderId: order.id };

  try {
    const user = await db.user.findUniqueOrThrow({ where: { id: s.uid }, select: { email: true } });
    const redirectUrl = await initializePayment({ email: user.email, amountKobo: order.totalCents, reference: order.paymentRef, orderId: order.id });
    return { orderId: order.id, redirectUrl };
  } catch (e) {
    await closeOrder(order.id, "AWAITING_PAYMENT", { status: "CANCELLED", paymentStatus: "FAILED" });
    return { error: `${message(e, "Paystack is not available.")} Nothing was charged. Your basket is unchanged, so you can try again.` };
  }
}

/** Starts a new Paystack attempt for an order that is still waiting for payment. */
export async function retryPayment(orderId: string): Promise<PlaceResult> {
  const s = await requireRole();
  await expireUnpaidOrders();
  const o = await db.order.findUnique({ where: { id: orderId }, include: { user: { select: { email: true } } } });
  if (!o || o.userId !== s.uid) return { error: "Order not found." };
  if (o.status !== "AWAITING_PAYMENT" || provider() !== "paystack") return { error: "This order no longer needs paying." };
  try {
    if ((await confirmPayment(o.paymentRef)).ok) return { orderId }; // the last attempt went through after all
    const attempt = Number(o.paymentRef.split("-").pop()) + 1 || 2;
    const reference = `${o.number}-${attempt}`;
    await db.order.update({ where: { id: o.id }, data: { paymentRef: reference } });
    return { orderId, redirectUrl: await initializePayment({ email: o.user.email, amountKobo: o.totalCents, reference, orderId: o.id }) };
  } catch (e) {
    return { error: message(e, "Paystack is not available. Try again in a minute.") };
  }
}

/** Moves an order out of `from`, releasing its stock. Does nothing if another request got there first. */
async function closeOrder(orderId: string, from: string, data: Prisma.OrderUpdateManyMutationInput) {
  return db.$transaction(async (tx) => {
    const r = await tx.order.updateMany({ where: { id: orderId, status: from }, data });
    if (!r.count) return false;
    const items = await tx.orderItem.findMany({ where: { orderId } });
    await releaseStock(tx, items);
    return true;
  });
}

export async function cancelOrder(orderId: string): Promise<{ error?: string }> {
  const s = await requireRole();
  let o = await db.order.findUnique({ where: { id: orderId } });
  if (!o || o.userId !== s.uid) return { error: "Order not found." };
  if (o.status === "AWAITING_PAYMENT" && provider() === "paystack") {
    // The customer may have paid in another tab: settle that first so the money is refunded, not lost.
    await confirmPayment(o.paymentRef).catch(() => null);
    o = (await db.order.findUnique({ where: { id: orderId } }))!;
  }
  if (o.status !== "AWAITING_REVIEW" && o.status !== "AWAITING_PAYMENT") return { error: "This order can no longer be cancelled." };
  try {
    await refundOrder(o);
  } catch (e) {
    return { error: `${message(e, "The refund failed.")} Your order has not been cancelled.` };
  }
  const paid = o.paymentStatus === "PAID";
  if (await closeOrder(o.id, o.status, { status: "CANCELLED", paymentStatus: paid ? "REFUNDED" : "FAILED" })) {
    await audit(s.uid, "order.cancel", "Order", orderId);
    if (paid) await audit(s.uid, "payment.refund", "Order", orderId, o.paymentRef);
  }
  revalidatePath(`/orders/${orderId}`);
  return {};
}

/* Pharmacist and admin actions */

export async function reviewOrder(orderId: string, decision: "approve" | "reject", note: string) {
  const s = await requireRole("PHARMACIST", "ADMIN");
  note = note.trim().slice(0, 500);
  if (decision === "reject" && note.length < 5) return { error: "Write a reason the patient will see." };
  const o = await db.order.findUnique({ where: { id: orderId } });
  if (!o || o.status !== "AWAITING_REVIEW") return { error: "This order was already reviewed." };
  const review = { reviewNote: note || null, reviewedById: s.uid, reviewedAt: new Date() };

  if (decision === "approve") {
    const r = await db.order.updateMany({ where: { id: orderId, status: "AWAITING_REVIEW" }, data: { status: "APPROVED", ...review } });
    if (!r.count) return { error: "This order was already reviewed." };
  } else {
    // Refund first: if Paystack refuses, the order stays in the queue and nothing is lost.
    try {
      await refundOrder(o);
    } catch (e) {
      return { error: `${message(e, "The refund failed.")} The order is still waiting for review.` };
    }
    const closed = await closeOrder(orderId, "AWAITING_REVIEW", { status: "REJECTED", paymentStatus: o.paymentStatus === "PAID" ? "REFUNDED" : o.paymentStatus, ...review });
    if (!closed) return { error: "This order was already reviewed." };
    if (o.paymentStatus === "PAID") await audit(s.uid, "payment.refund", "Order", orderId, o.paymentRef);
  }
  await audit(s.uid, `order.${decision}`, "Order", orderId);
  revalidatePath("/pharmacist");
  revalidatePath(`/pharmacist/orders/${orderId}`);
  return {};
}

export async function advanceOrder(orderId: string) {
  const s = await requireRole("PHARMACIST", "ADMIN");
  const o = await db.order.findUnique({ where: { id: orderId } });
  if (!o) return;
  if (o.status === "APPROVED")
    await db.order.update({ where: { id: orderId }, data: { status: "DISPATCHED", trackingNumber: "TRK" + Math.random().toString().slice(2, 12) } });
  else if (o.status === "DISPATCHED") await db.order.update({ where: { id: orderId }, data: { status: "DELIVERED" } });
  else return;
  await audit(s.uid, "order.advance", "Order", orderId, o.status);
  revalidatePath("/admin");
  revalidatePath(`/pharmacist/orders/${orderId}`);
}

export async function adjustBatch(batchId: string, quantity: number) {
  const s = await requireRole("ADMIN");
  if (!Number.isInteger(quantity) || quantity < 0) return;
  await db.batch.update({ where: { id: batchId }, data: { quantity } });
  await audit(s.uid, "stock.adjust", "Batch", batchId, `quantity=${quantity}`);
  revalidatePath("/admin/inventory");
}

export async function addBatch(form: FormData) {
  const s = await requireRole("ADMIN");
  const productId = String(form.get("productId"));
  const lotNumber = String(form.get("lotNumber") || "").trim();
  const expiresAt = new Date(String(form.get("expiresAt")));
  const quantity = Number(form.get("quantity"));
  if (!lotNumber || isNaN(expiresAt.getTime()) || !Number.isInteger(quantity) || quantity < 1) return;
  const b = await db.batch.create({ data: { productId, lotNumber, expiresAt, quantity } });
  await audit(s.uid, "stock.receive", "Batch", b.id, `${lotNumber} x${quantity}`);
  revalidatePath("/admin/inventory");
}

export async function findRecall(lotNumber: string) {
  await requireRole("ADMIN");
  const items = await db.orderItem.findMany({ where: { allocations: { contains: `"lotNumber":"${lotNumber.replace(/"/g, "")}"` } }, include: { order: true } });
  return items.map((i) => ({ order: i.order.number, orderId: i.orderId, product: i.name, qty: (JSON.parse(i.allocations) as Allocation[]).filter((a) => a.lotNumber === lotNumber).reduce((n, a) => n + a.quantity, 0) }));
}
