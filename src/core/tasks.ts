import type { Priority, Task, TaskCategory } from "./schema";
import { daysUntil } from "./dates";

export type TaskStatusFilter = "all" | "active" | "completed" | "overdue";

export interface TaskFilters {
  status: TaskStatusFilter;
  category: TaskCategory | "all";
  priority: Priority | "all";
  query: string;
}

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  status: "active",
  category: "all",
  priority: "all",
  query: "",
};

export type TaskDueStatus = "done" | "overdue" | "due-today" | "upcoming" | "no-date";

export function taskDueStatus(task: Task, today: Date): TaskDueStatus {
  if (task.completed) return "done";
  if (!task.dueDate) return "no-date";
  const d = daysUntil(task.dueDate, today);
  if (d < 0) return "overdue";
  if (d === 0) return "due-today";
  return "upcoming";
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function filterTasks(tasks: Task[], f: TaskFilters, today: Date): Task[] {
  const q = f.query.trim().toLowerCase();
  return tasks.filter((t) => {
    if (f.status === "active" && t.completed) return false;
    if (f.status === "completed" && !t.completed) return false;
    if (f.status === "overdue" && taskDueStatus(t, today) !== "overdue") return false;
    if (f.category !== "all" && t.category !== f.category) return false;
    if (f.priority !== "all" && t.priority !== f.priority) return false;
    if (q && !`${t.title} ${t.notes}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

/** Open tasks first, then earliest due date (undated last), then highest priority. */
export function sortTasks(tasks: Task[]): Task[] {
  return tasks.slice().sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate !== b.dueDate) {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });
}
