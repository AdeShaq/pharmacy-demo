"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession, requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allocate, orderNumber, releaseStock, type Allocation } from "@/lib/orders";
import { deleteUpload, MAX_BYTES, saveUpload, sniff } from "@/lib/uploads";
import { COLD_CHAIN_STATES, DELIVERY_CENTS, DELIVERY_STATES, FREE_DELIVERY_FROM_CENTS, NG_PHONE } from "@/lib/rules";

export type PlaceResult = { error?: string; orderId?: string };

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
  card: z.string().transform((s) => s.replace(/\s+/g, "")),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Enter the card expiry as MM/YY."),
  cardCvc: z.string().regex(/^\d{3,4}$/, "Enter the 3 or 4 digit security code."),
});

export async function placeOrder(form: FormData): Promise<PlaceResult> {
  const s = await getSession();
  if (!s) return { error: "Your session ended. Sign in again to place the order." };

  const parsed = Base.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  // Demo payment provider: only the test card is accepted, and nothing but the last 4 digits is kept.
  if (d.card !== "4242424242424242") return { error: "Card declined. In this demo use the test card 4242 4242 4242 4242." };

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

  try {
    const order = await db.$transaction(async (tx) => {
      const items = [];
      for (const l of lines) {
        const allocations = await allocate(tx, l.p!.id, l.p!.name, l.qty);
        items.push({ productId: l.p!.id, name: l.p!.name, schedule: l.p!.schedule, priceCents: l.p!.priceCents, quantity: l.qty, allocations: JSON.stringify(allocations) });
      }
      const o = await tx.order.create({
        data: {
          number: orderNumber(), userId: s.uid, needsReview, questionnaire,
          status: needsReview ? "AWAITING_REVIEW" : "APPROVED",
          paymentStatus: needsReview ? "AUTHORIZED" : "CAPTURED",
          paymentRef: "demo_pi_" + Math.random().toString(36).slice(2, 12), cardLast4: d.card.slice(-4),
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
    await audit(s.uid, "order.create", "Order", order.id, `${order.number}; review=${needsReview}`);
    if (upload) await audit(s.uid, "prescription.upload", "Order", order.id);
    return { orderId: order.id };
  } catch (e) {
    if (upload) await deleteUpload(upload.stored);
    return { error: e instanceof Error ? e.message : "The order could not be placed. Try again." };
  }
}

export async function cancelOrder(orderId: string) {
  const s = await requireRole();
  await db.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!o || o.userId !== s.uid || o.status !== "AWAITING_REVIEW") throw new Error("This order can no longer be cancelled.");
    await releaseStock(tx, o.items);
    await tx.order.update({ where: { id: o.id }, data: { status: "CANCELLED", paymentStatus: "VOIDED" } });
  });
  await audit(s.uid, "order.cancel", "Order", orderId);
  revalidatePath(`/orders/${orderId}`);
}

/* Pharmacist and admin actions */

export async function reviewOrder(orderId: string, decision: "approve" | "reject", note: string) {
  const s = await requireRole("PHARMACIST", "ADMIN");
  note = note.trim().slice(0, 500);
  if (decision === "reject" && note.length < 5) return { error: "Write a reason the patient will see." };
  const res = await db.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!o || o.status !== "AWAITING_REVIEW") return { error: "This order was already reviewed." };
    if (decision === "reject") await releaseStock(tx, o.items);
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: decision === "approve" ? "APPROVED" : "REJECTED",
        paymentStatus: decision === "approve" ? "CAPTURED" : "VOIDED",
        reviewNote: note || null, reviewedById: s.uid, reviewedAt: new Date(),
      },
    });
    return {};
  });
  if (!res.error) await audit(s.uid, `order.${decision}`, "Order", orderId);
  revalidatePath("/pharmacist");
  revalidatePath(`/pharmacist/orders/${orderId}`);
  return res;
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
