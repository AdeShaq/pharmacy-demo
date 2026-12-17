import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { confirmPayment } from "@/lib/orders";
import { appUrl } from "@/lib/payments";

/** Paystack sends the customer back here after checkout. We verify with Paystack before trusting it. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const reference = url.searchParams.get("reference") ?? url.searchParams.get("trxref");
  if (!reference) return NextResponse.redirect(`${appUrl()}/orders`);
  const result = await confirmPayment(reference).catch(() => null);
  const order = result?.order ?? (await db.order.findFirst({ where: { paymentRef: reference }, select: { id: true } }));
  if (!order) return NextResponse.redirect(`${appUrl()}/orders`);
  return NextResponse.redirect(`${appUrl()}/orders/${order.id}?${result?.ok ? "placed=1" : "payment=failed"}`);
}
