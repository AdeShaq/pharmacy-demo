import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { BUSINESS } from "@/lib/business";
import { logout } from "@/app/actions/auth";
import { CartCount } from "./cart";
import { Icon } from "./Icon";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenu } from "./MobileMenu";
import { SearchBox } from "./SearchBox";
import { NAV_LINKS } from "./nav";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="6" fill="#0a6b47" />
        <path d="M13.5 7h7v6.5H27v7h-6.5V27h-7v-6.5H7v-7h6.5z" fill="#fff" />
      </svg>
      <span className="leading-none">
        <span className="block text-[1.15rem] font-extrabold tracking-tight">Drug Consult</span>
        <span className="block text-[0.8rem] font-semibold text-green">Pharmacy, Surulere</span>
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const s = await getSession();
  const staff = s?.role === "PHARMACIST" || s?.role === "ADMIN";
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <aside aria-label="Store notices">
      <p className="bg-amber-wash px-4 py-1 text-center text-[0.8125rem] text-[#5c4700]">
        Demo website: products and prices are examples. Nothing is sold or delivered, and no card is charged.
      </p>
      <div className="on-dark bg-green text-[0.8125rem] text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1.5 hover:underline">
            <Icon name="pin" size={15} />
            <span className="truncate">{BUSINESS.street}, Randle, Surulere<span className="hidden md:inline">. {BUSINESS.landmark}</span></span>
          </a>
          <span className="hidden shrink-0 items-center gap-5 sm:flex">
            {BUSINESS.phone && <a href={`tel:${BUSINESS.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:underline"><Icon name="phone" size={15} />{BUSINESS.phone}</a>}
            <span className="flex items-center gap-1.5"><Icon name="truck" size={15} />Free delivery over ₦30,000</span>
          </span>
        </div>
      </div>

      </aside>
      <header className="sticky top-0 z-40 border-b border-mist bg-white/90 backdrop-blur-md">
      <div className="container-x flex flex-wrap items-center gap-x-3 gap-y-3 py-3 lg:flex-nowrap lg:gap-x-8 lg:py-3.5">
        <Suspense fallback={<span className="size-11 lg:hidden" />}><MobileMenu signedIn={!!s} staff={staff} admin={s?.role === "ADMIN"} /></Suspense>
        <Logo />
        <div className="order-last w-full lg:order-none lg:flex-1"><SearchBox /></div>
        <nav aria-label="Account" className="ml-auto flex items-center gap-1">
          {staff && <Link href="/pharmacist" className="btn btn-sm btn-quiet hidden xl:inline-flex">Review queue</Link>}
          {s?.role === "ADMIN" && <Link href="/admin" className="btn btn-sm btn-quiet hidden xl:inline-flex">Admin</Link>}
          {s ? (
            <>
              <Link href="/orders" className="btn btn-sm px-2.5 hover:bg-paper"><Icon name="user" size={20} /><span className="max-sm:sr-only">My orders</span></Link>
              <form action={logout} className="hidden sm:block"><button className="btn btn-sm px-2.5 hover:bg-paper">Sign out</button></form>
            </>
          ) : (
            <Link href="/login" className="btn btn-sm px-2.5 hover:bg-paper"><Icon name="user" size={20} /><span className="max-sm:sr-only">Sign in</span></Link>
          )}
          <Link href="/cart" aria-label="Basket" className="btn btn-sm relative px-2.5 hover:bg-paper">
            <span className="relative"><Icon name="bag" size={22} /><CartCount /></span><span className="hidden font-bold md:inline">Basket</span>
          </Link>
        </nav>
      </div>

      <div className="relative hidden border-t border-mist lg:block">
        <div className="container-x flex items-center gap-1">
          <Suspense fallback={<span className="h-12 w-44" />}><CategoryMenu /></Suspense>
          <nav aria-label="Main">
            <ul className="flex items-center">
              {NAV_LINKS.map(([href, label]) => (
                <li key={href}><Link href={href} className={`flex h-12 items-center px-4 font-semibold hover:text-green ${label === "Offers" ? "text-red" : ""}`}>{label}</Link></li>
              ))}
            </ul>
          </nav>
          <Link href="/shop?schedule=PRESCRIPTION" className="ml-auto flex h-12 items-center gap-2 font-semibold text-green hover:underline"><Icon name="upload" size={18} />Upload a prescription</Link>
        </div>
      </div>
      </header>
    </>
  );
}
