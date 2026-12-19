import { describe, expect, it } from "vitest";
import {
  createTaskFromTemplate,
  removeTaskTemplate,
  seedStarterTaskTemplates,
  upsertTaskTemplate,
} from "../custom";
import { parseStoredJson, serializeData } from "../storage";
import { createDefaultData, STARTER_TASK_TEMPLATES, type TaskTemplate } from "../schema";

const morning = STARTER_TASK_TEMPLATES[0];
if (!morning) throw new Error("Morning starter is missing");
const ownTemplate: TaskTemplate = {
  id: "user-shopping-template",
  name: "Saturday shopping",
  title: "Buy groceries",
  notes: "Check the cupboards first.",
  priority: "medium",
  category: "Errands",
  dueInDays: 2,
};

describe("starter task templates", () => {
  it("provides the four approved starters without sharing mutable objects", () => {
    const data = createDefaultData();
    expect(data.custom.taskTemplates.map((t) => t.name)).toEqual([
      "Morning Kickstart",
      "Weekly Bills & Mail Review",
      "Weekly Reset",
      "Evening Wind-Down",
    ]);
    expect(data.custom.starterTemplatesSeeded).toBe(true);
    expect(data.custom.taskTemplates[0]).not.toBe(STARTER_TASK_TEMPLATES[0]);
  });

  it("seeds only missing starters and never overwrites a saved ID or matching name", () => {
    const renamedStarter = { ...morning, name: "Beth’s own morning" };
    const billsStarter = STARTER_TASK_TEMPLATES[1];
    if (!billsStarter) throw new Error("Bills starter is missing");
    const ownBills = { ...billsStarter, id: "user-bills-template" };
    const seeded = seedStarterTaskTemplates([renamedStarter, ownBills]);

    expect(seeded.slice(0, 2)).toEqual([renamedStarter, ownBills]);
    expect(seeded).toHaveLength(4);
    expect(seeded.filter((t) => t.id === morning.id)).toHaveLength(1);
    expect(seeded.filter((t) => t.name === "Weekly Bills & Mail Review")).toHaveLength(1);
    expect(seedStarterTaskTemplates(seeded)).toBe(seeded);
  });

  it("migrates v3 data once while preserving user templates", () => {
    const oldCustom: Record<string, unknown> = {
      ...createDefaultData().custom,
      taskTemplates: [ownTemplate],
    };
    delete oldCustom["starterTemplatesSeeded"];
    const raw = JSON.stringify({
      app: "im-ready",
      version: 3,
      savedAt: "2026-12-19T00:00:00.000Z",
      data: { ...createDefaultData(), custom: oldCustom },
    });

    const parsed = parseStoredJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.custom.taskTemplates[0]).toEqual(ownTemplate);
    expect(parsed.data.custom.taskTemplates).toHaveLength(5);
    expect(parsed.data.custom.starterTemplatesSeeded).toBe(true);
  });

  it("does not resurrect a starter after the user deletes it", () => {
    const data = removeTaskTemplate(createDefaultData(), morning.id);
    expect(data.custom.taskTemplates.some((t) => t.id === morning.id)).toBe(false);

    const parsed = parseStoredJson(serializeData(data));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.custom.taskTemplates.some((t) => t.id === morning.id)).toBe(false);
    expect(parsed.data.custom.taskTemplates).toHaveLength(3);
  });

  it("normalizes an invalid due offset and removed category without dropping the template", () => {
    const data = createDefaultData();
    data.custom.taskTemplates = [{ ...ownTemplate, category: "Removed category", dueInDays: -2 }];
    const parsed = parseStoredJson(serializeData(data));

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.custom.taskTemplates[0]?.category).toBe("Other");
    expect(parsed.data.custom.taskTemplates[0]?.dueInDays).toBeNull();
  });
});

describe("tasks created from templates", () => {
  it("uses a fresh task ID and creation time, starts incomplete, and adds the due offset", () => {
    const task = createTaskFromTemplate(
      ownTemplate,
      new Date(2026, 11, 19, 12),
      "fresh-task-id",
      new Date("2026-12-19T15:30:00.000Z"),
    );

    expect(task).toEqual({
      id: "fresh-task-id",
      title: "Buy groceries",
      notes: "Check the cupboards first.",
      dueDate: "2026-12-21",
      priority: "medium",
      category: "Errands",
      completed: false,
      createdAt: "2026-12-19T15:30:00.000Z",
      completedAt: null,
    });
    expect(task.id).not.toBe(ownTemplate.id);
  });

  it("generates different IDs on repeated use and supports no due date", () => {
    const noDueDate = { ...ownTemplate, dueInDays: null };
    const first = createTaskFromTemplate(noDueDate, new Date(2026, 11, 19));
    const second = createTaskFromTemplate(noDueDate, new Date(2026, 11, 19));

    expect(first.id).not.toBe(second.id);
    expect(first.dueDate).toBeNull();
    expect(second.dueDate).toBeNull();
  });

  it("sets a zero-day offset to today and crosses year boundaries using calendar days", () => {
    const today = new Date(2026, 11, 31, 23, 30);
    expect(createTaskFromTemplate({ ...ownTemplate, dueInDays: 0 }, today).dueDate).toBe(
      "2026-12-31",
    );
    expect(createTaskFromTemplate({ ...ownTemplate, dueInDays: 2 }, today).dueDate).toBe(
      "2027-01-02",
    );
  });
});

describe("task template CRUD", () => {
  it("adds, edits and deletes by ID without duplicating or removing other templates", () => {
    const original = createDefaultData();
    const added = upsertTaskTemplate(original, ownTemplate);
    expect(added.custom.taskTemplates).toHaveLength(original.custom.taskTemplates.length + 1);

    const edited = upsertTaskTemplate(added, { ...ownTemplate, title: "Buy the weekly groceries" });
    expect(edited.custom.taskTemplates).toHaveLength(added.custom.taskTemplates.length);
    expect(edited.custom.taskTemplates.find((t) => t.id === ownTemplate.id)?.title).toBe(
      "Buy the weekly groceries",
    );

    const removed = removeTaskTemplate(edited, ownTemplate.id);
    expect(removed.custom.taskTemplates).toEqual(original.custom.taskTemplates);
  });
});
