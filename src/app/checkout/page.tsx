import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DELIVERY_STATES } from "@/lib/rules";
import { provider } from "@/lib/payments";
import { CheckoutForm } from "./CheckoutForm";

export default async function Checkout() {
  const s = await requireRole();
  const user = await db.user.findUniqueOrThrow({ where: { id: s.uid }, select: { name: true, phone: true, allergies: true } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">Checkout</h1>
      <CheckoutForm user={user} regions={DELIVERY_STATES} provider={provider()} />
    </div>
  );
}
