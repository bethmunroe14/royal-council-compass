import type { Bill, BillFrequency } from "./schema";
import { addMonths, addWeeks, addYears, daysUntil, parseISODate, toISODate } from "./dates";

export const FREQUENCY_LABELS: Record<BillFrequency, string> = {
  "one-time": "One-time",
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  monthly: "Monthly",
  quarterly: "Every 3 months",
  yearly: "Yearly",
};

/** Average monthly cost of a bill. One-time bills are not part of the monthly estimate. */
export function monthlyEquivalentCents(bill: Pick<Bill, "amountCents" | "frequency">): number {
  const a = bill.amountCents;
  switch (bill.frequency) {
    case "weekly":
      return Math.round((a * 52) / 12);
    case "biweekly":
      return Math.round((a * 26) / 12);
    case "monthly":
      return a;
    case "quarterly":
      return Math.round(a / 3);
    case "yearly":
      return Math.round(a / 12);
    case "one-time":
      return 0;
  }
}

export type BillStatus = "paid" | "overdue" | "due-soon" | "upcoming";

export const DUE_SOON_DAYS = 7;
export const UPCOMING_WINDOW_DAYS = 30;

export function billStatus(bill: Bill, today: Date): BillStatus {
  if (bill.paid) return "paid";
  const d = daysUntil(bill.dueDate, today);
  if (d < 0) return "overdue";
  if (d <= DUE_SOON_DAYS) return "due-soon";
  return "upcoming";
}

export interface BillTotals {
  unpaidCents: number;
  unpaidCount: number;
  overdueCents: number;
  overdueCount: number;
  /** Unpaid bills due from today through the next 30 days (overdue excluded). */
  upcomingCents: number;
  upcomingCount: number;
  monthlyEstimateCents: number;
}

export function billTotals(bills: Bill[], today: Date): BillTotals {
  const t: BillTotals = {
    unpaidCents: 0,
    unpaidCount: 0,
    overdueCents: 0,
    overdueCount: 0,
    upcomingCents: 0,
    upcomingCount: 0,
    monthlyEstimateCents: 0,
  };
  for (const b of bills) {
    t.monthlyEstimateCents += monthlyEquivalentCents(b);
    if (b.paid) continue;
    t.unpaidCents += b.amountCents;
    t.unpaidCount++;
    const d = daysUntil(b.dueDate, today);
    if (d < 0) {
      t.overdueCents += b.amountCents;
      t.overdueCount++;
    } else if (d <= UPCOMING_WINDOW_DAYS) {
      t.upcomingCents += b.amountCents;
      t.upcomingCount++;
    }
  }
  return t;
}

/** Next due date for a recurring bill; null for one-time bills. */
export function nextDueDate(dueDate: string, frequency: BillFrequency): string | null {
  const d = parseISODate(dueDate);
  switch (frequency) {
    case "weekly":
      return toISODate(addWeeks(d, 1));
    case "biweekly":
      return toISODate(addWeeks(d, 2));
    case "monthly":
      return toISODate(addMonths(d, 1));
    case "quarterly":
      return toISODate(addMonths(d, 3));
    case "yearly":
      return toISODate(addYears(d, 1));
    case "one-time":
      return null;
  }
}

export function sortBills(bills: Bill[]): Bill[] {
  return bills.slice().sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    return a.dueDate.localeCompare(b.dueDate);
  });
}
