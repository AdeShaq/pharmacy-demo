import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { COLD_CHAIN_STATES, DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS } from "@/lib/rules";
import { money } from "@/lib/format";

export const metadata = { title: "Delivery and returns" };

const TIMES: [string, string][] = [
  ["Lagos", "Same day or next day"],
  ["Ogun", "1 to 2 working days"],
  ["Oyo", "1 to 2 working days"],
  ["FCT Abuja", "2 to 3 working days"],
  ["Rivers", "2 to 3 working days"],
];

export default function Delivery() {
  return (
    <InfoPage title="Delivery and returns" intro={`Delivery is ${money(DELIVERY_CENTS)} anywhere we deliver, and free on orders over ${money(FREE_DELIVERY_FROM_CENTS)}.`}>
      <h2 className="text-2xl font-bold">Where we deliver</h2>
      <div className="mt-4 overflow-hidden rounded-[10px] ring-1 ring-mist">
        <table className="w-full border-collapse bg-white text-left">
          <thead className="bg-tile"><tr><th scope="col" className="p-3">State</th><th scope="col" className="p-3">When it arrives</th><th scope="col" className="p-3">Chilled items</th></tr></thead>
          <tbody>
            {TIMES.map(([state, when]) => (
              <tr key={state} className="border-t border-mist">
                <th scope="row" className="p-3 font-bold">{state}</th><td className="p-3">{when}</td>
                <td className="p-3">{COLD_CHAIN_STATES.includes(state) ? "Yes" : "Not available"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-soft">Times start once your order is paid and, if needed, approved by a pharmacist. The courier calls the mobile number you give at checkout.</p>

      <h2 className="mt-14 text-2xl font-bold">Chilled medicines</h2>
      <p className="mt-3 max-w-[65ch]">Insulin and other fridge medicines travel at 2 to 8 °C in insulated boxes. Someone must be home to receive them, and they go straight into the fridge.</p>

      <h2 className="mt-14 text-2xl font-bold">Discreet packaging</h2>
      <p className="mt-3 max-w-[65ch]">Every order ships in a plain box with no product names on the outside.</p>

      <h2 className="mt-14 text-2xl font-bold">Returns</h2>
      <ul className="mt-3 grid max-w-[65ch] list-disc gap-2 pl-6">
        <li>Medicines cannot be returned once they leave the pharmacy, for safety, unless they are faulty, damaged or not what you ordered.</li>
        <li>Unopened non-medicine items, such as devices, can be returned within 7 days.</li>
        <li>If something is wrong with your order, <Link href="/contact" className="link">contact us</Link> within 48 hours and we will replace or refund it.</li>
      </ul>
      <p className="mt-6 text-sm text-ink-soft">Your rights under the Federal Competition and Consumer Protection Act 2018 are not affected. See our <Link href="/terms" className="link">terms of sale</Link>.</p>
    </InfoPage>
  );
}
