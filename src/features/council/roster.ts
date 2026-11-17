import { PERSONAS, type Persona } from "./personas";
import type { CustomPersona, Customization } from "@/core/schema";

/** A Council member as shown in the app: one of the 24 built-ins or an owner-added member. */
export interface CouncilMember extends Persona {
  source: "built-in" | "custom";
  archived: boolean;
  imageDataUrl?: string | null | undefined;
  description?: string | undefined;
}

export const CUSTOM_PERSONA_PREFIX = "custom-";

/** Turns an owner-added profile into a full persona so chat, avatars and invites work the same way. */
export function customToMember(c: CustomPersona, archived: boolean): CouncilMember {
  const first = c.name.split(" ")[0] ?? c.name;
  return {
    id: c.id,
    name: c.name,
    specialty: c.specialty,
    emoji: c.emoji,
    tone: c.tone,
    tagline: c.tagline || `${c.specialty}, at your service.`,
    personality: c.personality || "A new member of the Royal AI Council.",
    skills: c.skills.length ? c.skills : [c.specialty],
    greeting: c.greeting || `Hello, Your Majesty! I’m ${first}. How can I help today?`,
    opener: "Let’s look at this together.",
    signoff: `${first} is here whenever you need me.`,
    source: "custom",
    archived,
    imageDataUrl: c.imageDataUrl,
    description: c.description,
  };
}

/**
 * Builds the full roster: all built-in members (never removed) plus owner-added
 * ones, sorted by the saved order. Ids missing from the saved order keep their
 * natural position after the ordered ones. There is no member limit.
 */
export function buildRoster(custom: Pick<Customization, "personas" | "councilOrder" | "councilArchived">): CouncilMember[] {
  const archived = new Set(custom.councilArchived);
  const all: CouncilMember[] = [
    ...PERSONAS.map((p) => ({ ...p, source: "built-in" as const, archived: archived.has(p.id) })),
    ...custom.personas.map((c) => customToMember(c, archived.has(c.id))),
  ];
  const rank = new Map(custom.councilOrder.map((id, i) => [id, i]));
  return all
    .map((m, natural) => ({ m, natural }))
    .sort((a, b) => {
      const ra = rank.get(a.m.id);
      const rb = rank.get(b.m.id);
      if (ra !== undefined && rb !== undefined) return ra - rb;
      if (ra !== undefined) return -1;
      if (rb !== undefined) return 1;
      return a.natural - b.natural;
    })
    .map((x) => x.m);
}

export function rosterIds(roster: CouncilMember[]): string[] {
  return roster.map((m) => m.id);
}
