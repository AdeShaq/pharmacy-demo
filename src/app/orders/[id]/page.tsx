import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { dateTime, money } from "@/lib/format";
import { PAYMENT } from "@/lib/rules";
import { StatusPill } from "@/components/StatusPill";
import { ScheduleTag } from "@/components/ScheduleTag";
import { CancelButton, PayButton } from "./CancelButton";

const STEPS = ["Placed", "Pharmacist check", "Packed", "On its way", "Delivered"];
const stepOf = (status: string, needsReview: boolean) =>
  ({ AWAITING_PAYMENT: 0, AWAITING_REVIEW: 1, APPROVED: 2, DISPATCHED: 3, DELIVERED: 4 } as Record<string, number>)[status] ?? (needsReview ? 1 : 0);

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string; payment?: string }> }) {
  const s = await requireRole();
  const { id } = await params;
  const { placed, payment } = await searchParams;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, prescriptions: true, reviewedBy: { select: { name: true } } } });
  if (!o || o.userId !== s.uid) notFound();
  await audit(s.uid, "order.view", "Order", o.id);

  const steps = o.needsReview ? STEPS : STEPS.filter((x) => x !== "Pharmacist check");
  const current = o.needsReview ? stepOf(o.status, true) : Math.max(0, stepOf(o.status, false) - 1);
  const stopped = o.status === "REJECTED" || o.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {placed && o.paymentStatus === "PAID" && (
        <div role="status" className="mb-8 rounded-xl bg-green-wash p-5">
          <p className="font-display text-2xl font-bold text-green-deep">Order placed and paid</p>
          <p className="mt-1">{o.needsReview ? "A pharmacist will review it, usually within 2 working hours. If they cannot approve it, we refund you in full." : "We are packing it now."}</p>
        </div>
      )}
      {o.status === "AWAITING_PAYMENT" && (
        <div role={payment ? "alert" : "status"} className="mb-8 rounded-xl border-2 border-amber bg-amber-wash p-5">
          <p className="font-display text-2xl font-bold">{payment === "failed" ? "Paystack has not confirmed your payment" : "Finish paying for this order"}</p>
          <p className="mt-1">We keep your items for 30 minutes. {o.needsReview ? "Once you pay, the order goes to the pharmacist." : "Once you pay, we pack your order."}</p>
          <div className="mt-4 flex flex-wrap gap-3"><PayButton orderId={o.id} /><CancelButton orderId={o.id} /></div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-4xl font-extrabold">Order {o.number}</h1>
        <StatusPill status={o.status} />
      </div>
      <p className="mt-1 text-ink-soft">Placed {dateTime(o.createdAt)}</p>

      {!stopped && (
        <ol className="mt-8 grid gap-2 sm:grid-cols-5" aria-label="Order progress">
          {steps.map((label, i) => (
            <li key={label} aria-current={i === current ? "step" : undefined} className={`border-t-4 pt-2 text-sm ${i <= current ? "border-green font-bold" : "border-mist text-ink-soft"}`}>{label}</li>
          ))}
        </ol>
      )}

      {o.status === "REJECTED" && (
        <div className="mt-8 rounded-xl border-2 border-red bg-red-wash p-5">
          <p className="font-bold text-red">The pharmacist did not approve this order.{o.paymentStatus === "REFUNDED" ? " We have refunded your payment in full. It can take a few working days to reach your account." : ""}</p>
          {o.reviewNote && <p className="mt-2">Their note: {o.reviewNote}</p>}
        </div>
      )}
      {o.status === "CANCELLED" && (
        <p className="mt-8 rounded-xl bg-white p-5">
          {o.paymentStatus === "REFUNDED" ? "This order was cancelled. We have refunded your payment in full. It can take a few working days to reach your account." : "This order was cancelled. You were not charged."}
        </p>
      )}
      {o.reviewNote && o.status !== "REJECTED" && <p className="mt-6 rounded-lg bg-white p-4">Note from your pharmacist: {o.reviewNote}</p>}
      {o.trackingNumber && <p className="mt-6">Tracking number: <b>{o.trackingNumber}</b></p>}

      <section className="mt-10 grid gap-8 md:grid-cols-[1fr_280px]">
        <div>
          <h2 className="text-2xl font-bold">Items</h2>
          <ul className="mt-3 divide-y divide-mist border-y border-mist">
            {o.items.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span><b>{i.quantity} ×</b> {i.name}</span>
                <span className="flex items-center gap-3"><ScheduleTag schedule={i.schedule} />{money(i.priceCents * i.quantity)}</span>
              </li>
            ))}
          </ul>
          {o.prescriptions.length > 0 && (
            <p className="mt-4 text-sm">Prescription uploaded: <a className="link" href={`/api/prescriptions/${o.prescriptions[0].id}`} target="_blank">{o.prescriptions[0].originalName}</a></p>
          )}
        </div>
        <dl className="panel grid h-fit grid-cols-[1fr_auto] gap-y-1 p-5 text-sm">
          <dt>Subtotal</dt><dd>{money(o.subtotalCents)}</dd>
          <dt>Delivery</dt><dd>{o.deliveryCents ? money(o.deliveryCents) : "Free"}</dd>
          <dt className="font-bold">Total</dt><dd className="font-bold">{money(o.totalCents)}</dd>
          <dt className="col-span-2 mt-3 font-bold">Payment</dt>
          <dd className="col-span-2">{PAYMENT[o.paymentStatus] ?? o.paymentStatus}{o.cardLast4 ? `, card ending ${o.cardLast4}` : ""}</dd>
          <dt className="col-span-2 mt-3 font-bold">Delivering to</dt>
          <dd className="col-span-2">{o.shipName}, {o.shipLine1}, {o.shipCity}, {o.shipRegion}</dd>
        </dl>
      </section>
      {o.status === "AWAITING_REVIEW" && <div className="mt-8"><CancelButton orderId={o.id} /></div>}
      <p className="mt-10"><Link href="/orders" className="link">All orders</Link></p>
    </div>
  );
}
