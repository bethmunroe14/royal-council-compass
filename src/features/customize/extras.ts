import { getModule, type ModulePath } from "@/config/modules";
import { PRIORITIES, type Priority, type Shortcut, type TaskTemplate } from "@/core/schema";
import { allTaskCategories } from "@/core/custom";
import { safeExternalUrl } from "@/core/urls";
import { parseDueInDays } from "./validation";

export interface TemplateDraft {
  name: string;
  title: string;
  notes: string;
  priority: string;
  category: string;
  dueInDays: string;
}

type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

/** Checks a task template form. Names must be unique (case-insensitive) apart from the one being edited. */
export function validateTemplate(
  draft: TemplateDraft,
  existing: TaskTemplate[],
  customCategories: string[],
  id: string,
): Result<TaskTemplate> {
  const errors: Record<string, string> = {};
  const name = draft.name.trim();
  const title = draft.title.trim();
  if (!name) errors["name"] = "Give the template a name.";
  else if (name.length > 80) errors["name"] = "Keep the name under 80 characters.";
  else if (existing.some((t) => t.id !== id && t.name.toLowerCase() === name.toLowerCase()))
    errors["name"] = "You already have a template with that name.";
  if (!title) errors["title"] = "Type the task this template creates.";
  else if (title.length > 300) errors["title"] = "Keep the task under 300 characters.";
  const category = allTaskCategories(customCategories).find((c) => c.toLowerCase() === draft.category.trim().toLowerCase());
  if (!category) errors["category"] = "Choose a category.";
  const priority = (PRIORITIES as readonly string[]).includes(draft.priority) ? (draft.priority as Priority) : null;
  if (!priority) errors["priority"] = "Choose a priority.";
  const due = parseDueInDays(draft.dueInDays);
  if (!due.ok) errors["dueInDays"] = "Use a whole number from 0 to 365, or leave it blank.";
  if (Object.keys(errors).length > 0 || !category || !priority || !due.ok) return { ok: false, errors };
  return {
    ok: true,
    value: { id, name, title, notes: draft.notes.trim().slice(0, 5000), priority, category, dueInDays: due.value },
  };
}

export interface ShortcutDraft {
  label: string;
  kind: "module" | "url";
  target: string;
}

export const MAX_SHORTCUTS = 12;

/** Checks a dashboard shortcut form. Website links must be http(s); sections must exist. */
export function validateShortcut(draft: ShortcutDraft, existing: Shortcut[], id: string): Result<Shortcut> {
  const errors: Record<string, string> = {};
  const label = draft.label.trim();
  if (!label) errors["label"] = "Give the shortcut a name.";
  else if (label.length > 40) errors["label"] = "Keep the name under 40 characters.";
  else if (existing.some((s) => s.id !== id && s.label.toLowerCase() === label.toLowerCase()))
    errors["label"] = "You already have a shortcut with that name.";
  if (!existing.some((s) => s.id === id) && existing.length >= MAX_SHORTCUTS)
    errors["label"] = `You can keep up to ${MAX_SHORTCUTS} shortcuts. Remove one first.`;
  let target = draft.target.trim();
  if (draft.kind === "module") {
    if (!getModule(target)) errors["target"] = "Choose a section.";
  } else {
    const url = safeExternalUrl(target);
    if (!url) errors["target"] = "Type a full website address, like https://example.com.";
    else target = url;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { id, label, kind: draft.kind, target } };
}

export type ResolvedShortcut = { kind: "module"; to: ModulePath } | { kind: "url"; href: string };

/** Turns a stored shortcut into a safe destination, or null if it no longer points anywhere valid. */
export function resolveShortcut(s: Shortcut): ResolvedShortcut | null {
  if (s.kind === "module") {
    const m = getModule(s.target);
    return m ? { kind: "module", to: m.to } : null;
  }
  const href = safeExternalUrl(s.target);
  return href ? { kind: "url", href } : null;
}
