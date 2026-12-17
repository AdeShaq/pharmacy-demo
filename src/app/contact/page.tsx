import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { Icon } from "@/components/Icon";
import { BUSINESS, fullAddress, mapsEmbedUrl, whatsappUrl } from "@/lib/business";

export const metadata = { title: "Visit the store" };

export default function Contact() {
  const channels = [
    BUSINESS.phone && { icon: "phone" as const, label: "Call", value: BUSINESS.phone, href: `tel:${BUSINESS.phone.replace(/\s/g, "")}` },
    whatsappUrl && { icon: "whatsapp" as const, label: "WhatsApp", value: "Message a pharmacist", href: whatsappUrl },
    BUSINESS.email && { icon: "mail" as const, label: "Email", value: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
  ].filter(Boolean) as { icon: "phone" | "whatsapp" | "mail"; label: string; value: string; href: string }[];

  return (
    <InfoPage title="Visit the store" intro="Walk in to speak with a pharmacist, collect advice, or bring a paper prescription.">
      <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
        <div className="grid content-start gap-6">
          <section aria-labelledby="addr">
            <h2 id="addr" className="text-lg font-bold">Address</h2>
            <address className="mt-2 not-italic">{BUSINESS.name}<br />{fullAddress}<br /><span className="text-ink-soft">{BUSINESS.landmark}</span></address>
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4"><Icon name="pin" size={18} />Open in Google Maps</a>
          </section>
          {BUSINESS.hours.length > 0 && (
            <section aria-labelledby="hours">
              <h2 id="hours" className="text-lg font-bold">Opening hours</h2>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                {BUSINESS.hours.map(([d, t]) => <div key={d} className="contents"><dt>{d}</dt><dd>{t}</dd></div>)}
              </dl>
            </section>
          )}
          {channels.length > 0 && (
            <section aria-labelledby="talk">
              <h2 id="talk" className="text-lg font-bold">Talk to a pharmacist</h2>
              <ul className="mt-2 grid gap-2">
                {channels.map((c) => (
                  <li key={c.label}><a href={c.href} className="flex items-center gap-3 rounded-lg border border-mist p-3 hover:border-green"><Icon name={c.icon} className="text-green" /><span><span className="block text-sm text-ink-soft">{c.label}</span><span className="font-semibold">{c.value}</span></span></a></li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="order">
            <h2 id="order" className="text-lg font-bold">Order online instead</h2>
            <p className="mt-2 text-ink-soft">We deliver across Lagos and to Abuja, Ogun, Oyo and Rivers. <Link href="/delivery" className="link">Delivery times and fees</Link>.</p>
          </section>
        </div>
        <div className="overflow-hidden rounded-[10px] border border-mist bg-paper">
          <iframe title={`Map showing ${BUSINESS.name}, ${fullAddress}`} src={mapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            className="block h-[320px] w-full md:h-full md:min-h-[440px]" />
        </div>
      </div>
      <p role="note" className="mt-10 flex gap-3 rounded-[10px] border border-red bg-red-wash p-4">
        <Icon name="info" className="mt-0.5 text-red" />
        <span><b>In an emergency, call 112</b> or go to the nearest hospital. Do not wait for a reply from the pharmacy.</span>
      </p>
    </InfoPage>
  );
}
