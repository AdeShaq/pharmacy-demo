import { LegalPage, Review } from "@/components/LegalPage";
import { STORE_NAME } from "@/lib/format";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="17 December 2026">
      <h2>The short version</h2>
      <ul>
        <li>We collect health information only so a pharmacist can check your medicines are safe for you.</li>
        <li>Only pharmacists and authorised staff can see it, and every view is logged.</li>
        <li>We never sell your data or use your health information for advertising.</li>
        <li>You can ask for a copy of your data, or ask us to correct or delete it, at any time.</li>
      </ul>

      <h2>Who we are</h2>
      <p>{STORE_NAME} is a registered pharmacy (registration DEMO-000000). We are responsible for your personal data. Contact our privacy lead at privacy@example.com. <Review /></p>

      <h2>What we collect</h2>
      <table>
        <thead><tr><th>Information</th><th>Why we need it</th></tr></thead>
        <tbody>
          <tr><td>Name, email, password (stored scrambled), phone</td><td>To run your account and contact you about orders</td></tr>
          <tr><td>Date of birth</td><td>To confirm you are 18 or over and check doses suit your age</td></tr>
          <tr><td>Allergies, other medicines, health conditions, pregnancy</td><td>So the pharmacist can check your medicine is safe</td></tr>
          <tr><td>Prescription images or PDFs</td><td>Required by law to supply prescription-only medicines</td></tr>
          <tr><td>Delivery address</td><td>To deliver your order</td></tr>
          <tr><td>Last 4 digits of your card</td><td>To show which card you paid with. Our payment provider holds the full card details, not us.</td></tr>
        </tbody>
      </table>
      <p>Health information is special category data and gets extra protection under data protection law. <Review /></p>

      <h2>Our legal basis</h2>
      <ul>
        <li>To supply your order: performing our contract with you.</li>
        <li>To check and record medicines we supply: legal obligations on pharmacies, and the provision of health care by a health professional.</li>
        <li>Fraud prevention and security: our legitimate interests.</li>
      </ul>
      <p><Review /> The exact grounds depend on where you trade, for example GDPR Article 9(2)(h), the Nigeria Data Protection Act, or HIPAA in the US.</p>

      <h2>Who can see your information</h2>
      <ul>
        <li>Our pharmacists and pharmacy staff, on a need-to-know basis.</li>
        <li>Our delivery partner: your name, address and phone only.</li>
        <li>Our payment provider: your card details.</li>
        <li>Our hosting provider, under a data processing agreement.</li>
        <li>Regulators or the police, only when the law requires it.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>We keep prescription and supply records for as long as pharmacy law requires, which is often several years. Account details are deleted 2 years after your last order unless the law requires us to keep them. <Review /></p>

      <h2>How we protect it</h2>
      <ul>
        <li>All connections are encrypted (HTTPS).</li>
        <li>Prescription files are stored privately and can only be opened by you and our pharmacists.</li>
        <li>Every time a staff member opens your health information, it is recorded in an audit log.</li>
        <li>Passwords are stored as one-way hashes.</li>
      </ul>

      <h2>Your rights</h2>
      <p>You can ask to see, correct, download or delete your data, or object to how we use it. Email privacy@example.com. We reply within 30 days. Some records must be kept by law even if you ask us to delete them. You can also complain to your data protection authority. <Review /></p>

      <h2>Cookies</h2>
      <p>We use one essential cookie to keep you signed in, and your browser stores your basket. We do not use advertising or tracking cookies.</p>

      <h2>Children</h2>
      <p>You must be 18 or over to open an account. Adults may order for a child, and the pharmacist checks the medicine is suitable.</p>

      <h2>Changes</h2>
      <p>If we change this policy in a way that affects you, we will email you at least 30 days before the change takes effect.</p>
    </LegalPage>
  );
}
