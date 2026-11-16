import { describe, expect, it } from "vitest";
import { billStatus, billTotals, monthlyEquivalentCents, nextDueDate } from "../bills";
import type { Bill } from "../schema";
import { parseAmountToCents } from "../money";

const today = new Date(2026, 10, 16); // Nov 16 2026
const bill = (o: Partial<Bill>): Bill => ({
  id: Math.random().toString(),
  name: "Bill",
  amountCents: 10000,
  dueDate: "2026-11-20",
  frequency: "monthly",
  paid: false,
  notes: "",
  createdAt: "",
  ...o,
});

describe("bills", () => {
  it("normalises frequencies to a monthly estimate", () => {
    expect(monthlyEquivalentCents({ amountCents: 1200, frequency: "weekly" })).toBe(5200);
    expect(monthlyEquivalentCents({ amountCents: 1200, frequency: "biweekly" })).toBe(2600);
    expect(monthlyEquivalentCents({ amountCents: 1200, frequency: "yearly" })).toBe(100);
    expect(monthlyEquivalentCents({ amountCents: 1200, frequency: "quarterly" })).toBe(400);
    expect(monthlyEquivalentCents({ amountCents: 1200, frequency: "one-time" })).toBe(0);
  });

  it("totals unpaid, overdue and upcoming bills", () => {
    const t = billTotals(
      [
        bill({ amountCents: 5000, dueDate: "2026-11-10" }), // overdue
        bill({ amountCents: 2000, dueDate: "2026-11-25" }), // upcoming
        bill({ amountCents: 9999, dueDate: "2027-03-01" }), // later
        bill({ amountCents: 7000, paid: true }),
      ],
      today,
    );
    expect(t.unpaidCents).toBe(16999);
    expect(t.overdueCents).toBe(5000);
    expect(t.upcomingCents).toBe(2000);
    expect(t.monthlyEstimateCents).toBe(5000 + 2000 + 9999 + 7000);
  });

  it("classifies due status", () => {
    expect(billStatus(bill({ dueDate: "2026-11-15" }), today)).toBe("overdue");
    expect(billStatus(bill({ dueDate: "2026-11-23" }), today)).toBe("due-soon");
    expect(billStatus(bill({ dueDate: "2026-12-30" }), today)).toBe("upcoming");
    expect(billStatus(bill({ paid: true, dueDate: "2026-11-01" }), today)).toBe("paid");
  });

  it("advances recurring due dates", () => {
    expect(nextDueDate("2026-01-31", "monthly")).toBe("2026-02-28");
    expect(nextDueDate("2026-11-16", "biweekly")).toBe("2026-11-30");
    expect(nextDueDate("2026-11-16", "one-time")).toBeNull();
  });

  it("parses amounts into cents", () => {
    expect(parseAmountToCents("1,234.5")).toBe(123450);
    expect(parseAmountToCents("$12")).toBe(1200);
    expect(parseAmountToCents("12.345")).toBeNull();
    expect(parseAmountToCents("abc")).toBeNull();
    expect(parseAmountToCents("-5")).toBeNull();
  });
});
