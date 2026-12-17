/** Category order and copy for navigation. Product rows carry the category name. */
export const CATEGORIES: { name: string; blurb: string; feature: string }[] = [
  { name: "Pain and fever", blurb: "Headache, body pain, fever", feature: "paracetamol-500" },
  { name: "Malaria", blurb: "Test, treat and prevent", feature: "malaria-rapid-test" },
  { name: "Cough, cold and flu", blurb: "Coughs, sore throat, blocked nose", feature: "chesty-cough-syrup" },
  { name: "Stomach and digestion", blurb: "Diarrhoea, heartburn, cramps", feature: "oral-rehydration-salts" },
  { name: "Vitamins and supplements", blurb: "Daily vitamins, iron, folic acid", feature: "vitamin-c-1000" },
  { name: "Mother and baby", blurb: "Pregnancy, fever, nappy care", feature: "paracetamol-syrup-kids" },
  { name: "Skin and first aid", blurb: "Antiseptics, plasters, creams", feature: "antiseptic-liquid" },
  { name: "Allergy", blurb: "Hay fever, itching, rashes", feature: "loratadine-10" },
  { name: "Diabetes care", blurb: "Meters, strips, medicines", feature: "glucometer-kit" },
  { name: "Heart and blood pressure", blurb: "BP monitors and medicines", feature: "bp-monitor" },
  { name: "Infections", blurb: "Antibiotics with prescription", feature: "amoxicillin-500" },
  { name: "Breathing and asthma", blurb: "Inhalers, spacers, oximeters", feature: "salbutamol-inhaler" },
  { name: "Sexual health", blurb: "Tests and contraception", feature: "pregnancy-test" },
  { name: "Eye and ear", blurb: "Drops for eyes and ears", feature: "lubricating-eye-drops" },
  { name: "Health devices", blurb: "Thermometers, masks, nebulizers", feature: "digital-thermometer" },
];

/** Safety advice shown at the top of a category page. */
export const CATEGORY_NOTES: Record<string, string> = {
  Malaria: "Test before you treat: a rapid test tells you in 15 minutes whether a fever is malaria. Go to a hospital now for high fever with confusion, fits, repeated vomiting or very dark urine, and for any fever in a baby under 3 months.",
  Infections: "Antibiotics need a prescription and do not work for colds or flu. Finish the full course even if you feel better.",
  "Mother and baby": "For any fever in a baby under 3 months, or a child who is floppy, will not feed or has a rash that does not fade when pressed, see a doctor straight away.",
  "Heart and blood pressure": "If a home blood pressure reading is above 180/120, or you have chest pain, go to a hospital now.",
};

export const categoryHref = (name: string) => `/shop?category=${encodeURIComponent(name)}`;

export const PRICE_BANDS = [
  { key: "u2", label: "Under ₦2,000", min: 0, max: 199_999 },
  { key: "2to5", label: "₦2,000 to ₦5,000", min: 200_000, max: 500_000 },
  { key: "5to15", label: "₦5,000 to ₦15,000", min: 500_001, max: 1_500_000 },
  { key: "o15", label: "Over ₦15,000", min: 1_500_001, max: Number.MAX_SAFE_INTEGER },
] as const;
