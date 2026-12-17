import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { date, dateTime, money } from "@/lib/format";
import { clinicalFlags, PAYMENT } from "@/lib/rules";
import type { Allocation } from "@/lib/orders";
import { StaffNav } from "@/components/staff/StaffNav";
import { StatusPill } from "@/components/StatusPill";
import { ScheduleTag } from "@/components/ScheduleTag";
import { ReviewForm, AdvanceButton } from "./ReviewForm";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireRole("PHARMACIST", "ADMIN");
  const { id } = await params;
  const o = await db.order.findUnique({
    where: { id },
    include: { user: true, prescriptions: true, reviewedBy: { select: { name: true } }, items: { include: { product: true } } },
  });
  if (!o) notFound();
  await audit(s.uid, "patient.view", "Order", o.id);

  const q = o.questionnaire ? (JSON.parse(o.questionnaire) as Record<string, string>) : null;
  const allergies = [...new Set([o.user.allergies, q?.allergies].flatMap((a) => (a ?? "").split(/,\s*/)).map((a) => a.trim()).filter(Boolean).map((a) => a.toLowerCase()))].join(", ");
  const flags = clinicalFlags(o.items.map((i) => i.product), allergies);
  if (q?.otherMeds && /warfarin|apixaban|rivaroxaban/i.test(q.otherMeds) && o.items.some((i) => i.product.interactionTags.includes("nsaid")))
    flags.push("Patient reports an anticoagulant in other medicines; order contains an NSAID.");
  if (q?.pregnant === "Yes") flags.push("Patient is pregnant or breastfeeding.");
  if (q?.forWhom === "A child") flags.push("Medicine is for a child: check the dose for age.");
  const age = o.user.dateOfBirth ? Math.floor((Date.now() - new Date(o.user.dateOfBirth).getTime()) / (365.25 * 864e5)) : null;
  const rx = o.prescriptions[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StaffNav active="/pharmacist" admin={s.role === "ADMIN"} />
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-extrabold">Order {o.number}</h1>
        <StatusPill status={o.status} />
      </div>
      <p className="mt-1 text-ink-soft">Placed {dateTime(o.createdAt)}. Payment: {PAYMENT[o.paymentStatus].toLowerCase()}, {money(o.totalCents)}.</p>

      {flags.length > 0 && (
        <div role="alert" className="mt-6 rounded-xl border-2 border-red bg-red-wash p-5">
          <p className="font-bold text-red">Check before approving</p>
          <ul className="mt-2 list-disc pl-5">{flags.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <section className="grid content-start gap-6">
          <div className="panel p-5">
            <h2 className="text-xl font-bold">Patient</h2>
            <dl className="mt-3 grid grid-cols-[140px_1fr] gap-y-1.5">
              <dt className="text-ink-soft">Name</dt><dd>{o.user.name}</dd>
              <dt className="text-ink-soft">Date of birth</dt><dd>{o.user.dateOfBirth ? `${date(o.user.dateOfBirth)} (${age})` : "Not given"}</dd>
              <dt className="text-ink-soft">Allergies</dt><dd className={allergies ? "font-bold text-red" : ""}>{allergies || "None reported"}</dd>
              <dt className="text-ink-soft">Deliver to</dt><dd>{o.shipName}, {o.shipCity}, {o.shipRegion}. {o.shipPhone}</dd>
            </dl>
          </div>
          {q && (
            <div className="panel p-5">
              <h2 className="text-xl font-bold">Health answers</h2>
              <dl className="mt-3 grid grid-cols-[140px_1fr] gap-y-1.5">
                <dt className="text-ink-soft">For</dt><dd>{q.forWhom}</dd>
                <dt className="text-ink-soft">Pregnant or breastfeeding</dt><dd>{q.pregnant}</dd>
                <dt className="text-ink-soft">Other medicines</dt><dd>{q.otherMeds || "None"}</dd>
                <dt className="text-ink-soft">Conditions</dt><dd>{q.conditions || "None"}</dd>
              </dl>
            </div>
          )}
          <div className="panel p-5">
            <h2 className="text-xl font-bold">Items</h2>
            <ul className="mt-3 grid gap-4">
              {o.items.map((i) => (
                <li key={i.id}>
                  <div className="flex flex-wrap items-center gap-3"><b>{i.quantity} × {i.name}</b><ScheduleTag schedule={i.schedule} /></div>
                  <p className="mt-1 text-sm text-ink-soft">{i.product.warnings}</p>
                  <p className="mt-1 text-sm">Batch: {(JSON.parse(i.allocations) as Allocation[]).map((a) => `${a.lotNumber} (exp ${date(a.expiresAt)}) × ${a.quantity}`).join("; ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="grid content-start gap-6">
          {rx && (
            <div className="panel p-5">
              <h2 className="text-xl font-bold">Prescription</h2>
              <dl className="mt-3 grid grid-cols-[140px_1fr] gap-y-1.5">
                <dt className="text-ink-soft">Prescriber</dt><dd>{rx.prescriberName}</dd>
                <dt className="text-ink-soft">Written on</dt><dd>{date(rx.issuedOn)}</dd>
                <dt className="text-ink-soft">File</dt><dd><a className="link" href={`/api/prescriptions/${rx.id}`} target="_blank">Open full size</a></dd>
              </dl>
              {rx.mimeType.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/api/prescriptions/${rx.id}`} alt="Uploaded prescription" className="mt-4 max-h-[480px] w-full rounded-lg border border-mist object-contain" />
              ) : (
                <p className="mt-4 rounded-lg bg-paper p-4">PDF prescription. Open it full size to read it.</p>
              )}
            </div>
          )}
          {o.status === "AWAITING_REVIEW" ? (
            <ReviewForm orderId={o.id} hasFlags={flags.length > 0} />
          ) : (
            <div className="panel p-5">
              <p>Reviewed by {o.reviewedBy?.name ?? "automatic approval (no check needed)"}{o.reviewedAt ? `, ${dateTime(o.reviewedAt)}` : ""}.</p>
              {o.reviewNote && <p className="mt-2">Note: {o.reviewNote}</p>}
              {o.trackingNumber && <p className="mt-2">Tracking: {o.trackingNumber}</p>}
              {(o.status === "APPROVED" || o.status === "DISPATCHED") && <div className="mt-4"><AdvanceButton orderId={o.id} status={o.status} /></div>}
            </div>
          )}
        </section>
      </div>
      <p className="mt-10"><Link href="/pharmacist" className="link">Back to queue</Link></p>
    </div>
  );
}
