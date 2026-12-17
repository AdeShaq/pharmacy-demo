import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const day = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * day);

type P = {
  slug: string; name: string; brand: string; activeIngredient: string; strength: string;
  form: string; packSize: string; category: string; schedule: "OTC" | "PHARMACY" | "PRESCRIPTION";
  priceCents: number; maxPerOrder?: number; coldChain?: boolean; interactionTags?: string;
  packColor: string; description: string; directions: string; warnings: string;
  batches: [string, number, number][]; // lot, days to expiry, qty
};

const products: P[] = [
  {
    slug: "paracetamol-500", name: "Paracetamol 500 mg tablets", brand: "Linden", activeIngredient: "Paracetamol",
    strength: "500 mg", form: "Tablets", packSize: "16 tablets", category: "Pain and fever", schedule: "OTC",
    priceCents: 350, maxPerOrder: 2, interactionTags: "paracetamol", packColor: "#2B5DA8",
    description: "Relief from headache, toothache, period pain and fever.",
    directions: "Adults and children over 12: 1–2 tablets every 4–6 hours. No more than 8 tablets in 24 hours.",
    warnings: "Contains paracetamol. Do not take with other paracetamol products. Seek advice if symptoms last more than 3 days.",
    batches: [["LP-2311", 40, 30], ["LP-2402", 400, 120]],
  },
  {
    slug: "ibuprofen-200", name: "Ibuprofen 200 mg tablets", brand: "Linden", activeIngredient: "Ibuprofen",
    strength: "200 mg", form: "Tablets", packSize: "24 tablets", category: "Pain and fever", schedule: "OTC",
    priceCents: 420, maxPerOrder: 2, interactionTags: "nsaid", packColor: "#B3261E",
    description: "Anti-inflammatory pain relief for back pain, muscle aches and swelling.",
    directions: "Adults: 1–2 tablets with food up to 3 times a day. Leave 4 hours between doses.",
    warnings: "Not suitable if you have stomach ulcers, asthma made worse by ibuprofen, or are over 30 weeks pregnant.",
    batches: [["IB-2310", 300, 80]],
  },
  {
    slug: "loratadine-10", name: "Loratadine 10 mg allergy tablets", brand: "Clearday", activeIngredient: "Loratadine",
    strength: "10 mg", form: "Tablets", packSize: "30 tablets", category: "Allergy", schedule: "OTC",
    priceCents: 690, packColor: "#6A4C93",
    description: "Non-drowsy, once-a-day relief from hay fever and skin allergies.",
    directions: "Adults and children over 12: one tablet once a day.",
    warnings: "Speak to a pharmacist if you have liver problems.",
    batches: [["CD-0412", 520, 60]],
  },
  {
    slug: "oral-rehydration-salts", name: "Oral rehydration salts, lemon", brand: "Hydra+", activeIngredient: "Glucose, sodium chloride, potassium chloride",
    strength: "4.1 g sachet", form: "Powder sachets", packSize: "20 sachets", category: "Digestive health", schedule: "OTC",
    priceCents: 560, packColor: "#E0A100",
    description: "Replaces fluids and salts lost through diarrhoea or vomiting.",
    directions: "Dissolve one sachet in 200 ml of drinking water. Take after each loose stool.",
    warnings: "If diarrhoea lasts more than 48 hours in adults (24 hours in children), see a doctor.",
    batches: [["HY-1188", 700, 100]],
  },
  {
    slug: "vitamin-d3-1000", name: "Vitamin D3 1000 IU softgels", brand: "Sunlit", activeIngredient: "Colecalciferol",
    strength: "1000 IU", form: "Softgels", packSize: "90 softgels", category: "Vitamins", schedule: "OTC",
    priceCents: 899, packColor: "#D9822B",
    description: "Supports normal bones, teeth and immune function.",
    directions: "One softgel a day with food.",
    warnings: "Do not exceed the stated dose. Food supplements are not a substitute for a varied diet.",
    batches: [["SL-3340", 600, 150]],
  },
  {
    slug: "digital-thermometer", name: "Digital thermometer, flexible tip", brand: "Readwell", activeIngredient: "Device",
    strength: "10 second reading", form: "Device", packSize: "1 thermometer", category: "Devices", schedule: "OTC",
    priceCents: 1250, packColor: "#3D5A80",
    description: "Oral, underarm or rectal use. Fever alarm and memory of last reading.",
    directions: "Clean the tip before and after use. Press the button and wait for the beep.",
    warnings: "Keep away from children. Contains a button battery.",
    batches: [["RW-0007", 1800, 40]],
  },
  {
    slug: "hand-sanitiser-70", name: "Hand sanitiser gel 70% alcohol", brand: "Linden", activeIngredient: "Ethanol",
    strength: "70%", form: "Gel", packSize: "250 ml", category: "First aid", schedule: "OTC",
    priceCents: 399, packColor: "#2A9D8F",
    description: "Kills 99.9% of germs without water.",
    directions: "Rub a small amount into hands until dry.",
    warnings: "Flammable. For external use only.",
    batches: [["LH-9081", 900, 200]],
  },
  {
    slug: "antiseptic-plasters", name: "Washproof plasters, assorted", brand: "Patchwork", activeIngredient: "Device",
    strength: "Assorted sizes", form: "Plasters", packSize: "40 plasters", category: "First aid", schedule: "OTC",
    priceCents: 299, packColor: "#C1666B",
    description: "Breathable, waterproof plasters for small cuts and grazes.",
    directions: "Clean and dry the wound before applying.",
    warnings: "Not for deep wounds or burns.",
    batches: [["PW-5521", 1200, 300]],
  },
  {
    slug: "omeprazole-20", name: "Omeprazole 20 mg gastro-resistant tablets", brand: "Calmgut", activeIngredient: "Omeprazole",
    strength: "20 mg", form: "Gastro-resistant tablets", packSize: "14 tablets", category: "Digestive health", schedule: "PHARMACY",
    priceCents: 650, maxPerOrder: 1, packColor: "#7B2CBF",
    description: "Short-term treatment of heartburn and acid reflux in adults.",
    directions: "One tablet a day before a meal, for up to 14 days.",
    warnings: "A pharmacist will check this is right for you. See a doctor if you have difficulty swallowing, weight loss or are over 55 with new symptoms.",
    batches: [["CG-7712", 380, 50]],
  },
  {
    slug: "chlorphenamine-4", name: "Chlorphenamine 4 mg tablets", brand: "Clearday", activeIngredient: "Chlorphenamine maleate",
    strength: "4 mg", form: "Tablets", packSize: "28 tablets", category: "Allergy", schedule: "PHARMACY",
    priceCents: 480, maxPerOrder: 1, interactionTags: "sedating", packColor: "#5E548E",
    description: "Antihistamine for allergic reactions, itching and hives.",
    directions: "Adults: one tablet every 4–6 hours. No more than 6 tablets in 24 hours.",
    warnings: "Causes drowsiness. Do not drive or drink alcohol. A pharmacist will check this is right for you.",
    batches: [["CD-1190", 250, 40]],
  },
  {
    slug: "amoxicillin-500", name: "Amoxicillin 500 mg capsules", brand: "Generic", activeIngredient: "Amoxicillin",
    strength: "500 mg", form: "Capsules", packSize: "21 capsules", category: "Antibiotics", schedule: "PRESCRIPTION",
    priceCents: 980, maxPerOrder: 1, interactionTags: "penicillin", packColor: "#9A031E",
    description: "Penicillin antibiotic for bacterial infections. Prescription only.",
    directions: "Take as directed by your prescriber. Finish the full course.",
    warnings: "Do not take if you are allergic to penicillin.",
    batches: [["AM-4410", 210, 60]],
  },
  {
    slug: "metformin-500", name: "Metformin 500 mg tablets", brand: "Generic", activeIngredient: "Metformin hydrochloride",
    strength: "500 mg", form: "Tablets", packSize: "84 tablets", category: "Diabetes", schedule: "PRESCRIPTION",
    priceCents: 760, maxPerOrder: 2, packColor: "#1D3557",
    description: "First-line treatment for type 2 diabetes. Prescription only.",
    directions: "Take with or after meals as directed by your prescriber.",
    warnings: "Tell your doctor before any scan using contrast dye or surgery.",
    batches: [["MF-2201", 330, 90]],
  },
  {
    slug: "atorvastatin-20", name: "Atorvastatin 20 mg tablets", brand: "Generic", activeIngredient: "Atorvastatin calcium",
    strength: "20 mg", form: "Tablets", packSize: "28 tablets", category: "Heart health", schedule: "PRESCRIPTION",
    priceCents: 840, maxPerOrder: 2, interactionTags: "statin", packColor: "#386641",
    description: "Lowers cholesterol to reduce the risk of heart attack and stroke. Prescription only.",
    directions: "One tablet a day, at the same time each day.",
    warnings: "Report unexplained muscle pain to your doctor. Avoid large amounts of grapefruit juice.",
    batches: [["AT-8830", 25, 20], ["AT-9012", 450, 70]],
  },
  {
    slug: "warfarin-1", name: "Warfarin 1 mg tablets", brand: "Generic", activeIngredient: "Warfarin sodium",
    strength: "1 mg", form: "Tablets", packSize: "28 tablets", category: "Heart health", schedule: "PRESCRIPTION",
    priceCents: 620, maxPerOrder: 1, interactionTags: "anticoagulant", packColor: "#6D597A",
    description: "Anticoagulant to prevent blood clots. Prescription only.",
    directions: "Take exactly as directed. Keep your INR appointments.",
    warnings: "Many medicines interact with warfarin, including ibuprofen and aspirin. Always check with your pharmacist.",
    batches: [["WF-1102", 300, 40]],
  },
  {
    slug: "insulin-glargine-pen", name: "Insulin glargine 100 units/ml pre-filled pens", brand: "Generic", activeIngredient: "Insulin glargine",
    strength: "100 units/ml", form: "Pre-filled pens", packSize: "5 × 3 ml pens", category: "Diabetes", schedule: "PRESCRIPTION",
    priceCents: 4200, maxPerOrder: 1, coldChain: true, packColor: "#00798C",
    description: "Long-acting basal insulin. Prescription only. Shipped chilled.",
    directions: "Inject once a day at the same time, as directed by your prescriber.",
    warnings: "Store unopened pens in a fridge (2–8 °C). Do not freeze.",
    batches: [["IG-5503", 120, 25]],
  },
  {
    slug: "salbutamol-inhaler", name: "Salbutamol 100 mcg inhaler", brand: "Generic", activeIngredient: "Salbutamol sulfate",
    strength: "100 mcg per dose", form: "Inhaler", packSize: "200 doses", category: "Respiratory", schedule: "PRESCRIPTION",
    priceCents: 690, maxPerOrder: 2, packColor: "#0081A7",
    description: "Reliever inhaler for asthma and COPD. Prescription only.",
    directions: "1–2 puffs when needed. Seek urgent help if it does not relieve your symptoms.",
    warnings: "If you need it more than 3 times a week, see your doctor.",
    batches: [["SB-6670", 500, 60]],
  },
];

async function main() {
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
      { email: "customer@demo.test", name: "Sam Okafor", role: "CUSTOMER", passwordHash: hash, phone: "0800 000 0001", dateOfBirth: "1990-04-12", allergies: "Penicillin" },
      { email: "pharmacist@demo.test", name: "Dr. Rae Mensah (Pharmacist)", role: "PHARMACIST", passwordHash: hash },
      { email: "admin@demo.test", name: "Store Admin", role: "ADMIN", passwordHash: hash },
    ],
  });

  for (const { batches, ...p } of products) {
    await db.product.create({
      data: {
        ...p,
        batches: { create: batches.map(([lotNumber, days, quantity]) => ({ lotNumber, expiresAt: inDays(days), quantity })) },
      },
    });
  }
  console.log(`Seeded ${products.length} products and 3 demo users (password: demo1234)`);
}

main().finally(() => db.$disconnect());
