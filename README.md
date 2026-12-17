# Linden Pharmacy — online pharmacy demo

A working demo of a pharmacy e-commerce store for Nigeria. Prescription and pharmacist-check medicines are held for a pharmacist's review before the card is charged. Prices are in Naira, and it delivers to Lagos, FCT Abuja, Ogun, Oyo and Rivers.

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
- Browse and search 18 products, including malaria tests and treatment, marked as over the counter, pharmacist check (P), or prescription only (Rx). Each shows a demo NAFDAC number.
- Rx items: upload a prescription (PDF, JPG, PNG up to 5 MB, checked by file contents), prescriber name and date. Prescriptions older than 6 months are refused.
- P and Rx items: answer health questions (who it's for, pregnancy, other medicines, conditions, allergies).
- Per-product order limits, 18+ age check at sign-up, Nigerian mobile number check, delivery to 5 states. Chilled medicines (insulin) only go to Lagos and FCT Abuja.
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

39 browser checks cover the full flow: ordering, declined card, fake file, access control, allergy warning, reject, approve, dispatch, recall and audit. Screenshots go to `docs/screenshots/`.

## Configure

`.env`: `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_CURRENCY` (default `NGN`), `NEXT_PUBLIC_LOCALE` (default `en-NG`), `DATABASE_URL`, `AUTH_SECRET`.

Prices are stored in kobo. Delivery fee, free-delivery threshold, delivery states and chilled-delivery states are in `src/lib/rules.ts`.

## Before going live in Nigeria

- Premises registration with the Pharmacy Council of Nigeria (PCN) and a superintendent pharmacist. Confirm PCN's current requirements for selling online, and show the real licence number.
- Real NAFDAC registration numbers on every product listing.
- Nigeria Data Protection Act 2023: appoint a Data Protection Officer, and check whether you must register with the Nigeria Data Protection Commission (NDPC). Health data is sensitive personal data.
- A real payment provider such as Paystack or Flutterwave, confirmed through webhooks. Check whether your account can hold a card payment and capture it later. If not, charge at checkout and refund automatically when the pharmacist rejects.
- A courier with cold-chain delivery for insulin.
- Postgres instead of SQLite. Private object storage for prescriptions, encrypted at rest.
- A clinical drug-interaction database instead of the demo rules in `src/lib/rules.ts`.
- Rate limiting, password reset, email verification, 2FA for staff.
- A Nigerian lawyer to review the privacy policy and terms (every section marked "Needs legal review").
