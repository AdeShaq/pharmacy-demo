import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/orders";
import { provider, validWebhookSignature } from "@/lib/payments";

/**
 * Paystack calls this when a payment succeeds, even if the customer closed the tab before the redirect.
 * Set it in Paystack: Settings > API Keys & Webhooks > Webhook URL = https://YOUR-SITE/api/paystack/webhook
 */
export async function POST(req: Request) {
  if (provider() !== "paystack") return new NextResponse("Not found", { status: 404 });
  const raw = await req.text();
  if (!validWebhookSignature(raw, req.headers.get("x-paystack-signature"))) return new NextResponse("Invalid signature", { status: 401 });
  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad JSON", { status: 400 });
  }
  if (event.event === "charge.success" && event.data?.reference) {
    try {
      await confirmPayment(event.data.reference);
    } catch {
      return new NextResponse("Try again later", { status: 503 }); // Paystack retries failed deliveries
    }
  }
  return NextResponse.json({ received: true });
}
