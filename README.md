# Drug Consult Pharmacy, online store (demo)

A working demo of the online store for Drug Consult Pharmacy, 6 Gbaja, Randle, Surulere, Lagos (opposite St Anthony Catholic Church). Customers pay with Paystack; prescription and pharmacist-check orders are reviewed by a pharmacist before they are packed, and refunded in full if they cannot be approved. Prices are in Naira.

Demo only: no real medicines, no real payments. Not for production use without the work listed under "Before going live".

## Run it

You need Postgres. The quickest local one is Docker:

```bash
docker run -d --name pharmacy-db -e POSTGRES_USER=pharmacy -e POSTGRES_PASSWORD=pharmacy -e POSTGRES_DB=pharmacy -p 5432:5432 postgres:16
```

Then:

```bash
npm install
cp .env.example .env        # then set AUTH_SECRET to a long random string
npm run db:setup            # applies migrations and loads the demo data
npm run dev                 # http://localhost:3000
```

`npm run db:reset` wipes the database and reloads the demo data.

Demo accounts, password `demo1234`:

| Role | Email |
|---|---|
| Customer (allergic to penicillin) | customer@demo.test |
| Pharmacist | pharmacist@demo.test |
| Admin | admin@demo.test |

Out of the box, payments run in demo mode: use card `4242 4242 4242 4242`, any future expiry, any CVC. To take test payments through Paystack, see [Paystack payments](#paystack-payments).

## What it does

**Customers**
- Browse 72 example products in 15 categories, with filters, sorting and paging. Search matches each word and common brand names (Panadol, Coartem, Ventolin and others find their generic). Products are marked over the counter, pharmacist check (P) or prescription only (Rx), and show a demo NAFDAC number.
- Rx items: upload a prescription (PDF, JPG, PNG up to 5 MB, checked by file contents), prescriber name and date. Prescriptions older than 6 months are refused.
- P and Rx items: answer health questions (who it's for, pregnancy, other medicines, conditions, allergies).
- Per-product order limits, 18+ age check at sign-up, Nigerian mobile number check, delivery to 5 states. Chilled medicines (insulin) only go to Lagos addresses.
- Pay at checkout through Paystack (or the demo card). If the pharmacist rejects the order, or the customer cancels before review, the payment is refunded in full.
- Order page with progress, pharmacist's note, cancel while waiting.

**Pharmacists**
- Review queue, oldest first, with wait time.
- Review page: patient details, health answers, prescription image, batches, and automatic warnings (allergy matches, NSAID + anticoagulant, two sedating medicines, duplicate paracetamol, pregnancy, child).
- Approve is blocked until warnings are acknowledged. Reject requires a reason the patient sees, refunds the payment and puts the stock back.

**Admin**
- Orders by status, dispatch (tracking number) and delivery.
- Stock by batch with expiry. Sells first-expiry-first-out, holds back batches within 30 days of expiry, receive stock, adjust counts.
- Recall lookup: every order that received a given lot.
- Audit log of every view of patient data and every decision.

**Privacy and security**
- Prescription files are stored in the database, never at a public URL, and served only to the patient and pharmacy staff, never cached. Large phone photos are shrunk in the browser before upload.
- Signed, httpOnly session cookie. Role checks in middleware and in every server action.
- No health data in the browser's storage or in URLs. The basket stores product ids only.
- Security headers. Passwords hashed with bcrypt.
- Privacy policy and terms of sale pages, with sections that need a lawyer marked.

## Paystack payments

1. In the Paystack dashboard, open Settings > API Keys & Webhooks and copy the **test** secret key (`sk_test_...`).
2. In `.env`, set:
   ```
   PAYMENT_PROVIDER="paystack"
   PAYSTACK_SECRET_KEY="sk_test_..."
   APP_URL="http://localhost:3000"
   ```
3. Restart the app. Checkout now sends customers to Paystack's page. Pay with Paystack's test card `4084 0840 8408 4081`, CVV `408`, any future expiry. Paystack's docs list more test cards under Test Payments.
4. For webhooks, Paystack must reach your site. Set the webhook URL in the same dashboard page to `https://YOUR-SITE/api/paystack/webhook`. On your own computer, a tunnel such as ngrok gives you a public address. The store also confirms payments when the customer returns from Paystack, so webhooks are a backup, not a requirement.

How it works:
- Payment is taken at checkout. Standard Paystack accounts cannot hold a payment and charge it later, so rejected or cancelled orders are refunded through the Paystack Refund API.
- Every payment is verified with Paystack before the order is accepted: status, amount in kobo and currency. A payment for the wrong amount is not accepted and is logged as `payment.mismatch` for staff to refund by hand.
- Webhooks must carry a valid `x-paystack-signature` (HMAC-SHA512 of the body with your secret key). Repeated webhooks change nothing.
- Unpaid orders keep their stock for 30 minutes, then are cancelled. Paystack is checked first, in case a payment arrived without a webhook.
- If a refund fails, the order stays as it was and the pharmacist sees why.
- Card details never reach this server. Only the last 4 digits, sent by Paystack, are stored.

## Tests

With the app running on port 3000 and a fresh seed:

```bash
npm run db:reset && node e2e/flow.mjs
```

41 browser checks cover the full flow in demo mode: ordering, declined card, fake file, access control, allergy warning, reject, approve, dispatch, recall and audit.

The Paystack flow is tested against a local stand-in for Paystack's API and checkout page (`e2e/mock-paystack.mjs`), so no keys are needed. Start the app in Paystack mode on port 3001:

```bash
PAYMENT_PROVIDER=paystack PAYSTACK_SECRET_KEY=sk_test_mock PAYSTACK_BASE_URL=http://localhost:4010 APP_URL=http://localhost:3001 PORT=3001 npm start
```

Then run:

```bash
node e2e/paystack.mjs
```

30 checks: payment and verification, signed and forged webhooks, refund on rejection and on cancellation, failed refund, abandoned payment and retry, wrong amount, Paystack down, and unpaid orders expiring. Screenshots go to `docs/screenshots/`.

## Deploy on Vercel

The app is ready for Vercel with a Postgres database (Neon, available free inside Vercel).

1. In Vercel, **Add New Project** and import `AdeShaq/pharmacy-demo` from GitHub.
2. In the project, open **Storage**, create a **Neon Postgres** database and connect it. Vercel adds `DATABASE_URL` (pooled, used by the site) and `DATABASE_URL_UNPOOLED` (direct, used for migrations). Nothing to copy by hand.
3. Add these environment variables:

   | Name | Value |
   |---|---|
   | `AUTH_SECRET` | a long random string, for example from `openssl rand -hex 32` |
   | `APP_URL` | the site address, for example `https://pharmacy-demo.vercel.app` |
   | `PAYMENT_PROVIDER` | `demo`, or `paystack` once you add `PAYSTACK_SECRET_KEY` |
   | `NEXT_PUBLIC_STORE_NAME` | `Drug Consult Pharmacy` |
   | `NEXT_PUBLIC_CURRENCY` | `NGN` |
   | `NEXT_PUBLIC_LOCALE` | `en-NG` |

4. Deploy. The build runs `npm run vercel-build`: it applies database migrations, loads the demo catalogue **only if the database is empty**, then builds the site. Redeploys never wipe products, customers or orders.

Limits on Vercel: requests are capped at 4.5 MB, so prescription uploads are limited to 4 MB, and photos are shrunk in the browser first.

## Business details

Name, address, landmark and the Google Maps link live in `src/lib/business.ts`. These are still empty and are hidden on the site until you fill them in:

- phone and WhatsApp number
- email address
- opening hours
- Pharmacy Council of Nigeria premises licence number
- superintendent pharmacist's name

Also confirm the delivery states, times and fee (`src/lib/rules.ts` and `src/app/delivery/page.tsx`).

The example catalogue is in `prisma/catalog.ts`: replace it with your real stock, brands and prices.

## Accessibility check

With the app running on port 3000: `node e2e/a11y.mjs` scans 14 pages at desktop and phone width with axe-core (WCAG 2.2 AA rules).

## Configure

`.env`: `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_CURRENCY` (default `NGN`), `NEXT_PUBLIC_LOCALE` (default `en-NG`), `DATABASE_URL`, `AUTH_SECRET`, `PAYMENT_PROVIDER`, `PAYSTACK_SECRET_KEY`, `APP_URL`.

Prices are stored in kobo. Delivery fee, free-delivery threshold, delivery states and chilled-delivery states are in `src/lib/rules.ts`.

## Before going live in Nigeria

- Premises registration with the Pharmacy Council of Nigeria (PCN) and a superintendent pharmacist. Confirm PCN's current requirements for selling online, and show the real licence number.
- Real NAFDAC registration numbers on every product listing.
- Nigeria Data Protection Act 2023: appoint a Data Protection Officer, and check whether you must register with the Nigeria Data Protection Commission (NDPC). Health data is sensitive personal data.
- Switch Paystack to your live secret key, set `APP_URL` to your real domain and set the live webhook URL. Run the unpaid-order expiry on a schedule (it currently runs when orders are placed and when staff open the queue).
- A courier with cold-chain delivery for insulin.
- Remove or change the three demo accounts (password `demo1234`) and the demo banner in `src/components/SiteHeader.tsx`, and allow search indexing in `src/app/layout.tsx`.
- For high volumes of prescriptions, move files from the database to private object storage.
- A clinical drug-interaction database instead of the demo rules in `src/lib/rules.ts`.
- Rate limiting, password reset, email verification, 2FA for staff.
- A Nigerian lawyer to review the privacy policy and terms (every section marked "Needs legal review").
