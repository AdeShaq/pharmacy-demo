import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { products } from "./catalog";

const db = new PrismaClient();

const inDays = (n: number) => new Date(Date.now() + n * 864e5);

/** Two batches per product unless the catalogue pins specific ones (tests rely on a few lot numbers). */
function defaultBatches(slug: string, i: number): [string, number, number][] {
  const prefix = slug.replace(/[^a-z]/g, "").slice(0, 2).toUpperCase();
  return [
    [`${prefix}-${String(1000 + i * 7).slice(-4)}`, 200 + ((i * 37) % 240), 20 + ((i * 13) % 40)],
    [`${prefix}-${String(5000 + i * 11).slice(-4)}`, 500 + ((i * 53) % 300), 30 + ((i * 17) % 90)],
  ];
}

/** Wipes every table and loads the demo catalogue and accounts. Only for development and tests. */
export async function seed() {
  await db.auditLog.deleteMany();
  await db.prescription.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.batch.deleteMany();
  await db.product.deleteMany();
  await db.user.deleteMany();

  const hash = await bcrypt.hash("demo1234", 10);
  await db.user.createMany({
    data: [
      { email: "customer@demo.test", name: "Sam Okafor", role: "CUSTOMER", passwordHash: hash, phone: "08030000001", dateOfBirth: "1990-04-12", allergies: "Penicillin" },
      { email: "pharmacist@demo.test", name: "Demo Pharmacist", role: "PHARMACIST", passwordHash: hash },
      { email: "admin@demo.test", name: "Store Admin", role: "ADMIN", passwordHash: hash },
    ],
  });

  for (const [i, p] of products.entries()) {
    const { batches, naira, wasNaira, ...rest } = p;
    await db.product.create({
      data: {
        ...rest,
        priceCents: naira * 100, // prices are stored in kobo
        wasPriceCents: wasNaira ? wasNaira * 100 : null,
        nafdacNo: `DEMO-A4-${String(i + 1).padStart(4, "0")}`,
        batches: { create: (batches ?? defaultBatches(p.slug, i)).map(([lotNumber, days, quantity]) => ({ lotNumber, expiresAt: inDays(days), quantity })) },
      },
    });
  }
  const cats = new Set(products.map((p) => p.category)).size;
  console.log(`Seeded ${products.length} products in ${cats} categories and 3 demo users (password: demo1234)`);
}

export { db };

// Run directly (npx tsx prisma/seed.ts): reset the database to the demo data.
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts")) {
  seed().finally(() => db.$disconnect());
}
