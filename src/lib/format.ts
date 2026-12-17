const currency = process.env.NEXT_PUBLIC_CURRENCY || "USD";
export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Linden Pharmacy";

export const money = (cents: number) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100);

export const date = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

export const dateTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
