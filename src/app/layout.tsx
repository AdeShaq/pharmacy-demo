import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { CartCount, CartProvider } from "@/components/cart";
import { getSession } from "@/lib/auth";
import { STORE_NAME } from "@/lib/format";
import { logout } from "./actions/auth";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", weight: ["500", "700", "800"] });
const body = Atkinson_Hyperlegible({ subsets: ["latin"], variable: "--font-atkinson", weight: ["400", "700"] });

export const metadata: Metadata = { title: `${STORE_NAME} (demo)`, description: "Online pharmacy demo: prescriptions checked by a pharmacist." };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <CartProvider>
          <div className="bg-ink px-4 py-1.5 text-center text-sm text-white">
            Demo store. No real medicines are sold and no card is charged.
          </div>
          <header className="border-b border-mist bg-white">
            <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
              <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
                <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden><rect width="26" height="26" rx="6" fill="#0b6e4f" /><path d="M10 5h6v5h5v6h-5v5h-6v-5H5v-6h5z" fill="#fff" /></svg>
                {STORE_NAME}
              </Link>
              <Link href="/shop" className="hover:underline">Shop</Link>
              <Link href="/prescriptions" className="hover:underline">How prescriptions work</Link>
              <div className="ml-auto flex items-center gap-4">
                {s?.role === "PHARMACIST" || s?.role === "ADMIN" ? <Link href="/pharmacist" className="font-bold text-green hover:underline">Review queue</Link> : null}
                {s?.role === "ADMIN" && <Link href="/admin" className="font-bold text-green hover:underline">Admin</Link>}
                {s ? (
                  <>
                    <Link href="/orders" className="hover:underline">My orders</Link>
                    <form action={logout}><button className="hover:underline">Sign out</button></form>
                  </>
                ) : (
                  <Link href="/login" className="hover:underline">Sign in</Link>
                )}
                <Link href="/cart" className="btn btn-ghost px-4 py-2" aria-label="Basket">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
                  <CartCount />
                </Link>
              </div>
            </nav>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="mt-20 border-t border-mist bg-white">
            <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-ink-soft sm:grid-cols-3">
              <div>
                <p className="font-display text-base font-bold text-ink">{STORE_NAME}</p>
                <p>Superintendent pharmacist: Pharm. Ngozi Eze</p>
                <p>Pharmacy Council of Nigeria premises licence: DEMO-000000</p>
                <p>Delivering to Lagos, FCT Abuja, Ogun, Oyo and Rivers</p>
              </div>
              <div className="grid content-start gap-1">
                <Link href="/privacy" className="hover:underline">Privacy policy</Link>
                <Link href="/terms" className="hover:underline">Terms of sale</Link>
                <Link href="/prescriptions" className="hover:underline">How prescriptions work</Link>
              </div>
              <p>In an emergency, call 112 or go to the nearest hospital. This site cannot give urgent medical help.</p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
