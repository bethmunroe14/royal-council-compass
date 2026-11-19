import { allReminderTypes } from "@/core/custom";
import type { ReminderType } from "@/core/schema";

/** Returns an error message for a new reminder type name, or null when it can be added. */
export function validateReminderTypeName(name: string, custom: ReminderType[]): string | null {
  const v = name.trim();
  if (!v) return "Type a name for the reminder type.";
  if (v.length > 40) return "Keep the name under 40 characters.";
  if (allReminderTypes(custom).some((t) => t.name.toLowerCase() === v.toLowerCase())) return "That reminder type already exists.";
  return null;
}

/** Due-in-days input: blank means no due date; otherwise a whole number from 0 to 365. */
export function parseDueInDays(input: string): { ok: true; value: number | null } | { ok: false } {
  const v = input.trim();
  if (!v) return { ok: true, value: null };
  if (!/^\d{1,3}$/.test(v)) return { ok: false };
  const n = Number(v);
  return n <= 365 ? { ok: true, value: n } : { ok: false };
}
