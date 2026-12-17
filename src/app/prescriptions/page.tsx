import Link from "next/link";

export const metadata = { title: "How prescriptions work" };

export default function Prescriptions() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">How prescription orders work</h1>
      <p className="mt-4 text-lg text-ink-soft">Every medicine marked Rx or P is checked by a registered pharmacist before it leaves the pharmacy.</p>
      <h2 className="mt-10 text-2xl font-bold">Prescription only (Rx)</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6">
        <li>Add the medicine to your basket.</li>
        <li>At checkout, upload a clear photo or PDF of your prescription. Include the prescriber&apos;s name, signature and the date.</li>
        <li>We hold the payment on your card. You are not charged yet.</li>
        <li>A pharmacist checks the prescription is genuine, in date and safe with your allergies and other medicines.</li>
        <li>If approved, we charge your card and dispatch. If not, we release the hold and tell you why.</li>
      </ol>
      <h2 className="mt-10 text-2xl font-bold">Pharmacist check (P)</h2>
      <p className="mt-3">These do not need a prescription, but a pharmacist must agree they are right for you. You answer a few short health questions at checkout.</p>
      <h2 className="mt-10 text-2xl font-bold">Malaria medicines</h2>
      <p className="mt-3">Test before you treat. Use a rapid test or get tested at a clinic before taking antimalarials. If you have a high fever with confusion, fits or vomiting, go to a hospital now.</p>
      <h2 className="mt-10 text-2xl font-bold">What we cannot send</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li>Controlled drugs, including tramadol and strong opioid painkillers.</li>
        <li>Codeine-containing cough syrups.</li>
        <li>Medicines to anyone under 18.</li>
        <li>Orders outside Lagos, FCT Abuja, Ogun, Oyo and Rivers. Chilled medicines go to Lagos and FCT Abuja only.</li>
      </ul>
      <p className="mt-10"><Link href="/shop?schedule=PRESCRIPTION" className="btn btn-primary">See prescription medicines</Link></p>
    </article>
  );
}
