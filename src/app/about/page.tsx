import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { BUSINESS, fullAddress } from "@/lib/business";

export const metadata = { title: "About the pharmacy" };

export default function About() {
  return (
    <InfoPage title={`About ${BUSINESS.name}`} intro={`A community pharmacy at ${fullAddress}, ${BUSINESS.landmark.toLowerCase()}.`}>
      <div className="grid max-w-[65ch] gap-5">
        <p>We look after families in Randle and across Surulere: everyday medicines, advice from a pharmacist, and prescriptions dispensed with care. This website lets you order from home and have it delivered.</p>
        <h2 className="mt-6 text-2xl font-bold">How we handle your order</h2>
        <ul className="grid list-disc gap-2 pl-6">
          <li>Every prescription, and every medicine marked Pharmacist check, is reviewed by a pharmacist before it is packed.</li>
          <li>We stock NAFDAC-registered products and record the batch of every pack we send, so a recall reaches the right people.</li>
          <li>Chilled medicines such as insulin travel at 2 to 8 °C in insulated boxes.</li>
          <li>Only pharmacists see your health answers and prescriptions, and every view is logged.</li>
        </ul>
        {(BUSINESS.pcnLicence || BUSINESS.superintendent) && (
          <>
            <h2 className="mt-6 text-2xl font-bold">Registration</h2>
            <dl className="grid gap-2 sm:grid-cols-[260px_1fr]">
              {BUSINESS.pcnLicence && <><dt className="text-ink-soft">PCN premises licence</dt><dd>{BUSINESS.pcnLicence}</dd></>}
              {BUSINESS.superintendent && <><dt className="text-ink-soft">Superintendent pharmacist</dt><dd>{BUSINESS.superintendent}</dd></>}
            </dl>
          </>
        )}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/contact" className="btn btn-primary">Visit the store</Link>
        <Link href="/shop" className="btn btn-ghost">Shop online</Link>
      </div>
    </InfoPage>
  );
}
