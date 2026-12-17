// End-to-end check of the Paystack payment flow against the local mock (e2e/mock-paystack.mjs).
// Start the app in Paystack mode on :3001, then run this script (it starts the mock itself):
//   PAYMENT_PROVIDER=paystack PAYSTACK_SECRET_KEY=sk_test_mock PAYSTACK_BASE_URL=http://localhost:4010 \
//   APP_URL=http://localhost:3001 PORT=3001 npm start
//   node e2e/paystack.mjs
import { createRequire } from "node:module";
import { createHmac } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { startMockPaystack } from "./mock-paystack.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.DATABASE_URL ??= "file:" + path.resolve(new URL("../prisma/dev.db", import.meta.url).pathname);
const { PrismaClient } = require("@prisma/client");

const BASE = "http://localhost:3001";
const SECRET = "sk_test_mock";
const SHOTS = new URL("../docs/screenshots/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const db = new PrismaClient();
const mock = await startMockPaystack({ port: 4010, secret: SECRET, appUrl: BASE });
const browser = await chromium.launch();

// Minimal valid PNG standing in for a prescription photo.
writeFileSync("/tmp/rx-paystack.png", Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64"));

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failures++; };
const sign = (body) => createHmac("sha512", SECRET).update(body).digest("hex");
const webhook = (body, signature) => fetch(`${BASE}/api/paystack/webhook`, { method: "POST", headers: { "Content-Type": "application/json", "x-paystack-signature": signature }, body });
const refOf = (orderId) => [...mock.txs.values()].filter((t) => t.metadata?.orderId === orderId).at(-1)?.reference;
const orderIdFrom = (url) => new URL(url).pathname.split("/").pop();

async function session(email) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "demo1234");
  await page.click('button:has-text("Sign in")');
  await page.waitForLoadState("networkidle");
  return { ctx, page };
}
async function addToBasket(page, slug) {
  await page.goto(`${BASE}/product/${slug}`, { waitUntil: "networkidle" }); // wait for the page to become interactive
  await page.click('#buy-box button:has-text("Add to basket")');
  await page.waitForSelector('#buy-box button:has-text("Added to basket")');
}
async function checkout(page, { rx = false, health = false } = {}) {
  await page.goto(`${BASE}/checkout`);
  if (health) { await page.selectOption('select[name="q_forWhom"]', "Me"); await page.selectOption('select[name="q_pregnant"]', "No"); }
  if (rx) {
    await page.setInputFiles('input[name="prescription"]', "/tmp/rx-paystack.png");
    await page.fill('input[name="prescriberName"]', "Dr. K. Bello");
    await page.fill('input[name="issuedOn"]', new Date().toISOString().slice(0, 10));
  }
  await page.fill('input[name="shipLine1"]', "12 Herbert Macaulay Way");
  await page.fill('input[name="shipCity"]', "Yaba");
  await page.selectOption('select[name="shipRegion"]', "Lagos");
  await page.fill('input[name="shipPhone"]', "0803 123 4567");
  await page.click('button:has-text("with Paystack")');
}
const toPaystack = (page) => page.waitForURL(/localhost:4010\/checkout\//);
async function pay(page) { await page.click("button.pay"); await page.waitForURL(/\/orders\/[^?]+\?(placed=1|payment=failed)/); }
async function review(orderId, decision, note = "") {
  const { ctx, page } = await session("pharmacist@demo.test");
  await page.goto(`${BASE}/pharmacist/orders/${orderId}`);
  if (note) await page.fill("textarea", note);
  const box = page.locator('input[type="checkbox"]');
  if (decision === "approve" && (await box.count())) await box.check();
  await page.click(decision === "approve" ? 'button:text-is("Approve")' : "text=Reject and refund");
  await page.waitForTimeout(1500);
  return { ctx, page };
}

try {
  const cust = await session("customer@demo.test");
  const p = cust.page;

  // A. Paid Rx order: redirect, pay, verify, webhook, all only once
  await addToBasket(p, "amoxicillin-500");
  await p.goto(`${BASE}/checkout`);
  ok(!(await p.isVisible('input[name="card"]')), "Paystack checkout asks for no card details on our site");
  ok(await p.isVisible('button:has-text("Pay ₦6,000 with Paystack")'), "button shows the Naira total including delivery");
  await checkout(p, { rx: true, health: true });
  await toPaystack(p);
  ok(await p.isVisible("text=Pay ₦6,000"), "Paystack is asked for exactly ₦6,000 (600000 kobo)");
  await p.screenshot({ path: `${SHOTS}11-paystack-checkout.png` });
  await pay(p);
  const orderA = orderIdFrom(p.url());
  const refA = refOf(orderA);
  ok(p.url().includes("placed=1") && (await p.isVisible("text=Order placed and paid")), "back from Paystack, the order is confirmed as paid");
  ok(await p.isVisible('dd:has-text("Paid, card ending 4081")'), "card's last 4 digits come from Paystack");
  ok(await p.isVisible("text=Waiting for pharmacist"), "paid Rx order goes to the pharmacist");
  await p.screenshot({ path: `${SHOTS}12-paid-order.png`, fullPage: true });
  ok(mock.webhooks.find((w) => w.reference === refA)?.status === 200, "signed webhook from Paystack is accepted");
  ok((await db.auditLog.count({ where: { action: "payment.confirmed", entityId: orderA } })) === 1, "payment confirmed exactly once although webhook and redirect both arrived");

  // G. Webhook security
  const replay = JSON.stringify({ event: "charge.success", data: { reference: refA } });
  ok((await webhook(replay, "ab".repeat(64))).status === 401, "webhook with a wrong signature is refused");
  ok((await webhook(replay, sign(replay))).status === 200, "replayed webhook is accepted");
  ok((await db.auditLog.count({ where: { action: "payment.confirmed", entityId: orderA } })) === 1, "replayed webhook changes nothing");

  // B. Pharmacist rejects: full refund through Paystack
  { const r = await review(orderA, "reject", "You report a penicillin allergy. Ask your prescriber for an alternative."); await r.ctx.close(); }
  ok(mock.refunds.some((r) => r.reference === refA && r.amount === 600000), "rejection refunds the full ₦6,000 through Paystack");
  await p.goto(`${BASE}/orders/${orderA}`);
  ok(await p.isVisible("text=We have refunded your payment in full"), "customer is told they were refunded");
  ok(await p.isVisible('dd:has-text("Refunded in full")'), "payment shows as refunded");

  // C. Abandoned payment, forged webhook, then retry with a new reference
  await addToBasket(p, "digital-thermometer");
  await checkout(p);
  await toPaystack(p);
  await p.click("button.cancel");
  await p.waitForURL(/payment=failed/);
  const orderC = orderIdFrom(p.url());
  ok(await p.isVisible("text=Paystack has not confirmed your payment"), "cancelled payment shows a clear message");
  ok(await p.isVisible("text=Waiting for payment"), "order waits for payment");
  const forged = JSON.stringify({ event: "charge.success", data: { reference: refOf(orderC) } });
  await webhook(forged, sign(forged));
  ok((await db.order.findUnique({ where: { id: orderC } })).status === "AWAITING_PAYMENT", "a webhook is not trusted until Paystack verifies the payment");
  await p.screenshot({ path: `${SHOTS}13-payment-not-confirmed.png` });
  await p.click('button:has-text("Pay with Paystack")');
  await toPaystack(p);
  ok(p.url().endsWith("-2"), "retry uses a new Paystack reference");
  await pay(p);
  ok(await p.isVisible("text=Approved, packing"), "after paying on retry, an OTC order is approved");

  // D. Customer cancels a paid order before review: refunded
  await addToBasket(p, "omeprazole-20");
  await checkout(p, { health: true });
  await toPaystack(p);
  await pay(p);
  const orderD = orderIdFrom(p.url());
  await p.click('button:has-text("Cancel order")');
  await p.waitForSelector("text=This order was cancelled. We have refunded");
  ok(mock.refunds.some((r) => r.reference === refOf(orderD)), "customer cancellation refunds through Paystack");

  // E. Paystack refuses the refund: order stays in the queue
  await addToBasket(p, "omeprazole-20");
  await checkout(p, { health: true });
  await toPaystack(p);
  await pay(p);
  const orderE = orderIdFrom(p.url());
  mock.flags.failRefunds = true;
  { const r = await review(orderE, "reject", "Symptoms need a doctor's assessment first.");
    ok(await r.page.isVisible("text=still waiting for review"), "pharmacist sees the refund failure");
    await r.ctx.close(); }
  ok((await db.order.findUnique({ where: { id: orderE } })).status === "AWAITING_REVIEW", "a failed refund leaves the order unchanged");
  mock.flags.failRefunds = false;
  { const r = await review(orderE, "reject", "Symptoms need a doctor's assessment first."); await r.ctx.close(); }
  ok((await db.order.findUnique({ where: { id: orderE } })).paymentStatus === "REFUNDED", "rejecting again once Paystack recovers refunds the order");

  // F. Amount tampering: paid less than the order total
  await addToBasket(p, "digital-thermometer");
  await checkout(p);
  await toPaystack(p);
  const refF = decodeURIComponent(p.url().split("/").pop());
  await fetch(`http://localhost:4010/_tamper/${encodeURIComponent(refF)}`, { method: "POST", body: JSON.stringify({ amount: 100 }) });
  await pay(p);
  const orderF = orderIdFrom(p.url());
  ok(p.url().includes("payment=failed"), "a payment for the wrong amount is not accepted");
  ok((await db.auditLog.count({ where: { action: "payment.mismatch", entityId: orderF } })) >= 1, "the mismatch is recorded in the audit log");

  // H. Paystack down when starting payment
  mock.flags.failInitialize = true;
  await addToBasket(p, "hand-sanitiser-70");
  await checkout(p);
  await p.waitForSelector("text=Nothing was charged");
  ok(true, "if Paystack is down, the customer is told nothing was charged");
  await p.goto(`${BASE}/cart`);
  ok(await p.isVisible("text=Hand sanitiser gel"), "the basket is kept so they can try again");
  mock.flags.failInitialize = false;
  await p.click("text=Remove");

  // I. Unpaid orders expire and give their stock back
  const stock = async () => (await db.batch.aggregate({ where: { product: { slug: "vitamin-d3-1000" } }, _sum: { quantity: true } }))._sum.quantity;
  const before = await stock();
  await addToBasket(p, "vitamin-d3-1000");
  await checkout(p);
  await toPaystack(p);
  const orderI = (await db.order.findFirst({ orderBy: { createdAt: "desc" } })).id;
  ok((await stock()) === before - 1, "an unpaid order holds its stock");
  await db.order.update({ where: { id: orderI }, data: { createdAt: new Date(Date.now() - 31 * 60_000) } });
  { const { ctx, page } = await session("admin@demo.test"); await page.goto(`${BASE}/admin`); await ctx.close(); }
  const expired = await db.order.findUnique({ where: { id: orderI } });
  ok(expired.status === "CANCELLED" && expired.paymentStatus === "FAILED", "after 30 minutes unpaid, the order is cancelled");
  ok((await stock()) === before, "and its stock goes back on the shelf");

  await cust.ctx.close();
} catch (e) {
  failures++;
  console.error("ERROR", e.message);
} finally {
  await browser.close();
  await mock.close();
  await db.$disconnect();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
}
