export type Schedule = "OTC" | "PHARMACY" | "PRESCRIPTION";

export const SCHEDULE: Record<Schedule, { label: string; short: string; help: string }> = {
  OTC: { label: "Over the counter", short: "OTC", help: "Ships as soon as you pay." },
  PHARMACY: { label: "Pharmacist check", short: "P", help: "You answer a few health questions. A pharmacist checks them before we ship." },
  PRESCRIPTION: { label: "Prescription only", short: "Rx", help: "Upload a valid prescription. A pharmacist verifies it before we ship." },
};

export const STATUS: Record<string, { label: string; tone: "wait" | "ok" | "stop" | "done" }> = {
  AWAITING_PAYMENT: { label: "Waiting for payment", tone: "wait" },
  AWAITING_REVIEW: { label: "Waiting for pharmacist", tone: "wait" },
  APPROVED: { label: "Approved, packing", tone: "ok" },
  DISPATCHED: { label: "On its way", tone: "ok" },
  DELIVERED: { label: "Delivered", tone: "done" },
  REJECTED: { label: "Not approved", tone: "stop" },
  CANCELLED: { label: "Cancelled", tone: "stop" },
};

export const PAYMENT: Record<string, string> = {
  PENDING: "Not paid yet",
  PAID: "Paid",
  REFUNDED: "Refunded in full",
  FAILED: "Not paid",
};

// Amounts in kobo.
export const DELIVERY_CENTS = 2_500_00;
export const FREE_DELIVERY_FROM_CENTS = 30_000_00;
export const DELIVERY_STATES = ["Lagos", "FCT Abuja", "Ogun", "Oyo", "Rivers"];
/** Chilled medicines (insulin) only go where the courier has a cold chain. */
export const COLD_CHAIN_STATES = ["Lagos", "FCT Abuja"];
/** Nigerian mobile numbers: 0803 123 4567 or +234 803 123 4567. */
export const NG_PHONE = /^(\+?234|0)[789][01]\d{8}$/;

const INTERACTIONS: [string, string, string][] = [
  ["nsaid", "anticoagulant", "NSAID with anticoagulant: raised bleeding risk."],
  ["sedating", "sedating", "Two sedating medicines: increased drowsiness."],
];

type Checkable = { name: string; interactionTags: string; activeIngredient: string };

/** Simple demo checks. A real store would call a clinical drug database. */
export function clinicalFlags(items: Checkable[], allergies?: string | null) {
  const flags: string[] = [];
  const tags = items.map((i) => ({ name: i.name, tags: i.interactionTags.split(",").filter(Boolean) }));
  for (const [a, b, msg] of INTERACTIONS) {
    const hasA = tags.filter((t) => t.tags.includes(a));
    const hasB = tags.filter((t) => t.tags.includes(b));
    if (a === b ? hasA.length > 1 : hasA.length && hasB.length) flags.push(msg);
  }
  const para = tags.filter((t) => t.tags.includes("paracetamol"));
  if (para.length > 1) flags.push("More than one paracetamol product in this order.");
  if (allergies) {
    const words = allergies.toLowerCase().split(/[,;]\s*|\s+/).filter((w) => w.length > 3);
    for (const i of items) {
      const hay = `${i.name} ${i.activeIngredient} ${i.interactionTags}`.toLowerCase();
      if (words.some((w) => hay.includes(w) || (w.startsWith("penicillin") && hay.includes("amoxicillin"))))
        flags.push(`Patient allergy (${allergies}) may match ${i.name}.`);
    }
  }
  return flags;
}
