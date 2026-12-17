// A local stand-in for the Paystack API and hosted checkout, for tests without real keys.
// Implements the calls the store makes, with Paystack's response shapes:
//   POST /transaction/initialize, GET /transaction/verify/:reference, POST /refund
// plus a fake checkout page at /checkout/:reference that pays or cancels, and a signed
// charge.success webhook to the store. Test-only controls live under /_.
//
//   node e2e/mock-paystack.mjs            (port 4010; APP_URL=http://localhost:3001; key sk_test_mock)
import http from "node:http";
import { createHmac, randomBytes } from "node:crypto";

export function startMockPaystack({ port = 4010, secret = "sk_test_mock", appUrl = "http://localhost:3001" } = {}) {
  const txs = new Map();
  const refunds = [];
  const webhooks = [];
  const flags = { failInitialize: false, failRefunds: false };

  const send = (res, code, body, headers = {}) => {
    res.writeHead(code, { "Content-Type": typeof body === "string" ? "text/html" : "application/json", ...headers });
    res.end(typeof body === "string" ? body : JSON.stringify(body));
  };
  const readBody = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(b)); });
  const json = (s) => { try { return JSON.parse(s || "{}"); } catch { return {}; } };
  const authorised = (req) => req.headers.authorization === `Bearer ${secret}`;

  async function sendWebhook(tx) {
    const body = JSON.stringify({ event: "charge.success", data: { reference: tx.reference, amount: tx.amount, currency: tx.currency, status: "success" } });
    const signature = createHmac("sha512", secret).update(body).digest("hex");
    try {
      const r = await fetch(`${appUrl}/api/paystack/webhook`, { method: "POST", headers: { "Content-Type": "application/json", "x-paystack-signature": signature }, body });
      webhooks.push({ reference: tx.reference, status: r.status });
    } catch (e) {
      webhooks.push({ reference: tx.reference, status: 0, error: String(e) });
    }
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);
    const parts = url.pathname.split("/").filter(Boolean);

    // ---- Paystack API ----
    if (req.method === "POST" && url.pathname === "/transaction/initialize") {
      if (!authorised(req)) return send(res, 401, { status: false, message: "Invalid key" });
      if (flags.failInitialize) return send(res, 503, { status: false, message: "Service temporarily unavailable" });
      const b = json(await readBody(req));
      if (!b.email || !Number.isInteger(b.amount) || b.amount < 100) return send(res, 400, { status: false, message: "Invalid amount or email" });
      if (txs.has(b.reference)) return send(res, 400, { status: false, message: "Duplicate Transaction Reference" });
      const tx = { reference: b.reference, email: b.email, amount: b.amount, currency: b.currency || "NGN", callback: b.callback_url, metadata: b.metadata, status: "abandoned", paidAmount: null };
      txs.set(tx.reference, tx);
      return send(res, 200, { status: true, message: "Authorization URL created", data: { authorization_url: `http://localhost:${port}/checkout/${encodeURIComponent(tx.reference)}`, access_code: randomBytes(8).toString("hex"), reference: tx.reference } });
    }
    if (req.method === "GET" && parts[0] === "transaction" && parts[1] === "verify") {
      if (!authorised(req)) return send(res, 401, { status: false, message: "Invalid key" });
      const tx = txs.get(decodeURIComponent(parts[2] || ""));
      if (!tx) return send(res, 400, { status: false, message: "Transaction reference not found" });
      return send(res, 200, { status: true, message: "Verification successful", data: {
        status: tx.status, reference: tx.reference, amount: tx.paidAmount ?? tx.amount, currency: tx.currency,
        authorization: tx.status === "success" ? { last4: "4081", card_type: "visa", bank: "TEST BANK" } : undefined,
      } });
    }
    if (req.method === "POST" && url.pathname === "/refund") {
      if (!authorised(req)) return send(res, 401, { status: false, message: "Invalid key" });
      if (flags.failRefunds) return send(res, 400, { status: false, message: "Refund could not be processed" });
      const b = json(await readBody(req));
      const tx = txs.get(b.transaction);
      if (!tx || tx.status !== "success") return send(res, 400, { status: false, message: "Transaction not found or not successful" });
      if (refunds.some((r) => r.reference === tx.reference)) return send(res, 400, { status: false, message: "Transaction has been fully reversed" });
      refunds.push({ reference: tx.reference, amount: tx.amount });
      return send(res, 200, { status: true, message: "Refund has been queued for processing", data: { status: "pending", amount: tx.amount, transaction: { reference: tx.reference } } });
    }

    // ---- Hosted checkout stand-in ----
    if (parts[0] === "checkout" && parts[1]) {
      const tx = txs.get(decodeURIComponent(parts[1]));
      if (!tx) return send(res, 404, "<h1>Unknown payment</h1>");
      const back = () => send(res, 302, "", { Location: `${tx.callback}?trxref=${encodeURIComponent(tx.reference)}&reference=${encodeURIComponent(tx.reference)}` });
      if (req.method === "POST" && parts[2] === "pay") {
        tx.status = "success";
        await sendWebhook(tx);
        return back();
      }
      if (req.method === "POST" && parts[2] === "cancel") return back();
      const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(tx.amount / 100);
      return send(res, 200, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Test checkout</title>
<style>body{font:16px system-ui;background:#eef2f5;display:grid;place-items:center;min-height:100vh;margin:0}main{background:#fff;padding:32px;border-radius:12px;width:340px;box-shadow:0 8px 30px #0002}
h1{font-size:18px;margin:0 0 4px}p{color:#555;margin:4px 0}.amt{font-size:32px;font-weight:700;color:#111;margin:16px 0}button{width:100%;padding:12px;border-radius:8px;border:0;font-weight:700;font-size:16px;margin-top:10px;cursor:pointer}
.pay{background:#09a5db;color:#fff}.cancel{background:#fff;border:1px solid #ccc}small{display:block;margin-top:16px;color:#888}</style></head>
<body><main><h1>Mock Paystack checkout</h1><p>${tx.email}</p><p class="amt">Pay ${naira}</p><p>Test card 4084 0840 8408 4081</p>
<form method="post" action="/checkout/${encodeURIComponent(tx.reference)}/pay"><button class="pay">Pay ${naira}</button></form>
<form method="post" action="/checkout/${encodeURIComponent(tx.reference)}/cancel"><button class="cancel">Cancel payment</button></form>
<small>Local test stand-in for Paystack. Reference ${tx.reference}</small></main></body></html>`);
    }

    // ---- Test controls ----
    if (url.pathname === "/_state") return send(res, 200, { txs: [...txs.values()], refunds, webhooks });
    if (req.method === "POST" && parts[0] === "_tamper") {
      const tx = txs.get(decodeURIComponent(parts[1] || ""));
      if (tx) tx.paidAmount = Number(json(await readBody(req)).amount);
      return send(res, tx ? 200 : 404, { ok: !!tx });
    }
    if (req.method === "POST" && url.pathname === "/_flags") {
      Object.assign(flags, json(await readBody(req)));
      return send(res, 200, flags);
    }
    send(res, 404, { status: false, message: "Not found" });
  });

  return new Promise((resolve) => server.listen(port, () => resolve({ server, txs, refunds, webhooks, flags, close: () => new Promise((r) => server.close(r)) })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.MOCK_PORT || 4010);
  await startMockPaystack({ port, appUrl: process.env.APP_URL || "http://localhost:3001" });
  console.log(`Mock Paystack on http://localhost:${port} (key sk_test_mock)`);
}
