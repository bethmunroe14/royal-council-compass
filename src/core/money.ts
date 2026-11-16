import type { Currency } from "./schema";

export function formatMoney(cents: number, currency: Currency): string {
  const zeroDecimal = currency === "JPY";
  const value = zeroDecimal ? Math.round(cents / 100) : cents / 100;
  try {
    return new Intl.NumberFormat(currency === "CAD" ? "en-CA" : undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: zeroDecimal ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(zeroDecimal ? 0 : 2)}`;
  }
}

/** Parse user text like "1,234.50", "$12", "12.5" into integer cents. Returns null if invalid. */
export function parseAmountToCents(input: string): number | null {
  const cleaned = input.trim().replace(/[$\s,]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
