const currency = process.env.NEXT_PUBLIC_CURRENCY || "NGN";
const locale = process.env.NEXT_PUBLIC_LOCALE || "en-NG";
// Prices are stored in the currency's minor unit (kobo for Naira). Naira prices are shown without kobo.
const fraction = currency === "NGN" ? 0 : 2;
export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Drug Consult Pharmacy";

export const money = (cents: number) =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: fraction, maximumFractionDigits: fraction }).format(cents / 100);

export const date = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

export const dateTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
