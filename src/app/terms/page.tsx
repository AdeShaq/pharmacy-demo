import { LegalPage, Review } from "@/components/LegalPage";
import { STORE_NAME } from "@/lib/format";

export const metadata = { title: "Terms of sale" };

export default function Terms() {
  return (
    <LegalPage title="Terms of sale" updated="17 December 2026">
      <h2>About these terms</h2>
      <p>These terms apply when you buy from {STORE_NAME}. By placing an order you agree to them. <Review /></p>

      <h2>Who can order</h2>
      <ul>
        <li>You must be 18 or over and live in one of our delivery regions.</li>
        <li>The information you give us about your health must be true and complete. The pharmacist relies on it.</li>
      </ul>

      <h2>Prescription and pharmacist-check medicines</h2>
      <ul>
        <li>Your order is not accepted until a pharmacist approves it.</li>
        <li>The pharmacist may refuse to supply, reduce the quantity, or contact you or your prescriber. Their decision is final.</li>
        <li>We may ask for the original paper prescription to be posted to us before dispatch. <Review /></li>
      </ul>

      <h2>Payment</h2>
      <p>For orders that need a pharmacist check, we place a hold on your card when you order and charge it only once the order is approved. If it is not approved, we release the hold. Banks can take a few days to show this.</p>

      <h2>Delivery</h2>
      <p>We aim to dispatch approved orders within 1 working day. Chilled medicines are sent in insulated packaging and must be received in person.</p>

      <h2>Returns</h2>
      <p>For safety, we cannot take back medicines once they have left the pharmacy, unless they are faulty or we sent the wrong item. Unopened non-medicine items can be returned within 14 days. Your legal rights are not affected. <Review /></p>

      <h2>Medical advice</h2>
      <p>Product information on this site is general. It does not replace advice from your doctor or pharmacist. In an emergency, call your local emergency number.</p>

      <h2>Our liability</h2>
      <p>Nothing in these terms limits our liability for death or personal injury caused by our negligence, or anything else the law does not allow us to limit. <Review /></p>

      <h2>Governing law</h2>
      <p>These terms are governed by the law of the country where the pharmacy is registered. <Review /></p>
    </LegalPage>
  );
}
