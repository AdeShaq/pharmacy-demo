# Drug Consult Pharmacy: online store (demo)

**A working demo of an online pharmacy where a pharmacist checks every order before it leaves the shop.**

Drug Consult is a community pharmacy on Gbaja, Randle, in Surulere, Lagos. This demo shows what its online store could be. Customers shop everyday medicines or upload a prescription, pay at checkout, and get their order delivered. Anything that needs a professional eye is reviewed by a pharmacist first, and refunded in full if it can't be approved.

**Live demo:** [pharmacy-demo-eight.vercel.app](https://pharmacy-demo-eight.vercel.app) · **Status:** demo. Products and prices are examples. Nothing is sold or delivered and no card is charged.

![Home](docs/screenshots/01-home.png)

## What it does

**For customers**
- Browse 72 example products in 15 categories, with filters and sorting. Search understands brand names, so "Panadol" finds paracetamol.
- Every product is clearly marked: over the counter, pharmacist check, or prescription only.
- Upload a prescription (photo or PDF) for prescription medicines. Out-of-date prescriptions are refused.
- Answer a few health questions for medicines that need a pharmacist's check.
- Pay at checkout. A rejected or cancelled order is refunded in full.
- Follow the order from placed to pharmacist-checked, packed, on its way and delivered.
- Delivery to five states, with chilled medicines such as insulin kept to Lagos.

**For pharmacists**
- A review queue, oldest first, showing how long each order has waited.
- Each review shows the patient's details, health answers and prescription, with automatic safety warnings: allergy matches, risky combinations (for example a blood thinner with ibuprofen), duplicate paracetamol, pregnancy and children.
- An order can't be approved until every warning is acknowledged. A rejection needs a note the patient can read.

**For the shop**
- Orders by status, dispatch with tracking, and delivery.
- Stock tracked by batch and expiry date. The batch that expires first is sold first, and nearly expired stock is held back.
- Recall lookup: find every order that received a given batch.
- An audit trail of every look at patient data and every decision.

**Privacy built in**
- Prescriptions are never at a public link and are shown only to the patient and pharmacy staff.
- No health information is kept in the browser or in web addresses.

| Shop | Prescription-only product |
| --- | --- |
| ![Shop](docs/screenshots/02-shop-prescription.png) | ![Product](docs/screenshots/03-product.png) |

| Checkout with health questions | Order placed |
| --- | --- |
| ![Checkout](docs/screenshots/05-checkout.png) | ![Order placed](docs/screenshots/06-order-placed.png) |

| Pharmacist review, with a safety warning | Not approved, refunded in full |
| --- | --- |
| ![Pharmacist review](docs/screenshots/07-pharmacist-review.png) | ![Order rejected](docs/screenshots/08-order-rejected.png) |

| Shop orders | Stock and recalls |
| --- | --- |
| ![Admin orders](docs/screenshots/09-admin-orders.png) | ![Inventory](docs/screenshots/10-admin-inventory.png) |

On a phone:

![Home on a phone](docs/screenshots/04-home-mobile.png)

## Try it

Open the live demo and sign in with the demo customer account shown on the sign-in page. Pay with the demo card shown at checkout.

## Built with

Next.js, React, TypeScript and Postgres, with Paystack for payments.

## Rights

© Shadrach Adejare ([XENODESIGNS](https://xenodesigns-portfolio.vercel.app)). All rights reserved.

This repository is shared so the work can be seen. It is not open source: the code, design and content may not be copied, modified, redistributed or deployed, in whole or in part, without written permission. For enquiries, email xenodesigns1@gmail.com.
