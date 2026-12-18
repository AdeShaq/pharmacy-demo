// End-to-end check of the main flows. Run with the app on :3000 and a fresh seed:
//   npx tsx prisma/seed.ts && npm start   (then)   node e2e/flow.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync, writeFileSync } from "node:fs";
import zlib from "node:zlib";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const SHOTS = new URL("../docs/screenshots/", import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

// A small valid PNG to stand in for a prescription photo.
function png(path) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const w = 200, h = 120, ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h, 0xee);
  for (let y = 0; y < h; y++) raw[y * (w * 3 + 1)] = 0;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
const RX = "/tmp/rx-test.png"; png(RX);
writeFileSync("/tmp/fake.png", "not really an image");

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failures++; };

const browser = await chromium.launch();
const shot = (page, name) => page.screenshot({ path: `${SHOTS}${name}.png`, fullPage: true });

async function session(email) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  if (email) {
    await page.goto(`${BASE}/login`);
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', "demo1234");
    await page.click('button:has-text("Sign in")');
    await page.waitForLoadState("networkidle");
  }
  return { ctx, page };
}

async function addToBasket(page, slug) {
  await page.goto(`${BASE}/product/${slug}`);
  await page.waitForLoadState("networkidle");
  await page.click('#buy-box button:has-text("Add to basket")');
  await page.waitForSelector('#buy-box button:has-text("Added to basket"), #buy-box button:has-text("Limit")');
}

async function fillDelivery(page, card = "4242 4242 4242 4242", state = "Lagos", phone = "0803 123 4567") {
  await page.fill('input[name="shipLine1"]', "12 Market Road");
  await page.fill('input[name="shipCity"]', "Riverside");
  await page.selectOption('select[name="shipRegion"]', state);
  await page.fill('input[name="shipPhone"]', phone);
  await page.fill('input[name="card"]', card);
  await page.fill('input[name="cardExpiry"]', "12/29");
  await page.fill('input[name="cardCvc"]', "123");
}

async function fillHealth(page) {
  await page.selectOption('select[name="q_forWhom"]', "Me");
  await page.selectOption('select[name="q_pregnant"]', "No");
}

try {
  // 1. Anonymous browsing and protection
  {
    const { ctx, page } = await session();
    await page.goto(BASE);
    await page.waitForTimeout(1200); // let the stamp animation finish
    await shot(page, "01-home");
    ok((await page.locator("h1").innerText()).replace(/\s+/g, " ").includes("Medicines you can trust"), "home page shows the Drug Consult banner");
    ok(await page.isVisible("text=Opposite St Anthony Catholic Church"), "home page shows the store address and landmark");
    await page.goto(`${BASE}/shop`);
    ok(await page.isVisible('p:has-text("72 products")'), "shop finds all 72 products");
    ok((await page.locator("main article").count()) === 24, "shop shows 24 products per page");
    ok(await page.isVisible("text=₦800"), "prices are shown in Naira");
    await page.goto(`${BASE}/product/artemether-lumefantrine`);
    ok(await page.isVisible("text=NAFDAC reg. no."), "product page shows the NAFDAC number");
    await page.goto(`${BASE}/shop?schedule=PRESCRIPTION`);
    await shot(page, "02-shop-prescription");
    await page.goto(`${BASE}/product/insulin-glargine-pen`);
    await shot(page, "03-product");
    await page.goto(`${BASE}/pharmacist`);
    ok(page.url().includes("/login"), "anonymous user is sent to sign in from /pharmacist");
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const m = await mobile.newPage(); await m.goto(BASE); await m.waitForTimeout(1200); await shot(m, "04-home-mobile");
    await mobile.close(); await ctx.close();
  }

  // 2. Customer: Rx + P + OTC order
  const cust = await session("customer@demo.test");
  let orderUrl;
  {
    const { page } = cust;
    await page.goto(`${BASE}/pharmacist`);
    ok(!page.url().includes("/pharmacist"), "customer cannot open the pharmacist queue");
    for (const s of ["amoxicillin-500", "omeprazole-20", "paracetamol-500"]) await addToBasket(page, s);
    await page.goto(`${BASE}/cart`);
    ok(await page.waitForSelector("text=upload your prescription at checkout", { timeout: 5000 }).then(() => true, () => false), "basket warns that a prescription is needed");
    await page.click("text=Go to checkout");
    await page.waitForSelector("text=Your prescription");
    await fillHealth(page);
    await fillDelivery(page, "4000 0000 0000 0002");
    await page.setInputFiles('input[name="prescription"]', RX);
    await page.fill('input[name="prescriberName"]', "Dr. K. Bello");
    await page.fill('input[name="issuedOn"]', new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10));
    await page.click("text=Place order for review");
    await page.waitForSelector("text=Card declined");
    ok(true, "declined card shows a clear error");

    await page.setInputFiles('input[name="prescription"]', "/tmp/fake.png");
    await page.fill('input[name="card"]', "4242 4242 4242 4242");
    await page.click("text=Place order for review");
    await page.waitForSelector("text=must be a PDF, JPG or PNG");
    ok(true, "a file that is not really an image is refused");

    await page.setInputFiles('input[name="prescription"]', RX);
    await shot(page, "05-checkout");
    await page.click("text=Place order for review");
    await page.waitForURL(/\/orders\/.+placed=1/);
    orderUrl = page.url().split("?")[0];
    ok(await page.isVisible("text=Waiting for pharmacist"), "Rx order waits for the pharmacist");
    ok(await page.isVisible('dd:has-text("Paid, card ending 4242")'), "demo payment is taken at checkout");
    await shot(page, "06-order-placed");
  }
  const orderId = orderUrl.split("/").pop();
  const rxHref = await cust.page.getAttribute('a[href^="/api/prescriptions/"]', "href");
  ok((await cust.page.request.get(BASE + rxHref)).status() === 200, "customer can open their own prescription");

  // 3. Another customer cannot see it
  {
    const { ctx, page } = await session();
    await page.goto(`${BASE}/register`);
    await page.fill('input[name="name"]', "Other Person");
    await page.fill('input[name="email"]', `other${Date.now()}@demo.test`);
    await page.fill('input[name="password"]', "longenough1");
    await page.fill('input[name="dateOfBirth"]', "1985-01-01");
    await page.check('input[name="consent"]');
    await page.click('button:has-text("Create account")');
    await page.waitForURL(/\/shop/);
    ok((await page.request.get(BASE + rxHref)).status() === 404, "other customer gets 404 for someone else's prescription");
    await page.goto(`${BASE}${new URL(orderUrl).pathname}`);
    ok(await page.isVisible("text=404") || await page.isVisible("text=could not be found"), "other customer cannot open someone else's order");
    await ctx.close();
  }

  // 4. Pharmacist reviews
  {
    const { ctx, page } = await session("pharmacist@demo.test");
    ok(page.url().includes("/pharmacist"), "pharmacist lands on the queue");
    ok(await page.isVisible(`text=Review`), "order appears in the queue");
    await page.goto(`${BASE}/pharmacist/orders/${orderId}`);
    ok(await page.isVisible("text=may match Amoxicillin"), "penicillin allergy is flagged against amoxicillin");
    ok(await page.isDisabled('button:text-is("Approve")'), "approve is blocked until warnings are acknowledged");
    await shot(page, "07-pharmacist-review");
    await page.click("text=Reject and refund");
    await page.waitForSelector("text=Write a reason");
    ok(true, "reject requires a reason");
    await page.fill("textarea", "Amoxicillin is a penicillin and you report a penicillin allergy. Ask your prescriber for an alternative.");
    await page.click("text=Reject and refund");
    await page.waitForSelector("text=Not approved");
    ok(true, "pharmacist rejects the order");
    await ctx.close();
  }
  await cust.page.goto(orderUrl);
  ok(await cust.page.isVisible("text=We have refunded your payment in full"), "customer sees rejection and full refund");
  ok(await cust.page.isVisible("text=penicillin allergy"), "customer sees the pharmacist's reason");
  await shot(cust.page, "08-order-rejected");

  // 5. A safe P-medicine order, approved and dispatched
  let order2;
  {
    const { page } = cust;
    for (const s of ["omeprazole-20", "vitamin-d3-1000"]) await addToBasket(page, s);
    await page.goto(`${BASE}/checkout`);
    await fillHealth(page); await fillDelivery(page);
    await page.click("text=Place order for review");
    await page.waitForURL(/placed=1/);
    order2 = page.url().split("?")[0].split("/").pop();
  }
  {
    const { ctx, page } = await session("pharmacist@demo.test");
    await page.goto(`${BASE}/pharmacist/orders/${order2}`);
    await page.fill("textarea", "Take before breakfast. See a doctor if heartburn lasts beyond 2 weeks.");
    await page.click('button:text-is("Approve")');
    await page.waitForSelector("text=Mark as dispatched");
    ok(true, "pharmacist approves a safe order");
    await ctx.close();
  }

  // 6. OTC-only order is approved immediately
  {
    const { page } = cust;
    await addToBasket(page, "digital-thermometer");
    await page.goto(`${BASE}/checkout`);
    ok(!(await page.isVisible("text=Health questions")), "OTC-only checkout skips the health questions");
    await fillDelivery(page);
    await page.click('button:has-text("Place order")');
    await page.waitForURL(/placed=1/);
    ok(await page.isVisible("text=Approved, packing"), "OTC-only order is approved straight away");
    ok(await page.isVisible('dd:has-text("Paid, card ending")'), "OTC-only order is paid straight away");
  }

  // 6b. Nigeria delivery rules
  {
    const { page } = cust;
    await addToBasket(page, "digital-thermometer");
    await page.goto(`${BASE}/checkout`);
    await fillDelivery(page, undefined, "Lagos", "12345");
    await page.click('button:has-text("Place order")');
    await page.waitForSelector("text=Enter a Nigerian mobile number");
    ok(true, "a phone number that is not Nigerian is refused");
    await page.goto(`${BASE}/cart`); await page.click("text=Remove");
    await addToBasket(page, "insulin-glargine-pen");
    await page.goto(`${BASE}/checkout`);
    ok(await page.waitForSelector("text=We can only deliver it in Lagos.", { timeout: 5000 }).then(() => true, () => false), "checkout warns that chilled items go to Lagos only");
    await fillHealth(page); await fillDelivery(page, undefined, "Oyo");
    await page.setInputFiles('input[name="prescription"]', RX);
    await page.fill('input[name="prescriberName"]', "Dr. A. Musa");
    await page.fill('input[name="issuedOn"]', new Date().toISOString().slice(0, 10));
    await page.click("text=Place order for review");
    await page.waitForSelector("text=must stay chilled");
    ok(true, "insulin to Oyo is refused");
    await page.goto(`${BASE}/cart`); await page.click("text=Remove");
  }

  // 7. Admin: dispatch, stock, recall, audit
  {
    const { ctx, page } = await session("admin@demo.test");
    ok(page.url().endsWith("/admin"), "admin lands on orders");
    await shot(page, "09-admin-orders");
    await page.goto(`${BASE}/pharmacist/orders/${order2}`);
    await page.click("text=Mark as dispatched");
    await page.waitForSelector("text=Mark as delivered");
    ok(await page.isVisible("text=Tracking: TRK"), "dispatch assigns a tracking number");
    await page.goto(`${BASE}/admin/inventory`);
    ok(await page.isVisible("text=(held back)"), "near-expiry batch is held back from sale");
    await page.fill('input[placeholder="LP-2402"]', "CG-7712");
    await page.click("text=Find orders");
    await page.waitForSelector("text=Omeprazole 20 mg gastro-resistant tablets", { state: "attached" });
    ok((await page.locator("form:has-text('Recall lookup') li").count()) >= 1, "recall lookup finds orders that received lot CG-7712");
    await shot(page, "10-admin-inventory");
    await page.goto(`${BASE}/admin/audit`);
    for (const a of ["prescription.upload", "prescription.view", "patient.view", "order.reject", "order.approve"])
      ok(await page.isVisible(`td:text-is("${a}")`), `audit log records ${a}`);
    await ctx.close();
  }

  // 8. Stock was released on reject: amoxicillin back to 60
  {
    const { ctx, page } = await session("admin@demo.test");
    await page.goto(`${BASE}/admin/inventory`);
    const row = page.locator("tr", { hasText: "AM-4410" });
    ok((await row.locator("input").inputValue()) === "60", "rejected order's stock went back on the shelf");
    await ctx.close();
  }
} catch (e) {
  failures++;
  console.error("ERROR", e.message);
} finally {
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
}
