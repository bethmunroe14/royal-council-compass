import type { Reminder } from "./schema";
import { parseLocalDateTime } from "./dates";

export type ReminderStatus = "done" | "overdue" | "due-soon" | "upcoming";

export const REMINDER_DUE_SOON_HOURS = 24;

export function reminderStatus(r: Reminder, now: Date): ReminderStatus {
  if (r.done) return "done";
  const diffMs = parseLocalDateTime(r.dueAt).getTime() - now.getTime();
  if (diffMs < 0) return "overdue";
  if (diffMs <= REMINDER_DUE_SOON_HOURS * 3600_000) return "due-soon";
  return "upcoming";
}

/** Reminders that have come due and have not been announced yet. */
export function remindersToAnnounce(list: Reminder[], now: Date): Reminder[] {
  return list.filter(
    (r) => !r.done && !r.notifiedAt && parseLocalDateTime(r.dueAt).getTime() <= now.getTime(),
  );
}

export function sortReminders(list: Reminder[]): Reminder[] {
  return list.slice().sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.dueAt.localeCompare(b.dueAt);
  });
}
