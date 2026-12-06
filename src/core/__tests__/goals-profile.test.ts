import { describe, expect, it } from "vitest";
import { parseStoredJson, serializeData } from "../storage";
import { createDefaultData, SCHEMA_VERSION } from "../schema";
import { summarizeData } from "../backup";

describe("Goals and Profile storage (v2 -> v3)", () => {
  it("upgrades v2 saved data cleanly with default profile and empty goals", () => {
    const v2 = JSON.stringify({
      app: "im-ready",
      version: 2,
      savedAt: "2026-11-21T00:00:00.000Z",
      data: {
        tasks: [],
        bills: [],
        reminders: [],
        opportunities: [],
        chats: {},
        guardianChecklist: {},
        settings: { displayName: "Beth", currency: "CAD" },
        custom: { personas: [], councilOrder: [], councilArchived: [], apps: [], taskCategories: [], taskTemplates: [], reminderTypes: [], shortcuts: [], hiddenModules: [] },
        featureIdeas: [],
      },
    });
    const parsed = parseStoredJson(v2);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.issues).toEqual([]);
    expect(parsed.data.settings.displayName).toBe("Beth");
    expect(parsed.data.goals).toEqual([]);
    expect(parsed.data.profile.communicationStyle).toBe("clear-short");
    expect(parsed.data.profile.learningPreference).toBe("demonstrations");
  });

  it("round-trips goals and profile at the current schema version", () => {
    const d = createDefaultData();
    d.goals.push({
      id: "g-1",
      title: "Build emergency fund",
      category: "Money",
      targetDate: "2027-06-01",
      progress: 40,
      status: "active",
      nextStep: "Save $25 this Friday",
      notes: "Keep in savings",
      createdAt: "2026-12-06T00:00:00.000Z",
      updatedAt: "2026-12-06T00:00:00.000Z",
    });
    d.profile = {
      communicationStyle: "step-by-step",
      learningPreference: "hands-on",
      pace: "gentle",
      focusAreas: "Bills and calm routines",
      strengths: "Creativity",
      supportNotes: "Short checklists help",
    };

    const raw = serializeData(d);
    expect(JSON.parse(raw).version).toBe(SCHEMA_VERSION);
    const parsed = parseStoredJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.goals[0]?.title).toBe("Build emergency fund");
    expect(parsed.data.goals[0]?.progress).toBe(40);
    expect(parsed.data.profile.pace).toBe("gentle");
    expect(summarizeData(parsed.data)).toContain("1 goals");
  });

  it("recovers from invalid goal entries and malformed profile without discarding valid items", () => {
    const raw = JSON.stringify({
      version: SCHEMA_VERSION,
      data: {
        goals: [
          { id: "g-good", title: "Walk daily", category: "Health", targetDate: null, progress: 50, status: "active", nextStep: "", notes: "", createdAt: "2026-12-06T00:00:00.000Z", updatedAt: "2026-12-06T00:00:00.000Z" },
          { id: "", title: "" },
        ],
        profile: "not-an-object",
      },
    });
    const parsed = parseStoredJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.goals).toHaveLength(1);
    expect(parsed.data.goals[0]?.id).toBe("g-good");
    expect(parsed.data.profile.communicationStyle).toBe("clear-short");
    expect(parsed.issues.length).toBeGreaterThanOrEqual(2);
  });
});