import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { Icon } from "@/components/Icon";

export const metadata = { title: "How prescriptions work" };

const STEPS: [string, string][] = [
  ["Find your medicine", "Search or browse. Prescription medicines are marked Prescription only."],
  ["Upload your prescription at checkout", "A clear photo or PDF, with the prescriber's name, signature or stamp, and the date."],
  ["Pay with Paystack", "Card, bank transfer or USSD."],
  ["Our pharmacist checks it", "They confirm it is genuine, in date, and safe with your allergies and other medicines. They may call you or your prescriber."],
  ["We pack and deliver", "If it cannot be approved, we refund you in full and tell you why."],
];

export default function Prescriptions() {
  return (
    <InfoPage title="How prescriptions work" intro="Every prescription medicine, and every medicine marked Pharmacist check, is reviewed by our pharmacist before it leaves the pharmacy.">
      <ol className="grid gap-0 border-l-2 border-mist">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="relative pb-7 pl-8 last:pb-0">
            <span className="absolute -left-[15px] top-0 grid size-7 place-items-center rounded-full bg-green text-sm font-bold text-white">{i + 1}</span>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-1 text-ink-soft">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop?schedule=PRESCRIPTION" className="btn btn-primary"><Icon name="search" size={18} />Find prescription medicines</Link>
        <Link href="/contact" className="btn btn-ghost">Bring it to the store instead</Link>
      </div>

      <h2 className="mt-16 text-2xl font-bold">What a valid prescription shows</h2>
      <ul className="mt-4 grid list-disc gap-2 pl-6 sm:grid-cols-2">
        <li>Your full name</li>
        <li>The medicine, strength and dose</li>
        <li>The prescriber&apos;s name, signature or hospital stamp</li>
        <li>The date, within the last 6 months</li>
      </ul>

      <h2 className="mt-12 text-2xl font-bold">Pharmacist check medicines</h2>
      <p className="mt-3 max-w-[65ch]">These do not need a prescription, but our pharmacist must agree they are right for you. You answer a few short health questions at checkout. Examples: omeprazole, antimalarials, emergency contraception.</p>

      <h2 className="mt-12 text-2xl font-bold">What we cannot send</h2>
      <ul className="mt-4 grid list-disc gap-2 pl-6">
        <li>Controlled drugs, including tramadol and strong opioid painkillers.</li>
        <li>Codeine-containing cough syrups.</li>
        <li>Medicines for anyone under 18 without an adult ordering for them.</li>
      </ul>
    </InfoPage>
  );
}
