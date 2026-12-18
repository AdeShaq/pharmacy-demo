"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart";
import { placeOrder } from "../actions/orders";
import { shrinkImage } from "@/lib/shrinkImage";
import { RequiredNote } from "@/components/RequiredNote";
import { toast } from "sonner";
import { money } from "@/lib/format";
import { COLD_CHAIN_STATES, DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS } from "@/lib/rules";

type User = { name: string; phone: string | null; allergies: string | null };

export function CheckoutForm({ user, regions, provider }: { user: User; regions: string[]; provider: "demo" | "paystack" }) {
  const { lines, ready, clear } = useCart();
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  if (!ready) return null;
  if (!lines.length) return <p className="mt-6">Your basket is empty. <Link href="/shop" className="link">Browse medicines</Link></p>;

  const needsRx = lines.some((l) => l.schedule === "PRESCRIPTION");
  const needsReview = needsRx || lines.some((l) => l.schedule === "PHARMACY");
  const subtotal = lines.reduce((s, l) => s + l.priceCents * l.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM_CENTS ? 0 : DELIVERY_CENTS;
  const today = new Date().toISOString().slice(0, 10);

  // onSubmit (not the form action prop) so fields keep their values when the order fails.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError(undefined);
    form.set("items", JSON.stringify(lines.map((l) => ({ id: l.id, qty: l.qty }))));
    start(async () => {
      const rx = form.get("prescription");
      if (rx instanceof File && rx.size > 0) {
        const small = await shrinkImage(rx);
        if (small.size > 4 * 1024 * 1024) { setError("The prescription file is over 4 MB. Take a clearer, closer photo or upload a smaller PDF."); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        form.set("prescription", small);
      }
      const res = await placeOrder(form);
      if (res.error) { setError(res.error); toast.error("Order not placed", { description: res.error }); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      toast.success(res.redirectUrl ? "Opening Paystack to pay" : "Order placed");
      clear();
      if (res.redirectUrl) window.location.href = res.redirectUrl; // Paystack's hosted checkout
      else router.push(`/orders/${res.orderId}?placed=1`);
    });
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-10 md:grid-cols-[1fr_320px]">
      <div className="grid gap-10">
        <RequiredNote />
        {error && <p role="alert" className="rounded-lg bg-red-wash p-4 font-bold text-red">{error}</p>}

        {needsRx && (
          <fieldset className="grid gap-4 rounded-xl border-2 border-ink bg-white p-6">
            <legend className="px-2 font-display text-2xl font-bold">Your prescription</legend>
            <p className="text-ink-soft">Needed for: {lines.filter((l) => l.schedule === "PRESCRIPTION").map((l) => l.name).join(", ")}.</p>
            <label className="field"><span>Photo or PDF of the prescription</span>
              <input className="input" type="file" name="prescription" accept="application/pdf,image/jpeg,image/png" required />
              <small>PDF, JPG or PNG. Large photos are shrunk automatically. Make sure the prescriber&apos;s signature and date are readable.</small>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field"><span>Prescriber&apos;s name</span><input className="input" name="prescriberName" placeholder="Dr. ..." required /></label>
              <label className="field"><span>Date written</span><input className="input" type="date" name="issuedOn" max={today} required /></label>
            </div>
          </fieldset>
        )}

        {needsReview && (
          <fieldset className="grid gap-4 rounded-xl bg-amber-wash p-6">
            <legend className="rounded-md bg-amber px-2 font-display text-2xl font-bold">Health questions for the pharmacist</legend>
            <label className="field"><span>Who is this medicine for?</span>
              <select className="input" name="q_forWhom" required defaultValue="">
                <option value="" disabled>Choose one</option><option>Me</option><option>Someone else over 18</option><option>A child</option>
              </select>
            </label>
            <label className="field"><span>Is the person pregnant or breastfeeding?</span>
              <select className="input" name="q_pregnant" required defaultValue="">
                <option value="" disabled>Choose one</option><option>No</option><option>Yes</option><option>Not applicable</option>
              </select>
            </label>
            <label className="field"><span>Other medicines they take, including herbal</span><textarea className="input" name="q_otherMeds" rows={2} placeholder="Leave blank if none" /></label>
            <label className="field"><span>Long-term health conditions</span><textarea className="input" name="q_conditions" rows={2} placeholder="For example: asthma, kidney disease" /></label>
            <label className="field"><span>Allergies to medicines</span><input className="input" name="q_allergies" defaultValue={user.allergies ?? ""} /></label>
          </fieldset>
        )}

        <fieldset className="grid gap-4">
          <legend className="font-display text-2xl font-bold">Delivery</legend>
          <label className="field"><span>Full name</span><input className="input" name="shipName" defaultValue={user.name} autoComplete="name" required /></label>
          <label className="field"><span>Street address</span><input className="input" name="shipLine1" autoComplete="address-line1" required /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field"><span>Town or area</span><input className="input" name="shipCity" autoComplete="address-level2" placeholder="For example: Surulere" required /></label>
            <label className="field"><span>State</span>
              <select className="input" name="shipRegion" required defaultValue="">
                <option value="" disabled>Choose a state</option>{regions.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span>Mobile number</span><input className="input" name="shipPhone" type="tel" defaultValue={user.phone ?? ""} autoComplete="tel" placeholder="0803 123 4567" required /><small>The courier calls this number on delivery.</small></label>
          {lines.some((l) => l.coldChain) && <p className="rounded-lg bg-sky-50 p-3 text-sm">Your basket has a chilled medicine. We can only deliver it in {COLD_CHAIN_STATES.join(" and ")}.</p>}
        </fieldset>

        {provider === "paystack" ? (
          <section className="grid gap-2">
            <h2 className="font-display text-2xl font-bold">Payment</h2>
            <p>You pay on Paystack&apos;s secure page by card, bank transfer or USSD. We never see your card details.</p>
          </section>
        ) : (
        <fieldset className="grid gap-4">
          <legend className="font-display text-2xl font-bold">Payment</legend>
          <p className="rounded-lg bg-green-wash p-3 text-sm">Demo payment. Use card <b>4242 4242 4242 4242</b>, any future expiry and any 3 digits.</p>
          <label className="field"><span>Card number</span><input className="input" name="card" inputMode="numeric" autoComplete="cc-number" required /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="field"><span>Expiry</span><input className="input" name="cardExpiry" placeholder="MM/YY" autoComplete="cc-exp" required /></label>
            <label className="field"><span>Security code</span><input className="input" name="cardCvc" inputMode="numeric" autoComplete="cc-csc" required /></label>
          </div>
        </fieldset>
        )}
      </div>

      <aside className="panel h-fit p-6 md:sticky md:top-6">
        <h2 className="text-xl font-bold">Order summary</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {lines.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.qty} × {l.name}</span><span>{money(l.priceCents * l.qty)}</span></li>)}
        </ul>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1 border-t border-mist pt-3">
          <dt>Delivery</dt><dd>{delivery ? money(delivery) : "Free"}</dd>
          <dt className="font-bold">Total</dt><dd className="font-bold">{money(subtotal + delivery)}</dd>
        </dl>
        <p className="mt-4 text-sm text-ink-soft">
          {needsReview ? "You pay now. A pharmacist then reviews your order. If they cannot approve it, we refund you in full." : "You pay now and we pack your order straight away."}
        </p>
        <button className="btn btn-primary mt-5 w-full" disabled={pending}>{pending ? (provider === "paystack" ? "Opening Paystack…" : "Placing order…") : provider === "paystack" ? `Pay ${money(subtotal + delivery)} with Paystack` : needsReview ? "Place order for review" : "Place order"}</button>
      </aside>
    </form>
  );
}
