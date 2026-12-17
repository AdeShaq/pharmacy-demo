import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Payment provider. "demo" accepts the test card in the checkout form and needs no keys.
 * "paystack" sends the customer to Paystack's hosted checkout (redirect flow).
 *
 * Both work the same way for the store: the customer pays at checkout, and if the pharmacist
 * rejects the order (or the customer cancels it) the payment is refunded.
 */
export type Provider = "demo" | "paystack";
export const provider = (): Provider => (process.env.PAYMENT_PROVIDER === "paystack" ? "paystack" : "demo");

const BASE = () => (process.env.PAYSTACK_BASE_URL || "https://api.paystack.co").replace(/\/$/, "");
const SECRET = () => {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new PaymentError("Payments are not set up: PAYSTACK_SECRET_KEY is missing.");
  return k;
};
export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export class PaymentError extends Error {}

async function paystack<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE() + path, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${SECRET()}`, "Content-Type": "application/json" },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (e) {
    if (e instanceof PaymentError) throw e;
    throw new PaymentError("Could not reach Paystack. Try again in a minute.");
  }
  const json = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: T } | null;
  if (!res.ok || !json?.status) throw new PaymentError(`Paystack: ${json?.message ?? `HTTP ${res.status}`}`);
  return json.data as T;
}

/** Starts a payment and returns the Paystack checkout page to send the customer to. */
export async function initializePayment(p: { email: string; amountKobo: number; reference: string; orderId: string }) {
  const data = await paystack<{ authorization_url: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: {
      email: p.email,
      amount: p.amountKobo,
      currency: "NGN",
      reference: p.reference,
      callback_url: `${appUrl()}/api/paystack/callback`,
      metadata: { orderId: p.orderId },
    },
  });
  return data.authorization_url;
}

export type Verified = { status: string; amount: number; currency: string; reference: string; last4?: string };

/** Asks Paystack what actually happened. Never trust the browser's word that a payment succeeded. */
export async function verifyPayment(reference: string): Promise<Verified> {
  const d = await paystack<{ status: string; amount: number; currency: string; reference: string; authorization?: { last4?: string } }>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );
  return { status: d.status, amount: d.amount, currency: d.currency, reference: d.reference, last4: d.authorization?.last4 };
}

/** Full refund of a successful transaction. Paystack processes it within a few working days. */
export async function refundPayment(reference: string) {
  return paystack<{ status: string }>("/refund", { method: "POST", body: { transaction: reference } });
}

/** Webhooks are signed with HMAC-SHA512 of the raw body, using the secret key. */
export function validWebhookSignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const expected = createHmac("sha512", SECRET()).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
