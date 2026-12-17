// Runs during the Vercel build. Loads the demo catalogue only into an empty database,
// so a redeploy never wipes real products, customers or orders.
import { db, seed } from "./seed";

async function main() {
  const products = await db.product.count();
  if (products > 0) {
    console.log(`Database already has ${products} products: demo data not loaded.`);
    return;
  }
  await seed();
}

main().finally(() => db.$disconnect());
