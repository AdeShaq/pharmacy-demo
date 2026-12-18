import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { STORE_NAME } from "@/lib/format";
import { Suspense } from "react";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Toaster } from "@/components/Toaster";
import { FlashToast } from "@/components/FlashToast";

// Public Sans: a plain, highly legible face made for public-service websites. Dosage text must be easy to read.
// Bundled from npm (@fontsource-variable/public-sans, OFL) so builds never depend on downloading fonts.
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2",
  variable: "--font-public-sans",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${STORE_NAME}, Surulere: order medicines online`, template: `%s | ${STORE_NAME}` },
  description: "Drug Consult Pharmacy, 6 Gbaja, Randle, Surulere, Lagos. Order medicines online: prescriptions checked by a pharmacist, paid with Paystack, delivered to your door.",
  // Demo website with example products and prices: keep it out of search results until launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b6e4f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={sans.variable}>
      <body className="flex min-h-dvh flex-col">
        <CartProvider>
          <SiteHeader />
          <main id="main" className="flex-1 pb-20 has-[>.home-root]:pb-0">{children}</main>
          <SiteFooter />
          <SmoothScroll />
          <ScrollProgress />
          <Toaster />
          <Suspense fallback={null}><FlashToast /></Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
