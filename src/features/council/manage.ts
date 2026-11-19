import type { AppData, CustomPersona } from "@/core/schema";
import { moveId } from "@/core/custom";
import { buildRoster } from "./roster";

/** Moves an active Council member one step; archived members keep their place at the end. */
export function moveCouncilMember(data: AppData, id: string, dir: -1 | 1): AppData {
  const roster = buildRoster(data.custom);
  const active = roster.filter((m) => !m.archived).map((m) => m.id);
  const archived = roster.filter((m) => m.archived).map((m) => m.id);
  return { ...data, custom: { ...data.custom, councilOrder: [...moveId(active, id, dir), ...archived] } };
}

/** Hides a member from the roster. Built-in members are never deleted, only archived. */
export function archiveCouncilMember(data: AppData, id: string): AppData {
  if (data.custom.councilArchived.includes(id)) return data;
  return { ...data, custom: { ...data.custom, councilArchived: [...data.custom.councilArchived, id] } };
}

export function restoreCouncilMember(data: AppData, id: string): AppData {
  return {
    ...data,
    custom: { ...data.custom, councilArchived: data.custom.councilArchived.filter((x) => x !== id) },
  };
}

/** Adds or updates an owner-added member. */
export function saveCustomMember(data: AppData, member: CustomPersona): AppData {
  const exists = data.custom.personas.some((p) => p.id === member.id);
  const personas = exists
    ? data.custom.personas.map((p) => (p.id === member.id ? member : p))
    : [...data.custom.personas, member];
  return { ...data, custom: { ...data.custom, personas } };
}

/** Permanently removes an owner-added member and their demo chat. Built-in ids are ignored. */
export function deleteCustomMember(data: AppData, id: string): AppData {
  if (!data.custom.personas.some((p) => p.id === id)) return data;
  const { [id]: _chat, ...chats } = data.chats;
  return {
    ...data,
    chats,
    custom: {
      ...data.custom,
      personas: data.custom.personas.filter((p) => p.id !== id),
      councilOrder: data.custom.councilOrder.filter((x) => x !== id),
      councilArchived: data.custom.councilArchived.filter((x) => x !== id),
    },
  };
}
