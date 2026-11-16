import { addDays, addMonths, addWeeks, addYears, differenceInCalendarDays, format } from "date-fns";

/** Parse YYYY-MM-DD as a LOCAL date (avoids the UTC shift of `new Date("2026-01-01")`). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Parse YYYY-MM-DDTHH:mm as a LOCAL date-time. */
export function parseLocalDateTime(value: string): Date {
  const [date = "1970-01-01", time = "00:00"] = value.split("T");
  const [h, mi] = time.split(":").map(Number);
  const d = parseISODate(date);
  d.setHours(h ?? 0, mi ?? 0, 0, 0);
  return d;
}

export function toISODate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function toLocalDateTime(d: Date): string {
  return format(d, "yyyy-MM-dd'T'HH:mm");
}

export function daysUntil(iso: string, today: Date): number {
  return differenceInCalendarDays(parseISODate(iso), today);
}

export function formatDate(iso: string): string {
  return format(parseISODate(iso), "EEE, MMM d, yyyy");
}

export function formatDateTime(value: string): string {
  return format(parseLocalDateTime(value), "EEE, MMM d · h:mm a");
}

export function relativeDays(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `in ${days} days`;
}

export { addDays, addWeeks, addMonths, addYears };
