import type { AppData } from "./schema";
import { parseStoredJson, serializeData, type ParseResult } from "./storage";
import { format } from "date-fns";

export function createBackupJson(data: AppData, now: Date = new Date()): string {
  return JSON.stringify(JSON.parse(serializeData(data, now)), null, 2);
}

export function backupFilename(now: Date = new Date()): string {
  return `im-ready-backup-${format(now, "yyyy-MM-dd-HHmm")}.json`;
}

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: "That file is larger than 5 MB, which is too big for a backup." };
  }
  return parseStoredJson(text);
}

export function summarizeData(d: AppData): string {
  const chats = Object.values(d.chats).reduce((n, m) => n + m.length, 0);
  return [
    `${d.tasks.length} tasks`,
    `${d.goals.length} goals`,
    `${d.bills.length} bills`,
    `${d.reminders.length} reminders`,
    `${d.opportunities.length} saved opportunities`,
    `${chats} chat messages`,
    `${d.custom.personas.length} added Council members`,
    `${d.custom.apps.length} custom apps`,
    `${d.featureIdeas.length} feature ideas`,
  ].join(", ");
}

/** Trigger a file download in the browser. Call only from an event handler. */
export function downloadText(filename: string, text: string, type = "application/json") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
