import type { CouncilMember } from "./roster";
import { detectTopic, generateDemoReply, type DemoReply } from "./replies";

/**
 * Council meeting modes (local demo only — no AI model is called):
 * - together: ask one question, several chosen members answer in turn.
 * - compare: the same answers shown side by side.
 * - smart: I’m Ready picks the best-matching member for the question.
 * "One AI" conversations use the existing per-member chat screen.
 */
export type MeetingMode = "together" | "compare" | "smart";
export const MAX_MEETING_MEMBERS = 6;
export const MIN_COMPARE_MEMBERS = 2;

export interface SmartPick {
  member: CouncilMember;
  reason: string;
}

const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

/** Picks the active member whose specialty best fits the question. Returns null with no active members. */
export function pickSmartMember(question: string, members: CouncilMember[]): SmartPick | null {
  const active = members.filter((m) => !m.archived);
  if (active.length === 0) return null;
  const topic = detectTopic(question);
  if (topic) {
    const match = active.find((m) => m.topic === topic) ?? (topic === "work" ? active.find((m) => m.topic === "research") : undefined);
    if (match) return { member: match, reason: `Your question sounds like ${topic === "quickwins" ? "tasks" : topic}, which is ${match.name}’s specialty.` };
  }
  const q = new Set(words(question));
  let best: { m: CouncilMember; score: number } | null = null;
  for (const m of active) {
    const score = words([m.specialty, ...m.skills].join(" ")).filter((w) => q.has(w)).length;
    if (score > 0 && (!best || score > best.score)) best = { m, score };
  }
  if (best) return { member: best.m, reason: `${best.m.name}’s skills match words in your question.` };
  const first = active[0]!;
  return { member: first, reason: `No clear specialty match, so ${first.name} (first on your Council) will start. Any member can help.` };
}

/** Validates a meeting member selection for the chosen mode. Returns an error message or null. */
export function validateMeetingSelection(mode: MeetingMode, ids: string[]): string | null {
  if (mode === "smart") return null;
  const min = mode === "compare" ? MIN_COMPARE_MEMBERS : 1;
  if (ids.length < min) return mode === "compare" ? "Choose at least 2 Council members to compare." : "Choose at least 1 Council member.";
  if (ids.length > MAX_MEETING_MEMBERS) return `Choose up to ${MAX_MEETING_MEMBERS} members at a time.`;
  return null;
}

export interface MeetingAnswer {
  member: CouncilMember;
  reply: DemoReply;
}

/** Builds sample answers from each selected member, in selection order. */
export function meetingAnswers(question: string, members: CouncilMember[], ids: string[]): MeetingAnswer[] {
  const byId = new Map(members.map((m) => [m.id, m]));
  return ids
    .map((id) => byId.get(id))
    .filter((m): m is CouncilMember => !!m && !m.archived)
    .map((member, i) => ({ member, reply: generateDemoReply(member, question, i) }));
}
