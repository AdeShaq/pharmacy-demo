import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Questions and answers" };

const FAQS: [string, React.ReactNode][] = [
  ["Do I need an account to order?", "Yes. Your pharmacist needs your date of birth and any allergies to check medicines are safe for you, so we keep them in your account. It takes a minute."],
  ["How do I order a prescription medicine?", <>Add it to your basket, then upload a clear photo or PDF of your prescription at checkout and pay. A pharmacist checks it before we pack anything. <Link href="/prescriptions" className="link">Read how it works</Link>.</>],
  ["Which prescriptions do you accept?", "Prescriptions from doctors registered in Nigeria, written in the last 6 months, showing your name, the medicine and dose, the prescriber's name and signature or hospital stamp. We may contact the prescriber to confirm."],
  ["How long does the pharmacist check take?", "Usually within a few hours during opening hours. Orders placed overnight are checked when the pharmacy opens."],
  ["What happens if the pharmacist cannot approve my order?", "We refund the full amount, including delivery, through Paystack, and tell you why. Refunds usually reach your account within a few working days."],
  ["Where do you deliver, and how much does it cost?", <>Lagos, FCT Abuja, Ogun, Oyo and Rivers. Delivery is ₦2,500, and free on orders over ₦30,000. <Link href="/delivery" className="link">See delivery times</Link>.</>],
  ["Can I order chilled medicines like insulin?", "Yes, with a prescription, for delivery in Lagos. They travel in insulated boxes at 2 to 8 °C, and someone must be home to receive them."],
  ["How do I pay?", "Through Paystack, by card, bank transfer or USSD. We never see or store your card details."],
  ["Are your medicines genuine?", "Yes. We buy only from licensed distributors, stock only NAFDAC-registered products, and record the batch number of every pack we send."],
  ["Can I return a medicine?", "For safety, medicines cannot be returned once they leave the pharmacy unless they are faulty, damaged or not what you ordered. Unopened non-medicine items can be returned within 7 days."],
  ["Do you sell codeine cough syrup or tramadol?", "No. We do not sell controlled drugs or codeine-containing cough syrups online."],
  ["Can I order for someone else?", "Yes, for an adult or a child. Answer the health questions for the person who will take the medicine, and the pharmacist will check the dose suits them."],
  ["Is my health information private?", <>Yes. Only pharmacists see it, every view is logged, and we never use it for advertising. <Link href="/privacy" className="link">Read our privacy policy</Link>.</>],
];

export default function Faq() {
  return (
    <InfoPage title="Questions and answers" intro="Answers to what people ask us most. Still unsure? A pharmacist can help.">
      <div className="divide-y divide-mist border-y border-mist">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
              {q}<Icon name="chevronDown" size={20} className="shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="max-w-[65ch] pb-5 text-ink-soft">{a}</div>
          </details>
        ))}
      </div>
      <p className="mt-10"><Link href="/contact" className="btn btn-primary">Ask a pharmacist</Link></p>
    </InfoPage>
  );
}
