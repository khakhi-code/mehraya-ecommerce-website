import { prisma } from "./db";

export type Currency = "USD" | "PKR";

export async function getStoreSettings() {
  return (
    (await prisma.storeSettings.findUnique({ where: { id: "store" } })) ??
    (await prisma.storeSettings.create({
      data: { id: "store", returnsPolicy: "" },
    }))
  );
}

export function convert(amount: number, currency: Currency, rate: number) {
  return currency === "PKR" ? amount * rate : amount;
}

export function formatMoney(amount: number, currency: Currency = "USD") {
  const value = currency === "PKR" ? amount : amount;
  try {
    return new Intl.NumberFormat(currency === "PKR" ? "ur-PK" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "PKR" ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
