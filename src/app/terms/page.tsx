import { LegalPage, Review } from "@/components/LegalPage";
import { STORE_NAME } from "@/lib/format";
import { BUSINESS, fullAddress } from "@/lib/business";

export const metadata = { title: "Terms of sale" };

export default function Terms() {
  return (
    <LegalPage title="Terms of sale" updated="17 December 2026">
      <h2>About these terms</h2>
      <p>These terms apply when you buy from {STORE_NAME}, {fullAddress}, a pharmacy licensed by the Pharmacy Council of Nigeria. By placing an order you agree to them. <Review /></p>

      <h2>Who can order</h2>
      <ul>
        <li>You must be 18 or over, with a delivery address in Lagos, FCT Abuja, Ogun, Oyo or Rivers State.</li>
        <li>The information you give us about your health must be true and complete. The pharmacist relies on it.</li>
      </ul>

      <h2>Prescription and pharmacist-check medicines</h2>
      <ul>
        <li>Your order is not accepted until a pharmacist approves it.</li>
        <li>The pharmacist may refuse to supply, reduce the quantity, or contact you or your prescriber. Their decision is final.</li>
        <li>We may ask to see the original prescription before dispatch. <Review /></li>
        <li>We do not sell controlled drugs such as tramadol, or codeine-containing cough syrups.</li>
      </ul>

      <h2>Prices and payment</h2>
      <p>Prices are in Naira and include any taxes that apply. <Review /> You pay when you place your order, through our payment provider Paystack. If the pharmacist does not approve your order, or you cancel it before they review it, we refund the full amount to the card or account you paid with. Refunds can take a few working days to arrive.</p>

      <h2>Delivery</h2>
      <p>We aim to dispatch approved orders within 1 working day. The courier calls the mobile number you give us. Chilled medicines are delivered in Lagos and FCT Abuja only, in insulated packaging, and must be received in person.</p>

      <h2>Returns</h2>
      <p>For safety, we cannot take back medicines once they have left the pharmacy, unless they are faulty, damaged or not what you ordered. Unopened non-medicine items can be returned within 7 days. Your rights under the Federal Competition and Consumer Protection Act 2018 are not affected. <Review /></p>

      <h2>Medical advice</h2>
      <p>Product information on this site is general. It does not replace advice from your doctor or pharmacist. In an emergency, call 112 or go to the nearest hospital.</p>

      <h2>Our liability</h2>
      <p>Nothing in these terms limits our liability for death or personal injury caused by our negligence, or anything else Nigerian law does not allow us to limit. <Review /></p>

      <h2>Complaints and governing law</h2>
      <p>Contact us first{BUSINESS.email ? ` at ${BUSINESS.email}` : " in store or through the contact page"} and we will reply within 5 working days. You can also contact the Federal Competition and Consumer Protection Commission. These terms are governed by the laws of the Federal Republic of Nigeria. <Review /></p>
    </LegalPage>
  );
}
