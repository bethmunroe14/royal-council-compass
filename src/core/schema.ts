import { z } from "zod";
import { IMAGE_DATA_URL_RE, MAX_IMAGE_DATA_URL_LENGTH, safeExternalUrl } from "./urls";

/** Bump when the stored shape changes, and add a migration in storage.ts. */
export const SCHEMA_VERSION = 4;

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
export const IDEA_STATUSES = ["idea", "planned", "in-progress", "done"] as const;
export const APP_STATUSES = ["not-connected", "link-only", "wish-list"] as const;
export const PERSONA_TONES = [
  "turquoise",
  "purple",
  "pink",
  "green",
  "yellow",
  "gold",
  "silver",
] as const;
export const GOAL_STATUSES = ["active", "paused", "completed"] as const;
export const GOAL_CATEGORIES = [
  "Life",
  "Money",
  "Health",
  "Learning",
  "Creative",
  "Career",
  "Personal",
] as const;
export const COMMUNICATION_STYLES = [
  "clear-short",
  "step-by-step",
  "warm-encouraging",
  "detailed",
] as const;
export const LEARNING_PREFERENCES = [
  "visual",
  "demonstrations",
  "reading",
  "hands-on",
  "listening",
] as const;
export const PACE_PREFERENCES = ["steady", "gentle", "quick"] as const;
export const BUILT_IN_REMINDER_TYPES = [
  { id: "general", name: "General", emoji: "🔔" },
  { id: "appointment", name: "Appointment", emoji: "📅" },
  { id: "medication", name: "Medication", emoji: "💊" },
  { id: "bill", name: "Bill", emoji: "🧾" },
  { id: "call", name: "Call someone", emoji: "📞" },
  { id: "birthday", name: "Birthday", emoji: "🎂" },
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
  /** Built-in or owner-added category; unknown names fall back to "Other" in storage.normalizeData. */
  category: z.string().trim().min(1).max(40).catch("Other"),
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
  type: z.string().max(80).catch("general"),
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

const shortText = (max: number) => z.string().trim().max(max).catch("");
const emoji = z.string().trim().min(1).max(16).catch("✨");
const safeUrl = z
  .string()
  .max(2000)
  .transform((v) => safeExternalUrl(v) ?? "")
  .catch("");

export const customPersonaSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(60),
  emoji,
  imageDataUrl: z
    .string()
    .max(MAX_IMAGE_DATA_URL_LENGTH)
    .regex(IMAGE_DATA_URL_RE)
    .nullable()
    .catch(null),
  tone: z.enum(PERSONA_TONES).catch("turquoise"),
  specialty: z.string().trim().min(1).max(80),
  tagline: shortText(140),
  personality: shortText(600),
  description: shortText(2000),
  skills: z.array(z.string().trim().min(1).max(60)).max(12).catch([]),
  greeting: shortText(300),
  createdAt: timestamp,
});

export const customAppSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().max(40).catch("Other"),
  icon: emoji,
  url: safeUrl,
  notes: shortText(2000),
  status: z.enum(APP_STATUSES).catch("not-connected"),
  createdAt: timestamp,
});

export const taskTemplateSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(300),
  notes: shortText(5000),
  priority: z.enum(PRIORITIES).catch("medium"),
  category: z.string().trim().min(1).max(40).catch("Other"),
  dueInDays: z.number().int().min(0).max(365).nullable().catch(null),
});

export const reminderTypeSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(40),
  emoji,
});

export const shortcutSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().trim().min(1).max(40),
  kind: z.enum(["module", "url"]),
  /** Module id from src/config/modules.ts, or an http(s) URL. */
  target: z.string().trim().min(1).max(2000),
});

export const featureIdeaSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1).max(200),
  details: shortText(5000),
  status: z.enum(IDEA_STATUSES).catch("idea"),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const goalSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1).max(200),
  category: z.enum(GOAL_CATEGORIES).catch("Personal"),
  targetDate: isoDate.nullable().catch(null),
  progress: z.number().int().min(0).max(100).catch(0),
  status: z.enum(GOAL_STATUSES).catch("active"),
  nextStep: shortText(300),
  notes: shortText(5000),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const userProfileSchema = z.object({
  communicationStyle: z.enum(COMMUNICATION_STYLES).catch("clear-short"),
  learningPreference: z.enum(LEARNING_PREFERENCES).catch("demonstrations"),
  pace: z.enum(PACE_PREFERENCES).catch("steady"),
  focusAreas: shortText(600),
  strengths: shortText(600),
  supportNotes: shortText(1000),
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

export type IdeaStatus = (typeof IDEA_STATUSES)[number];
export type AppStatus = (typeof APP_STATUSES)[number];
export type PersonaTone = (typeof PERSONA_TONES)[number];
export type GoalStatus = (typeof GOAL_STATUSES)[number];
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];
export type CommunicationStyle = (typeof COMMUNICATION_STYLES)[number];
export type LearningPreference = (typeof LEARNING_PREFERENCES)[number];
export type PacePreference = (typeof PACE_PREFERENCES)[number];
export type Task = z.infer<typeof taskSchema>;
export type CustomPersona = z.infer<typeof customPersonaSchema>;
export type CustomApp = z.infer<typeof customAppSchema>;
export type TaskTemplate = z.infer<typeof taskTemplateSchema>;
export type ReminderType = z.infer<typeof reminderTypeSchema>;

/** Optional built-in starting points. They are copied into local data once, then owned by the user. */
export const STARTER_TASK_TEMPLATES = [
  {
    id: "starter-morning-kickstart",
    name: "Morning Kickstart",
    title: "Start my morning routine",
    notes:
      "Drink some water, open the curtains, review today’s top priorities, and take one small first step.",
    priority: "medium",
    category: "Personal",
    dueInDays: 0,
  },
  {
    id: "starter-weekly-bills-mail-review",
    name: "Weekly Bills & Mail Review",
    title: "Review bills and mail",
    notes:
      "Open the mail, check upcoming bills, and note anything that needs action. Use this routine again next week.",
    priority: "high",
    category: "Money",
    dueInDays: 0,
  },
  {
    id: "starter-weekly-reset",
    name: "Weekly Reset",
    title: "Do my weekly reset",
    notes:
      "Clear one small space, review the week ahead, check unfinished tasks, and choose a manageable next step.",
    priority: "medium",
    category: "Home",
    dueInDays: 0,
  },
  {
    id: "starter-evening-wind-down",
    name: "Evening Wind-Down",
    title: "Start my evening wind-down",
    notes:
      "Put things away, prepare what you need for tomorrow, and choose a calming way to finish the day.",
    priority: "low",
    category: "Health",
    dueInDays: 0,
  },
] satisfies readonly TaskTemplate[];

export function createStarterTaskTemplates(): TaskTemplate[] {
  return STARTER_TASK_TEMPLATES.map((template) => ({ ...template }));
}
export type Shortcut = z.infer<typeof shortcutSchema>;
export type FeatureIdea = z.infer<typeof featureIdeaSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
export type Bill = z.infer<typeof billSchema>;
export type Reminder = z.infer<typeof reminderSchema>;
export type Opportunity = z.infer<typeof opportunitySchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type Settings = z.infer<typeof settingsSchema>;

/** Everything the owner adds to extend I’m Ready. */
export interface Customization {
  personas: CustomPersona[];
  /** Display order of Council member ids (built-in and custom). Missing ids go to the end. */
  councilOrder: string[];
  /** Council member ids that are archived (hidden from the roster, never deleted for built-ins). */
  councilArchived: string[];
  apps: CustomApp[];
  taskCategories: string[];
  taskTemplates: TaskTemplate[];
  /** Prevents a deleted starter routine from being seeded again on the next load. */
  starterTemplatesSeeded: boolean;
  reminderTypes: ReminderType[];
  shortcuts: Shortcut[];
  /** Module ids hidden from the main menu. */
  hiddenModules: string[];
}

export function createDefaultCustomization(): Customization {
  return {
    personas: [],
    councilOrder: [],
    councilArchived: [],
    apps: [],
    taskCategories: [],
    taskTemplates: createStarterTaskTemplates(),
    starterTemplatesSeeded: true,
    reminderTypes: [],
    shortcuts: [],
    hiddenModules: [],
  };
}

export interface AppData {
  tasks: Task[];
  bills: Bill[];
  reminders: Reminder[];
  opportunities: Opportunity[];
  goals: Goal[];
  chats: Record<string, ChatMessage[]>;
  guardianChecklist: Record<string, boolean>;
  settings: Settings;
  profile: UserProfile;
  custom: Customization;
  featureIdeas: FeatureIdea[];
}

export const DEFAULT_SETTINGS: Settings = {
  displayName: "Queen",
  currency: "CAD",
  textScale: 100,
  reduceMotion: false,
  highContrast: false,
  notificationsEnabled: false,
};

export const DEFAULT_PROFILE: UserProfile = {
  communicationStyle: "clear-short",
  learningPreference: "demonstrations",
  pace: "steady",
  focusAreas: "",
  strengths: "",
  supportNotes: "",
};

export function createDefaultData(): AppData {
  return {
    tasks: [],
    bills: [],
    reminders: [],
    opportunities: [],
    goals: [],
    chats: {},
    guardianChecklist: {},
    settings: { ...DEFAULT_SETTINGS },
    profile: { ...DEFAULT_PROFILE },
    custom: createDefaultCustomization(),
    featureIdeas: [],
  };
}
