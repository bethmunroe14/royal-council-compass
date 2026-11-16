import { z } from "zod";

/** Bump when the stored shape changes, and add a migration in storage.ts. */
export const SCHEMA_VERSION = 1;

export const PRIORITIES = ["low", "medium", "high"] as const;
export const TASK_CATEGORIES = [
  "Home",
  "Work",
  "Health",
  "Money",
  "Family",
  "Errands",
  "Personal",
  "Other",
] as const;
export const BILL_FREQUENCIES = [
  "one-time",
  "weekly",
  "biweekly",
  "monthly",
  "quarterly",
  "yearly",
] as const;
export const OPPORTUNITY_STATUSES = [
  "Interested",
  "Applied",
  "Interview",
  "Offer",
  "Closed",
] as const;
export const CURRENCIES = ["CAD", "USD", "EUR", "GBP", "AUD", "NZD", "MXN", "INR", "JPY"] as const;
export const TEXT_SCALES = [100, 112.5, 125, 150] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Use YYYY-MM-DDTHH:mm");
const timestamp = z.string().catch(() => new Date(0).toISOString());

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(300),
  notes: z.string().max(5000).catch(""),
  dueDate: isoDate.nullable().catch(null),
  priority: z.enum(PRIORITIES).catch("medium"),
  category: z.enum(TASK_CATEGORIES).catch("Other"),
  completed: z.boolean().catch(false),
  createdAt: timestamp,
  completedAt: z.string().nullable().catch(null),
});

export const billSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(200),
  amountCents: z.number().int().nonnegative(),
  dueDate: isoDate,
  frequency: z.enum(BILL_FREQUENCIES).catch("monthly"),
  paid: z.boolean().catch(false),
  notes: z.string().max(5000).catch(""),
  createdAt: timestamp,
});

export const reminderSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(300),
  dueAt: localDateTime,
  notes: z.string().max(5000).catch(""),
  done: z.boolean().catch(false),
  createdAt: timestamp,
  notifiedAt: z.string().nullable().catch(null),
});

export const opportunitySchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  organization: z.string().max(200).catch(""),
  url: z.string().max(2000).catch(""),
  status: z.enum(OPPORTUNITY_STATUSES).catch("Interested"),
  notes: z.string().max(5000).catch(""),
  createdAt: timestamp,
});

export const chatMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "persona", "system"]),
  personaId: z.string().nullable().catch(null),
  text: z.string().max(10000),
  createdAt: timestamp,
});

export const settingsSchema = z.object({
  displayName: z.string().max(60).catch("Queen"),
  currency: z.enum(CURRENCIES).catch("CAD"),
  textScale: z
    .number()
    .refine((n) => (TEXT_SCALES as readonly number[]).includes(n))
    .catch(100),
  reduceMotion: z.boolean().catch(false),
  highContrast: z.boolean().catch(false),
  notificationsEnabled: z.boolean().catch(false),
});

export type Priority = (typeof PRIORITIES)[number];
export type TaskCategory = (typeof TASK_CATEGORIES)[number];
export type BillFrequency = (typeof BILL_FREQUENCIES)[number];
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];
export type TextScale = (typeof TEXT_SCALES)[number];

export type Task = z.infer<typeof taskSchema>;
export type Bill = z.infer<typeof billSchema>;
export type Reminder = z.infer<typeof reminderSchema>;
export type Opportunity = z.infer<typeof opportunitySchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type Settings = z.infer<typeof settingsSchema>;

export interface AppData {
  tasks: Task[];
  bills: Bill[];
  reminders: Reminder[];
  opportunities: Opportunity[];
  chats: Record<string, ChatMessage[]>;
  guardianChecklist: Record<string, boolean>;
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  displayName: "Queen",
  currency: "CAD",
  textScale: 100,
  reduceMotion: false,
  highContrast: false,
  notificationsEnabled: false,
};

export function createDefaultData(): AppData {
  return {
    tasks: [],
    bills: [],
    reminders: [],
    opportunities: [],
    chats: {},
    guardianChecklist: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}
