# Go-live guide: Drug Consult Pharmacy

This guide takes the demo at https://pharmacy-demo-eight.vercel.app and turns it into a live store. You can follow it without a developer. Do the parts **in order**: Part 1 protects everything that comes after it.

Total time: about 1 working day of your own time, plus 2 to 10 working days waiting for Paystack to approve the business.

---

## What the demo does NOT have yet (read this first)

| Missing | What you do instead (this guide) | Long-term fix |
|---|---|---|
| A screen to add, edit or remove products | Edit the products in the Neon database's table editor (Part 6) | Hire a developer to build an "Admin → Products" page |
| Product photos | Each product shows a drawn pack in the colour you choose | Developer adds photo upload |
| A screen to create staff accounts | Staff sign up normally, then you change their role in Neon (Part 5) | Developer adds "Admin → Staff" |
| Email or SMS to customers | Customers check "My orders" on the site; you phone them | Developer adds email (e.g. Resend) or SMS (e.g. Termii) |

Everything else needed to take real orders works: sign-up, basket, checkout, Paystack payment, prescription upload, pharmacist review, automatic refund on rejection, stock with batches and expiry dates, dispatch, and an audit log.

---

## The accounts and where things live

| What | Where | Log in at |
|---|---|---|
| The code | GitHub repository `AdeShaq/pharmacy-demo` | https://github.com |
| The website (hosting) | Vercel project `pharmacy-demo`, team "Xeno's projects" | https://vercel.com |
| The database (products, customers, orders) | Neon, connected through Vercel | Vercel → project → **Storage** tab → the database → **Open in Neon** |
| Payments | The pharmacy's own Paystack account | https://dashboard.paystack.com |

How a change goes live: when a file in GitHub changes, Vercel rebuilds the site by itself. It takes about 2 minutes. You see progress in Vercel → project → **Deployments**.

How to edit a file without a developer:

1. Open https://github.com/AdeShaq/pharmacy-demo
2. Click through the folders to the file, e.g. `src` → `lib` → `business.ts`
3. Click the **pencil icon** (Edit this file), top right of the file
4. Make the change
5. Click **Commit changes…** → **Commit changes**
6. Wait 2 minutes, then reload the website

If a deployment turns red ("Error") in Vercel, open it, read the last red lines, then undo your edit in GitHub the same way. The previous version stays live until a new one succeeds, so customers never see a broken site.

---

## Part 1. Check the build setting (2 minutes)

The site's build no longer loads demo data, so clearing the database (Part 5) is safe. Confirm Vercel uses that build:

1. Vercel → project `pharmacy-demo` → **Settings** → **Build and Deployment**
2. **Build Command** must be `npm run vercel-build` (Override off, or set to exactly that)

`npm run vercel-build` now only applies database updates and builds the site. It never adds or deletes data.

---

## Part 2. Fill in the business details (15 minutes)

1. In GitHub, open `src/lib/business.ts` and click the pencil
2. Fill in the empty values between the quotes:
   - `phone: "0803 000 0000"`
   - `whatsapp: "2348030000000"` (234, then the number without the first 0, no spaces, no +)
   - `email: "orders@yourdomain.com"`
   - `hours: [["Monday to Saturday", "8am to 9pm"], ["Sunday", "12pm to 6pm"]]`
   - `pcnLicence: "…"` (Pharmacy Council of Nigeria premises licence number)
   - `superintendent: "Pharm. Full Name"`
3. Commit changes

Empty values stay hidden on the site, so nothing breaks if one is missing.

Delivery fee, free-delivery threshold and delivery states are in `src/lib/rules.ts`:

- `DELIVERY_CENTS = 2_500_00` means ₦2,500. The last two digits are kobo: ₦3,000 is `3_000_00`.
- `FREE_DELIVERY_FROM_CENTS = 30_000_00` means free delivery from ₦30,000.
- `DELIVERY_STATES = [...]` is the list of states you deliver to.
- `COLD_CHAIN_STATES = ["Lagos"]` is where chilled items (insulin) can go.

---

## Part 3. Paystack (about 1 hour of work, then 2 to 10 days waiting)

### 3a. Create and activate the pharmacy's Paystack account

The account must belong to the pharmacy (the client), not to you, because the money settles into its bank account.

1. Go to https://paystack.com → **Create a free account**. Use the pharmacy's email.
2. In the dashboard, open **Activate Business** (shown on the Get Started page) and submit:
   - Business type and CAC registration documents
   - Director's details, BVN and a valid ID
   - The pharmacy's settlement bank account
   - Website: the store's address (the Vercel link, or your domain from Part 8)
3. Wait for approval email. Paystack reviews pharmacies more closely: if they ask, send the **PCN premises licence** and the superintendent pharmacist's details.

You can do 3b and 3c while you wait, using **Test mode**.

### 3b. Connect Paystack in TEST mode (20 minutes)

1. Paystack dashboard: switch the toggle at the top to **Test Mode**
2. **Settings** → **API Keys & Webhooks**
3. Copy the **Test Secret Key** (starts with `sk_test_`). Never paste it in chat, email or GitHub.
4. On the same page, set:
   - **Test Callback URL**: `https://YOUR-SITE/api/paystack/callback`
   - **Test Webhook URL**: `https://YOUR-SITE/api/paystack/webhook`

   `YOUR-SITE` is `pharmacy-demo-eight.vercel.app` until you have your own domain.
5. Click **Save changes**
6. Vercel → project → **Settings** → **Environment Variables**. Add or edit these, for **Production**:
   - `PAYMENT_PROVIDER` = `paystack`
   - `PAYSTACK_SECRET_KEY` = the `sk_test_…` key (tick **Sensitive**)
   - `APP_URL` = `https://YOUR-SITE` (no slash at the end)
7. Vercel → **Deployments** → the top one → **⋯** menu → **Redeploy**. Environment variables only apply after a redeploy.

### 3c. Test a full order (15 minutes)

1. On the site, add a product to the basket and check out
2. You are sent to Paystack's page. Pay with Paystack's test card: **4084 0840 8408 4081**, expiry any future date, CVV **408**, PIN **0000**, OTP **123456**
3. You return to the site with the order marked **Paid**
4. Sign in as an admin or pharmacist (Part 5), open the order, **reject** it
5. In Paystack (Test Mode) → **Refunds**: a refund for that payment appears

Done when: paid order shows on the site, and the rejection created a refund in Paystack.

### 3d. Switch to LIVE (10 minutes, only after Paystack approves you)

1. Paystack: switch the toggle to **Live Mode**
2. **Settings** → **API Keys & Webhooks** → copy the **Live Secret Key** (`sk_live_…`)
3. Set the **Live Callback URL** and **Live Webhook URL** exactly as in 3b, step 4. Save.
4. Vercel → Environment Variables → edit `PAYSTACK_SECRET_KEY` → paste the `sk_live_…` key → Save
5. Redeploy (as in 3b, step 7)
6. Buy one cheap item with a real card, then reject it to confirm the real refund works

Refunds come out of the Paystack balance. Keep some money in the balance, or a refund can fail. Paystack takes a few working days to return refunds to the customer.

---

## Part 4. Remove the demo wording (15 minutes)

Do this on launch day, after Parts 1 to 3. Edit each file in GitHub as above.

1. `src/components/SiteHeader.tsx`: delete these 3 lines (around line 35):
   ```
   <p className="bg-amber-wash px-4 py-1 text-center text-[0.8125rem] text-[#5c4700]">
     Demo website: products and prices are examples. Nothing is sold or delivered, and no card is charged.
   </p>
   ```
2. `src/app/login/page.tsx`: delete the demo accounts box. Replace everything from `footer={` up to and including the line `}>` that follows `</div>` with just `>`. The line should read:
   ```
   <AuthCard title="Sign in" intro={<>New to Drug Consult? <Link className="link font-semibold" href={`/register${q}`}>Create an account</Link></>}>
   ```
3. `src/app/layout.tsx`: change
   `robots: { index: false, follow: false },`
   to
   `robots: { index: true, follow: true },`
   so Google can list the store.
4. `src/components/LegalPage.tsx`: delete the yellow note (the `<p className="mt-6 rounded-lg border-2 …">` paragraph, 3 lines) **only after a lawyer has reviewed** the Privacy and Terms pages (Part 9).

The "Demo payment, use card 4242…" text in checkout disappears by itself once `PAYMENT_PROVIDER` is `paystack`.

---

## Part 5. Clear the demo data and create the real admin (20 minutes)

Only after Part 1 is checked.

### 5a. Delete all demo data

1. Vercel → project → **Storage** → click the Neon database → **Open in Neon**
2. In Neon, left menu → **SQL Editor**
3. Paste and run:
   ```sql
   TRUNCATE "AuditLog", "PrescriptionFile", "Prescription", "OrderItem", "Order", "Batch", "Product", "User" CASCADE;
   ```
   This deletes every demo product, customer (including the `demo1234` accounts), order and log. It cannot be undone.

### 5b. Create the owner's admin account

1. On the website, click **Create account** and sign up with the owner's real email and a strong password
2. Back in Neon **SQL Editor**, run (with that email):
   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'owner@example.com';
   ```
3. On the website, **Sign out**, then **Sign in** again. The account menu now shows **Admin** and **Review queue**.

### 5c. Add each pharmacist

1. The pharmacist signs up on the website themselves
2. Run in Neon:
   ```sql
   UPDATE "User" SET role = 'PHARMACIST' WHERE email = 'pharmacist@example.com';
   ```
3. They sign out and in again

To remove staff access later: same command with `role = 'CUSTOMER'`.

Roles: `CUSTOMER` shops. `PHARMACIST` reviews and approves orders. `ADMIN` does everything, including stock and the audit log.

---

## Part 6. Managing products

### How a product works

- A **product** is the listing: name, price, description, category.
- **Stock** is held in **batches**: each delivery from a supplier is a batch with a lot number, expiry date and quantity. The site sells from the batch that expires first and hides stock within 30 days of expiry.
- A product with no stock shows "Out of stock".

### 6a. Add a product (5 minutes each)

1. Neon → **SQL Editor**
2. Copy this, change the values, run it:
   ```sql
   INSERT INTO "Product" (id, slug, name, brand, "activeIngredient", strength, form, "packSize",
     description, directions, warnings, category, schedule, "priceCents",
     "maxPerOrder", "nafdacNo", "packColor", "packStyle", popularity)
   VALUES (gen_random_uuid()::text,
     'emzor-paracetamol-500',            -- web address: lowercase, dashes, unique
     'Emzor Paracetamol 500 mg tablets', -- name shown in the shop
     'Emzor',                            -- brand
     'Paracetamol', '500 mg', 'Tablets', '96 tablets',
     'Relief from headache, body pain and fever.',
     'Adults: 1 to 2 tablets every 4 to 6 hours. No more than 8 in 24 hours.',
     'Contains paracetamol. Do not take with other paracetamol products.',
     'Pain and fever',                   -- category, exactly as in the list below
     'OTC',                              -- OTC, PHARMACY or PRESCRIPTION
     120000,                             -- price in kobo: ₦1,200 = 120000
     4,                                  -- most a customer can buy at once
     'A4-0000',                          -- NAFDAC number
     '#C1272D',                          -- pack colour (any hex colour)
     'box',                              -- pack drawing
     50);                                -- higher shows first in "Most popular"
   ```
3. Add stock for it (6b). It appears in the shop immediately.

Allowed values:

- **category** (copy exactly): Pain and fever · Malaria · Cough, cold and flu · Stomach and digestion · Vitamins and supplements · Mother and baby · Skin and first aid · Allergy · Diabetes care · Heart and blood pressure · Infections · Breathing and asthma · Sexual health · Eye and ear · Health devices
- **schedule**: `OTC` (anyone can buy) · `PHARMACY` (customer answers health questions, pharmacist approves) · `PRESCRIPTION` (customer must upload a prescription, pharmacist approves)
- **packStyle**: box · bottle · tube · dropper · spray · inhaler · pen · sachet · tub · device · kit · pump
- Chilled item (insulin): add `"coldChain"` to the column list and `true` to the values. It can only be delivered to `COLD_CHAIN_STATES`.

### 6b. Add stock (2 minutes per delivery)

1. On the website, sign in as admin → account menu → **Admin** → **Stock and recalls** tab
2. Under **Receive stock**: pick the product, type the lot number, expiry date and quantity
3. Click the button. Stock is live immediately.

On the same page you can correct a batch's quantity (for breakages or a stock count) and look up a lot number to find which orders received it (recalls).

### 6c. Edit a product (2 minutes)

1. Neon → left menu → **Tables** → **Product**
2. Find the row (use the search/filter), double-click the cell, change it, then **Save changes**

Common edits:

- Price: change `priceCents` (kobo: ₦2,500 = 250000)
- Show an offer: put the old price in `wasPriceCents`, the new price in `priceCents`. Set `wasPriceCents` back to empty (NULL) to end the offer.
- Never change `id`. Changing `slug` changes the product's web address.

### 6d. Remove a product (1 minute)

1. Neon → **Tables** → **Product** → find the row
2. Set `active` to `false` → **Save changes**

It disappears from the shop at once. Do **not** delete the row: past orders point to it. To bring it back, set `active` to `true`.

### 6e. Many products at once (optional, 1 to 2 hours for a full price list)

Neon's SQL Editor runs many `INSERT` lines in one go. Put the supplier price list in a spreadsheet, build one `INSERT` per row with a formula, paste them all, run once. Test with 3 rows first.

---

## Part 7. Daily running of the store

| Who | Where on the site | What |
|---|---|---|
| Pharmacist | Account menu → **Review queue** | Open each order, view the prescription or health answers, **Approve** or **Reject** with a note. Reject refunds the customer automatically. |
| Admin | Account menu → **Admin** | All orders by status. Move approved orders on to packed and dispatched, add the tracking number. |
| Admin | **Admin → Stock and recalls** | Receive deliveries, fix counts, recall lookups. |
| Admin | **Admin → Audit log** | Who viewed or changed what (prescriptions, patient details, approvals). |
| Customer | **My orders** | Status of each order. |

Check the review queue at least twice a day: customers have already paid.

---

## Part 8. Your own domain (30 minutes, plus up to 24 hours for DNS)

1. Buy a domain (e.g. `drugconsult.ng` from a Nigerian registrar, or `.com` from Namecheap)
2. Vercel → project → **Settings** → **Domains** → **Add** → type the domain → **Add**
3. Vercel shows 1 or 2 DNS records. In the registrar's DNS settings, add exactly those records
4. Wait until Vercel shows **Valid Configuration**
5. Update everything that holds the old address:
   - Vercel Environment Variable `APP_URL` → `https://yourdomain` → Redeploy
   - Paystack → Settings → API Keys & Webhooks → **Live** and **Test** Callback and Webhook URLs → `https://yourdomain/api/paystack/callback` and `/webhook`

---

## Part 9. Legal and compliance (outside the website, start now)

1. **PCN**: the premises must hold a valid Pharmacy Council of Nigeria licence, and PCN rules apply to selling medicines online. Ask PCN what they require for an online pharmacy before launch.
2. **NAFDAC**: list only NAFDAC-registered products, with their numbers (`nafdacNo`).
3. **Data protection (NDPA 2023)**: the store holds health data (allergies, prescriptions). Have a lawyer review `/privacy` and `/terms`; those pages mark the parts that need review. Register with the NDPC if they require it for your size.
4. **Prescription-only medicines**: only a pharmacist account should approve them. Do not give PHARMACIST role to non-pharmacists.

---

## Part 10. Launch-day checklist (30 minutes)

Tick each one on the live site:

- [ ] Part 1 build command checked
- [ ] Demo banner gone, login page has no demo accounts
- [ ] Business phone, WhatsApp, hours, PCN licence show in the footer and Contact page
- [ ] Every real product shows, with the right price and stock
- [ ] Sign up as a new customer works
- [ ] A real card payment goes through and the order shows as Paid
- [ ] Pharmacist rejection refunds the payment in Paystack
- [ ] Prescription upload shows in the review queue
- [ ] Domain works with `https://`
- [ ] Paystack Live webhook and callback URLs use the final domain

---

## If something goes wrong

| Problem | Cause | Fix |
|---|---|---|
| Checkout says "Payments are not set up" | `PAYSTACK_SECRET_KEY` missing | Add it in Vercel, then Redeploy |
| Paid on Paystack but order not Paid | Webhook/Callback URL wrong, or `APP_URL` wrong | Check Part 3b step 4 and `APP_URL`, Redeploy |
| Deployment shows "Error" | The last GitHub edit broke the code | Undo that edit in GitHub; the old version stays live meanwhile |
| Product not showing | `active` is false, no stock, or category typed wrong | Fix in Neon → Tables → Product, add stock |
| Staff can't see Admin | Role not changed, or they didn't sign out and in | Part 5b/5c |
| Refund failed | Paystack balance too low | Top up the Paystack balance, then refund from the Paystack dashboard |

Keys and passwords: never put `PAYSTACK_SECRET_KEY`, `AUTH_SECRET` or database passwords in GitHub, chat or email. They live only in Vercel → Environment Variables.
