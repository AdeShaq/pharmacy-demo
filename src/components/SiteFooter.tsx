import Link from "next/link";
import { BUSINESS, fullAddress, whatsappUrl } from "@/lib/business";
import { CATEGORIES, categoryHref } from "@/lib/categories";
import { Icon } from "./Icon";

export function SiteFooter() {
  const head = "mb-3 font-bold text-white";
  const a = "text-white/75 hover:text-white hover:underline";
  return (
    <footer className="on-dark mt-20 bg-ink text-[0.9375rem] text-white">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="text-lg font-extrabold">{BUSINESS.name}</p>
          <address className="mt-3 not-italic text-white/75">
            {fullAddress}<br />{BUSINESS.landmark}
          </address>
          <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-bold text-white hover:underline">
            <Icon name="pin" size={16} />Get directions
          </a>
          <ul className="mt-4 grid gap-1.5 text-white/75">
            {BUSINESS.phone && <li><a href={`tel:${BUSINESS.phone.replace(/\s/g, "")}`} className="hover:text-white">{BUSINESS.phone}</a></li>}
            {whatsappUrl && <li><a href={whatsappUrl} className="hover:text-white">WhatsApp a pharmacist</a></li>}
            {BUSINESS.email && <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-white">{BUSINESS.email}</a></li>}
            {BUSINESS.hours.map(([d, t]) => <li key={d}>{d}: {t}</li>)}
          </ul>
        </div>
        <nav aria-label="Shop">
          <p className={head}>Shop</p>
          <ul className="grid gap-2">
            {CATEGORIES.slice(0, 6).map((c) => <li key={c.name}><Link href={categoryHref(c.name)} className={a}>{c.name}</Link></li>)}
            <li><Link href="/shop" className={a}>All products</Link></li>
          </ul>
        </nav>
        <nav aria-label="Help">
          <p className={head}>Help</p>
          <ul className="grid gap-2">
            <li><Link href="/prescriptions" className={a}>How prescriptions work</Link></li>
            <li><Link href="/delivery" className={a}>Delivery and returns</Link></li>
            <li><Link href="/faq" className={a}>Questions and answers</Link></li>
            <li><Link href="/orders" className={a}>Track my order</Link></li>
          </ul>
        </nav>
        <nav aria-label="About">
          <p className={head}>Drug Consult</p>
          <ul className="grid gap-2">
            <li><Link href="/about" className={a}>About the pharmacy</Link></li>
            <li><Link href="/contact" className={a}>Visit the store</Link></li>
            <li><Link href="/privacy" className={a}>Privacy policy</Link></li>
            <li><Link href="/terms" className={a}>Terms of sale</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <div className="container-x flex flex-col gap-2 py-5 text-sm text-white/65 md:flex-row md:items-center md:justify-between">
          <p>
            {BUSINESS.pcnLicence && <>PCN premises licence {BUSINESS.pcnLicence}. </>}
            {BUSINESS.superintendent && <>Superintendent pharmacist: {BUSINESS.superintendent}. </>}
            In an emergency, call 112 or go to the nearest hospital.
          </p>
          <p className="flex items-center gap-1.5"><Icon name="lock" size={15} />Payments by Paystack</p>
        </div>
      </div>
    </footer>
  );
}
