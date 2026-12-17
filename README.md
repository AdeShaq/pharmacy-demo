# Linden Pharmacy — online pharmacy demo

A working demo of a pharmacy e-commerce store. Prescription and pharmacist-check medicines are held for a pharmacist's review before the card is charged.

Demo only: no real medicines, no real payments. Not for production use without the work listed under "Before going live".

## Run it

```bash
npm install
cp .env.example .env        # then set AUTH_SECRET to a long random string
npm run db:setup            # creates the SQLite database and demo data
npm run dev                 # http://localhost:3000
```

Demo accounts, password `demo1234`:

| Role | Email |
|---|---|
| Customer (allergic to penicillin) | customer@demo.test |
| Pharmacist | pharmacist@demo.test |
| Admin | admin@demo.test |

Test card: `4242 4242 4242 4242`, any future expiry, any CVC. Any other card is declined.

## What it does

**Customers**
- Browse and search 16 products, marked as over the counter, pharmacist check (P), or prescription only (Rx).
- Rx items: upload a prescription (PDF, JPG, PNG up to 5 MB, checked by file contents), prescriber name and date. Prescriptions older than 6 months are refused.
- P and Rx items: answer health questions (who it's for, pregnancy, other medicines, conditions, allergies).
- Per-product order limits, 18+ age check at sign-up, delivery regions.
- Card is held at checkout and only charged after approval. Over-the-counter-only orders are charged and approved at once.
- Order page with progress, pharmacist's note, cancel while waiting.

**Pharmacists**
- Review queue, oldest first, with wait time.
- Review page: patient details, health answers, prescription image, batches, and automatic warnings (allergy matches, NSAID + anticoagulant, two sedating medicines, duplicate paracetamol, pregnancy, child).
- Approve is blocked until warnings are acknowledged. Reject requires a reason the patient sees, and releases stock and the card hold.

**Admin**
- Orders by status, dispatch (tracking number) and delivery.
- Stock by batch with expiry. Sells first-expiry-first-out, holds back batches within 30 days of expiry, receive stock, adjust counts.
- Recall lookup: every order that received a given lot.
- Audit log of every view of patient data and every decision.

**Privacy and security**
- Prescription files are stored outside the public folder, served only to the owner and staff, never cached.
- Signed, httpOnly session cookie. Role checks in middleware and in every server action.
- No health data in the browser's storage or in URLs. The basket stores product ids only.
- Security headers. Passwords hashed with bcrypt.
- Privacy policy and terms of sale pages, with sections that need a lawyer marked.

## Tests

With the app running on port 3000 and a fresh seed:

```bash
npx tsx prisma/seed.ts && node e2e/flow.mjs
```

34 browser checks cover the full flow: ordering, declined card, fake file, access control, allergy warning, reject, approve, dispatch, recall and audit. Screenshots go to `docs/screenshots/`.

## Configure

`.env`: `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_CURRENCY` (ISO code such as `NGN`, `GBP`, `USD`), `DATABASE_URL`, `AUTH_SECRET`.

## Before going live

- A pharmacy licence and registration with your regulator, and their logo or number on the site.
- A real payment provider (Stripe, Paystack, Flutterwave…) with authorise-then-capture, confirmed through webhooks.
- Postgres instead of SQLite. Private object storage for prescriptions, encrypted at rest.
- A clinical drug-interaction database instead of the demo rules in `src/lib/rules.ts`.
- Rate limiting, password reset, email verification, 2FA for staff.
- Legal review of the privacy policy and terms.
