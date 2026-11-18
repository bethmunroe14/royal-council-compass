import { describe, expect, it } from "vitest";
import { DEFAULT_TASK_FILTERS, filterTasks, sortTasks, taskDueStatus } from "../tasks";
import { reminderStatus, remindersToAnnounce } from "../reminders";
import type { Reminder, Task } from "../schema";

const today = new Date(2026, 10, 16, 10, 0);
const task = (o: Partial<Task>): Task => ({
  id: Math.random().toString(),
  title: "Task",
  notes: "",
  dueDate: null,
  priority: "medium",
  category: "Home",
  completed: false,
  createdAt: "",
  completedAt: null,
  ...o,
});
const rem = (o: Partial<Reminder>): Reminder => ({
  id: Math.random().toString(),
  title: "R",
  dueAt: "2026-11-16T12:00",
  notes: "",
  done: false,
  createdAt: "",
  notifiedAt: null,
  type: "general",
  ...o,
});

describe("tasks", () => {
  it("filters by status, category, priority and search", () => {
    const list = [
      task({ title: "Pay rent", category: "Money", priority: "high" }),
      task({ title: "Walk", category: "Health", completed: true }),
      task({ title: "Old", dueDate: "2026-11-01" }),
    ];
    expect(filterTasks(list, DEFAULT_TASK_FILTERS, today)).toHaveLength(2);
    expect(filterTasks(list, { ...DEFAULT_TASK_FILTERS, status: "completed" }, today)[0]?.title).toBe("Walk");
    expect(filterTasks(list, { ...DEFAULT_TASK_FILTERS, status: "overdue" }, today)[0]?.title).toBe("Old");
    expect(filterTasks(list, { ...DEFAULT_TASK_FILTERS, category: "Money" }, today)).toHaveLength(1);
    expect(filterTasks(list, { ...DEFAULT_TASK_FILTERS, priority: "high" }, today)).toHaveLength(1);
    expect(filterTasks(list, { ...DEFAULT_TASK_FILTERS, query: "RENT" }, today)).toHaveLength(1);
  });

  it("sorts open tasks first, by due date, undated last", () => {
    const sorted = sortTasks([
      task({ title: "done", completed: true, dueDate: "2026-01-01" }),
      task({ title: "nodate" }),
      task({ title: "later", dueDate: "2026-12-01" }),
      task({ title: "soon", dueDate: "2026-11-17" }),
    ]);
    expect(sorted.map((t) => t.title)).toEqual(["soon", "later", "nodate", "done"]);
  });

  it("reports due status", () => {
    expect(taskDueStatus(task({ dueDate: "2026-11-16" }), today)).toBe("due-today");
    expect(taskDueStatus(task({ dueDate: "2026-11-15" }), today)).toBe("overdue");
  });
});

describe("reminders", () => {
  it("classifies overdue, due-soon (24h) and upcoming", () => {
    expect(reminderStatus(rem({ dueAt: "2026-11-16T09:00" }), today)).toBe("overdue");
    expect(reminderStatus(rem({ dueAt: "2026-11-17T09:00" }), today)).toBe("due-soon");
    expect(reminderStatus(rem({ dueAt: "2026-11-18T09:00" }), today)).toBe("upcoming");
    expect(reminderStatus(rem({ done: true, dueAt: "2026-11-01T09:00" }), today)).toBe("done");
  });

  it("only announces due, un-announced, open reminders", () => {
    const list = [
      rem({ id: "a", dueAt: "2026-11-16T09:00" }),
      rem({ id: "b", dueAt: "2026-11-16T09:00", notifiedAt: "x" }),
      rem({ id: "c", dueAt: "2026-11-16T09:00", done: true }),
      rem({ id: "d", dueAt: "2026-11-16T11:00" }),
    ];
    expect(remindersToAnnounce(list, today).map((r) => r.id)).toEqual(["a"]);
  });
});
