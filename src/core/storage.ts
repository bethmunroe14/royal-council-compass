import {
  SCHEMA_VERSION,
  billSchema,
  chatMessageSchema,
  createDefaultData,
  customAppSchema,
  customPersonaSchema,
  featureIdeaSchema,
  goalSchema,
  reminderTypeSchema,
  shortcutSchema,
  taskTemplateSchema,
  userProfileSchema,
  TASK_CATEGORIES,
  BUILT_IN_REMINDER_TYPES,
  opportunitySchema,
  reminderSchema,
  settingsSchema,
  taskSchema,
  DEFAULT_SETTINGS,
  DEFAULT_PROFILE,
  type AppData,
  type Customization,
} from "./schema";
import { PERSONAS } from "@/features/council/personas";
import { seedStarterTaskTemplates } from "./custom";
import type { ZodTypeAny } from "zod";

export const STORAGE_KEY = "im-ready:data";
export const RECOVERY_BACKUP_KEY = "im-ready:data:recovery-backup";
export const APP_MARKER = "im-ready";

/** Minimal storage interface so the same logic works with localStorage, tests, or a mobile store. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StoredEnvelope {
  app: typeof APP_MARKER;
  version: number;
  savedAt: string;
  data: AppData;
}

export type ParseResult =
  { ok: true; data: AppData; issues: string[]; version: number } | { ok: false; error: string };

export type LoadResult =
  | { status: "empty"; data: AppData }
  | { status: "ok"; data: AppData }
  | { status: "recovered"; data: AppData; issues: string[]; raw: string; backupSaved: boolean }
  | { status: "unreadable"; data: AppData; issues: string[]; raw: string; backupSaved: boolean }
  | { status: "unavailable"; data: AppData; error: string };

export type SaveResult = { ok: true } | { ok: false; error: string };

type Migration = (input: Record<string, unknown>) => Record<string, unknown>;

/** migrations[n] upgrades data stored at version n to version n + 1. */
const migrations: Record<number, Migration> = {
  // v0 = unversioned bare object (early prototypes). Shape is compatible with v1.
  0: (d) => d,
  // v1 -> v2 adds `custom` and `featureIdeas`; missing fields are filled with defaults by normalizeData.
  1: (d) => d,
  // v2 -> v3 adds `goals` and `profile`; missing fields are filled with defaults by normalizeData.
  2: (d) => d,
  // v3 -> v4 records one-time starter routine seeding so deleted starters stay deleted.
  3: (d) => d,
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseList<T>(value: unknown, schema: ZodTypeAny, label: string, issues: string[]): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    issues.push(`${label}: saved value was not a list and could not be read.`);
    return [];
  }
  const out: T[] = [];
  let dropped = 0;
  for (const item of value) {
    const r = schema.safeParse(item);
    if (r.success) out.push(r.data as T);
    else dropped++;
  }
  if (dropped > 0) {
    issues.push(`${label}: ${dropped} item${dropped === 1 ? "" : "s"} could not be read.`);
  }
  return out;
}

function parseNameList(
  value: unknown,
  label: string,
  issues: string[],
  max = 40,
  limit = 200,
): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    issues.push(`${label}: saved value was not a list and could not be read.`);
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  let dropped = 0;
  for (const v of value) {
    if (typeof v !== "string" || !v.trim() || v.trim().length > max) {
      dropped++;
      continue;
    }
    const k = v.trim().toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(v.trim());
  }
  if (dropped > 0)
    issues.push(`${label}: ${dropped} item${dropped === 1 ? "" : "s"} could not be read.`);
  return out.slice(0, limit);
}

function uniqueById<T extends { id: string }>(
  list: T[],
  label: string,
  issues: string[],
  reserved: Set<string> = new Set(),
): T[] {
  const seen = new Set<string>(reserved);
  const out: T[] = [];
  let dupes = 0;
  for (const item of list) {
    if (seen.has(item.id)) {
      dupes++;
      continue;
    }
    seen.add(item.id);
    out.push(item);
  }
  if (dupes > 0) issues.push(`${label}: ${dupes} duplicate item${dupes === 1 ? "" : "s"} skipped.`);
  return out;
}

const BUILT_IN_PERSONA_IDS = new Set(PERSONAS.map((p) => p.id));

export function normalizeCustomization(input: unknown, issues: string[]): Customization {
  const c = createDefaultData().custom;
  if (input === undefined) return c;
  if (!isRecord(input)) {
    issues.push("Customizations: saved value could not be read.");
    return c;
  }
  c.personas = uniqueById(
    parseList(input["personas"], customPersonaSchema, "Added Council members", issues),
    "Added Council members",
    issues,
    BUILT_IN_PERSONA_IDS,
  );
  c.councilOrder = parseNameList(input["councilOrder"], "Council order", issues, 80, 1000);
  c.councilArchived = parseNameList(
    input["councilArchived"],
    "Archived Council members",
    issues,
    80,
    1000,
  );
  c.apps = uniqueById(
    parseList(input["apps"], customAppSchema, "Custom apps", issues),
    "Custom apps",
    issues,
  );
  c.taskCategories = parseNameList(input["taskCategories"], "Task categories", issues).filter(
    (n) => !(TASK_CATEGORIES as readonly string[]).some((b) => b.toLowerCase() === n.toLowerCase()),
  );
  c.taskTemplates = uniqueById(
    parseList(input["taskTemplates"], taskTemplateSchema, "Task templates", issues),
    "Task templates",
    issues,
  );
  c.starterTemplatesSeeded = input["starterTemplatesSeeded"] === true;
  c.reminderTypes = uniqueById(
    parseList(input["reminderTypes"], reminderTypeSchema, "Reminder types", issues),
    "Reminder types",
    issues,
    new Set(BUILT_IN_REMINDER_TYPES.map((t) => t.id)),
  );
  c.shortcuts = uniqueById(
    parseList(input["shortcuts"], shortcutSchema, "Dashboard shortcuts", issues),
    "Dashboard shortcuts",
    issues,
  );
  c.hiddenModules = parseNameList(input["hiddenModules"], "Hidden menu items", issues, 80);

  // Templates must point at a known category.
  const cats = new Set([...TASK_CATEGORIES, ...c.taskCategories].map((x) => x.toLowerCase()));
  c.taskTemplates = c.taskTemplates.map((t) =>
    cats.has(t.category.toLowerCase()) ? t : { ...t, category: "Other" },
  );
  if (!c.starterTemplatesSeeded) {
    c.taskTemplates = seedStarterTaskTemplates(c.taskTemplates);
    c.starterTemplatesSeeded = true;
  }
  return c;
}

/** Normalise any object into valid AppData, collecting human-readable issues. */
export function normalizeData(input: Record<string, unknown>): { data: AppData; issues: string[] } {
  const issues: string[] = [];
  const data = createDefaultData();
  data.custom = normalizeCustomization(input["custom"], issues);
  const knownCategories = new Map(
    [...TASK_CATEGORIES, ...data.custom.taskCategories].map((c) => [c.toLowerCase(), c] as const),
  );
  data.tasks = parseList<AppData["tasks"][number]>(input["tasks"], taskSchema, "Tasks", issues).map(
    (t) => ({
      ...t,
      category: knownCategories.get(t.category.toLowerCase()) ?? "Other",
    }),
  );
  data.featureIdeas = uniqueById(
    parseList(input["featureIdeas"], featureIdeaSchema, "Feature ideas", issues),
    "Feature ideas",
    issues,
  );
  data.bills = parseList(input["bills"], billSchema, "Bills", issues);
  const knownTypes = new Set([
    ...BUILT_IN_REMINDER_TYPES.map((t) => t.id),
    ...data.custom.reminderTypes.map((t) => t.id),
  ]);
  data.reminders = parseList<AppData["reminders"][number]>(
    input["reminders"],
    reminderSchema,
    "Reminders",
    issues,
  ).map((r) => (knownTypes.has(r.type) ? r : { ...r, type: "general" }));
  data.opportunities = parseList(
    input["opportunities"],
    opportunitySchema,
    "Saved opportunities",
    issues,
  );
  data.goals = uniqueById(parseList(input["goals"], goalSchema, "Goals", issues), "Goals", issues);

  const rawChats = input["chats"];
  if (isRecord(rawChats)) {
    for (const [personaId, messages] of Object.entries(rawChats)) {
      data.chats[personaId] = parseList(messages, chatMessageSchema, `Chat (${personaId})`, issues);
    }
  } else if (input["chats"] !== undefined) {
    issues.push("Council chats: saved value could not be read.");
  }

  const rawChecklist = input["guardianChecklist"];
  if (isRecord(rawChecklist)) {
    for (const [k, v] of Object.entries(rawChecklist)) {
      if (typeof v === "boolean") data.guardianChecklist[k] = v;
    }
  }

  if (input["settings"] !== undefined) {
    const rawSettings = input["settings"];
    const s = settingsSchema.safeParse(isRecord(rawSettings) ? rawSettings : {});
    data.settings = s.success ? s.data : { ...DEFAULT_SETTINGS };
    if (!isRecord(input["settings"])) issues.push("Settings could not be read; defaults restored.");
  }
  if (input["profile"] !== undefined) {
    const rawProfile = input["profile"];
    const p = userProfileSchema.safeParse(isRecord(rawProfile) ? rawProfile : {});
    data.profile = p.success ? p.data : { ...DEFAULT_PROFILE };
    if (!isRecord(input["profile"])) issues.push("Profile could not be read; defaults restored.");
  }
  return { data, issues };
}

/** Parse a JSON string (stored data or an imported backup file). Never throws. */
export function parseStoredJson(raw: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "The saved information is not valid JSON." };
  }
  if (!isRecord(parsed))
    return { ok: false, error: "The saved information has an unexpected shape." };

  let version: number;
  let body: Record<string, unknown>;
  if ("version" in parsed && "data" in parsed) {
    const v = parsed["version"];
    const d = parsed["data"];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0) {
      return { ok: false, error: "The saved information has an invalid version number." };
    }
    if (!isRecord(d)) return { ok: false, error: "The saved information has no readable data." };
    version = v;
    body = d;
  } else if (["tasks", "bills", "reminders", "settings"].some((k) => k in parsed)) {
    version = 0;
    body = parsed;
  } else {
    return { ok: false, error: "This doesn’t look like I’m Ready data." };
  }

  if (version > SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This data was saved by a newer version of I’m Ready (v${version}). This version understands up to v${SCHEMA_VERSION}.`,
    };
  }
  for (let v = version; v < SCHEMA_VERSION; v++) {
    const m = migrations[v];
    if (!m) return { ok: false, error: `No upgrade path from data version ${v}.` };
    body = m(body);
  }
  const { data, issues } = normalizeData(body);
  return { ok: true, data, issues, version };
}

export function serializeData(data: AppData, now: Date = new Date()): string {
  const envelope: StoredEnvelope = {
    app: APP_MARKER,
    version: SCHEMA_VERSION,
    savedAt: now.toISOString(),
    data,
  };
  return JSON.stringify(envelope);
}

function trySaveBackup(storage: StorageLike, raw: string): boolean {
  try {
    storage.setItem(RECOVERY_BACKUP_KEY, raw);
    return storage.getItem(RECOVERY_BACKUP_KEY) === raw;
  } catch {
    return false;
  }
}

/**
 * Load data. Malformed data is never silently thrown away: the original text is
 * copied to a recovery key and returned so the UI can offer a download.
 */
export function loadAppData(storage: StorageLike | null): LoadResult {
  if (!storage) {
    return {
      status: "unavailable",
      data: createDefaultData(),
      error: "This browser is blocking local storage, so nothing can be saved on this device.",
    };
  }
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      status: "unavailable",
      data: createDefaultData(),
      error: "This browser is blocking local storage, so nothing can be saved on this device.",
    };
  }
  if (raw === null || raw === "") return { status: "empty", data: createDefaultData() };

  const result = parseStoredJson(raw);
  if (!result.ok) {
    return {
      status: "unreadable",
      data: createDefaultData(),
      issues: [result.error],
      raw,
      backupSaved: trySaveBackup(storage, raw),
    };
  }
  if (result.issues.length > 0) {
    return {
      status: "recovered",
      data: result.data,
      issues: result.issues,
      raw,
      backupSaved: trySaveBackup(storage, raw),
    };
  }
  return { status: "ok", data: result.data };
}

export function saveAppData(storage: StorageLike | null, data: AppData): SaveResult {
  if (!storage) return { ok: false, error: "Local storage is not available in this browser." };
  try {
    storage.setItem(STORAGE_KEY, serializeData(data));
    return { ok: true };
  } catch (e) {
    const name = e instanceof Error ? e.name : "";
    if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
      return {
        ok: false,
        error: "This browser’s storage is full. Export a backup, then remove old items or chats.",
      };
    }
    return {
      ok: false,
      error: "Your browser refused to save. Your latest change is only in this open tab.",
    };
  }
}

/** Safely get window.localStorage (access itself can throw when storage is blocked). */
export function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    const s = window.localStorage;
    const probe = "im-ready:probe";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}
