import {
  BUILT_IN_REMINDER_TYPES,
  STARTER_TASK_TEMPLATES,
  TASK_CATEGORIES,
  type AppData,
  type AppStatus,
  type IdeaStatus,
  type ReminderType,
  type TaskTemplate,
  type Task,
} from "./schema";
import { addDays, toISODate } from "./dates";
import { createId } from "./ids";
import { removeById, upsertById } from "./collections";

export const APP_STATUS_LABELS: Record<AppStatus, string> = {
  "not-connected": "Not connected",
  "link-only": "Website link only",
  "wish-list": "Want to connect later",
};

export const APP_STATUS_HINTS: Record<AppStatus, string> = {
  "not-connected": "Saved as a card. I’m Ready does not connect to it.",
  "link-only": "Opens the website in a new tab. No data is shared or synced.",
  "wish-list": "A note-to-self for a future connection. Nothing is connected.",
};

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  idea: "Idea",
  planned: "Planned",
  "in-progress": "In progress",
  done: "Done",
};

export const APP_CATEGORIES = [
  "Calendar",
  "Email",
  "Money & banking",
  "Health",
  "Shopping",
  "Smart home",
  "Entertainment",
  "Work",
  "Other",
] as const;

/** Built-in categories first, then owner-added ones (case-insensitive de-duplication). */
export function allTaskCategories(custom: string[]): string[] {
  return uniqueNames([...TASK_CATEGORIES, ...custom]);
}

export function uniqueNames(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const v = raw.trim();
    const k = v.toLowerCase();
    if (!v || seen.has(k)) continue;
    seen.add(k);
    out.push(v);
  }
  return out;
}

export function isBuiltInCategory(name: string): boolean {
  return (TASK_CATEGORIES as readonly string[]).some(
    (c) => c.toLowerCase() === name.trim().toLowerCase(),
  );
}

/** Validates a new category name against built-in and existing names. Returns an error message or null. */
export function validateCategoryName(name: string, existing: string[]): string | null {
  const v = name.trim();
  if (!v) return "Type a category name.";
  if (v.length > 40) return "Keep category names under 40 characters.";
  if (allTaskCategories(existing).some((c) => c.toLowerCase() === v.toLowerCase()))
    return "That category already exists.";
  return null;
}

/** Removes an owner-added category and moves its tasks (and templates) to "Other". */
export function removeTaskCategory(data: AppData, name: string): AppData {
  const k = name.toLowerCase();
  const moveTask = (t: Task) => (t.category.toLowerCase() === k ? { ...t, category: "Other" } : t);
  const moveTpl = (t: TaskTemplate) =>
    t.category.toLowerCase() === k ? { ...t, category: "Other" } : t;
  return {
    ...data,
    tasks: data.tasks.map(moveTask),
    custom: {
      ...data.custom,
      taskCategories: data.custom.taskCategories.filter((c) => c.toLowerCase() !== k),
      taskTemplates: data.custom.taskTemplates.map(moveTpl),
    },
  };
}

export function allReminderTypes(custom: ReminderType[]): ReminderType[] {
  const builtIn: ReminderType[] = BUILT_IN_REMINDER_TYPES.map((t) => ({ ...t }));
  const ids = new Set(builtIn.map((t) => t.id));
  return [...builtIn, ...custom.filter((t) => !ids.has(t.id))];
}

export function isBuiltInReminderType(id: string): boolean {
  return BUILT_IN_REMINDER_TYPES.some((t) => t.id === id);
}

/** Removes an owner-added reminder type; reminders using it become "General". */
export function removeReminderType(data: AppData, id: string): AppData {
  if (isBuiltInReminderType(id)) return data;
  return {
    ...data,
    reminders: data.reminders.map((r) => (r.type === id ? { ...r, type: "general" } : r)),
    custom: { ...data.custom, reminderTypes: data.custom.reminderTypes.filter((t) => t.id !== id) },
  };
}

/** Builds a task draft from a template. Due date is relative to `today`. */
export function taskFromTemplate(
  t: TaskTemplate,
  today: Date,
): Pick<Task, "title" | "notes" | "priority" | "category" | "dueDate"> {
  return {
    title: t.title,
    notes: t.notes,
    priority: t.priority,
    category: t.category,
    dueDate: t.dueInDays === null ? null : toISODate(addDays(today, t.dueInDays)),
  };
}

/** Creates a new, incomplete task. The template ID and creation time are never reused. */
export function createTaskFromTemplate(
  t: TaskTemplate,
  today: Date,
  id = createId(),
  now = new Date(),
): Task {
  return {
    ...taskFromTemplate(t, today),
    id,
    completed: false,
    createdAt: now.toISOString(),
    completedAt: null,
  };
}

/** Adds only missing starters, never replacing a saved ID or a user's template with the same name. */
export function seedStarterTaskTemplates(existing: TaskTemplate[]): TaskTemplate[] {
  const ids = new Set(existing.map((t) => t.id));
  const names = new Set(existing.map((t) => t.name.trim().toLowerCase()));
  const missing = STARTER_TASK_TEMPLATES.filter(
    (t) => !ids.has(t.id) && !names.has(t.name.toLowerCase()),
  ).map((t) => ({ ...t }));
  return missing.length > 0 ? [...existing, ...missing] : existing;
}

export function isStarterTaskTemplate(id: string): boolean {
  return STARTER_TASK_TEMPLATES.some((t) => t.id === id);
}

export function upsertTaskTemplate(data: AppData, template: TaskTemplate): AppData {
  return {
    ...data,
    custom: { ...data.custom, taskTemplates: upsertById(data.custom.taskTemplates, template) },
  };
}

export function removeTaskTemplate(data: AppData, id: string): AppData {
  return {
    ...data,
    custom: { ...data.custom, taskTemplates: removeById(data.custom.taskTemplates, id) },
  };
}

/** Moves `id` one step up (-1) or down (+1) in `order`. Returns a new array. */
export function moveId(order: string[], id: string, dir: -1 | 1): string[] {
  const i = order.indexOf(id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= order.length) return order;
  const next = order.slice();
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

/** Moves an item in an id-bearing list one step up or down. */
export function moveItem<T extends { id: string }>(list: T[], id: string, dir: -1 | 1): T[] {
  const order = moveId(
    list.map((x) => x.id),
    id,
    dir,
  );
  const byId = new Map(list.map((x) => [x.id, x]));
  return order.map((k) => byId.get(k)!);
}
