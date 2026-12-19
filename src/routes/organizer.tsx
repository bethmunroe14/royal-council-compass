import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ListChecks, Pencil, Plus, Repeat2, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { PageHeader } from "@/components/app/PageHeader";
import { EmptyState } from "@/components/app/EmptyState";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { DataGate } from "@/components/app/DataGate";
import { NativeSelect } from "@/components/app/fields";
import { TaskDialog } from "@/features/organizer/TaskDialog";
import { useAppData, useNow } from "@/state/app-data";
import {
  DEFAULT_TASK_FILTERS,
  filterTasks,
  sortTasks,
  taskDueStatus,
  type TaskFilters,
  type TaskStatusFilter,
} from "@/core/tasks";
import { PRIORITIES, type Priority, type Task } from "@/core/schema";
import { allTaskCategories, createTaskFromTemplate } from "@/core/custom";
import { daysUntil, formatDate, relativeDays } from "@/core/dates";
import { removeById, upsertById } from "@/core/collections";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/organizer")({
  head: () => ({
    meta: [
      { title: "Daily Life Organizer — I’m Ready" },
      {
        name: "description",
        content:
          "Add, edit and complete tasks with due dates, priorities and categories. Saved in your browser.",
      },
      { property: "og:title", content: "Daily Life Organizer — I’m Ready" },
      {
        property: "og:description",
        content: "Calm task lists with due dates, priorities and categories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrganizerPage,
});

function OrganizerPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const { update } = useAppData();

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <div>
      <PageHeader
        icon={ListChecks}
        eyebrow="Daily Life Organizer"
        title="Your tasks"
        description="Plan the day, one calm step at a time."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> New task
          </Button>
        }
      />
      <DataGate>
        <div className="space-y-6">
          <RoutinePicker />
          <TaskList
            onNew={openNew}
            onEdit={(t) => {
              setEditing(t);
              setDialogOpen(true);
            }}
          />
        </div>
      </DataGate>
      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editing}
        onSave={(t) => {
          update((d) => ({ ...d, tasks: upsertById(d.tasks, t) }));
          toast.success(editing ? "Task updated" : "Task added");
        }}
      />
    </div>
  );
}

function RoutinePicker() {
  const { data, update } = useAppData();
  const templates = data.custom.taskTemplates;
  const [selectedId, setSelectedId] = useState("");
  const selected = templates.find((t) => t.id === selectedId) ?? null;

  const addRoutine = () => {
    if (!selected) return;
    const task = createTaskFromTemplate(selected, new Date());
    update((d) => ({ ...d, tasks: [...d.tasks, task] }));
    toast.success(`Added “${task.title}”`, {
      description: task.dueDate
        ? `Due ${formatDate(task.dueDate)}. It starts as a task to do.`
        : "Added to To do with no due date.",
    });
    setSelectedId("");
  };

  return (
    <section aria-labelledby="routine-picker-title" className="surface-card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-teal-ink">
          <Repeat2 className="size-6" aria-hidden />
        </span>
        <div>
          <h2 id="routine-picker-title" className="text-xl font-semibold">
            Use a routine
          </h2>
          <p className="text-sm text-muted-foreground">
            Turn a saved template into a fresh task. The template stays reusable.
          </p>
        </div>
      </div>
      {templates.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed p-4">
          <p className="text-sm text-muted-foreground">
            No routines are saved. Create one in Customize, then come back here to use it.
          </p>
          <Button asChild variant="outline" className="mt-3">
            <Link to="/customize" hash="templates">
              Create a routine
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <NativeSelect
            aria-label="Choose a routine template"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Choose a routine…</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </NativeSelect>
          <Button onClick={addRoutine} disabled={!selected}>
            <Plus /> Add routine task
          </Button>
        </div>
      )}
      {selected && (
        <div className="mt-3 rounded-xl bg-muted/50 p-3 text-sm">
          <p className="font-bold">{selected.title}</p>
          <p className="text-muted-foreground">
            {selected.category} · {selected.priority} priority ·{" "}
            {selected.dueInDays === null
              ? "no due date"
              : selected.dueInDays === 0
                ? "due today"
                : `due in ${selected.dueInDays} day${selected.dueInDays === 1 ? "" : "s"}`}
          </p>
          <Link
            to="/customize"
            hash="templates"
            className="mt-2 inline-flex min-h-11 items-center font-bold text-teal-ink hover:underline"
          >
            Manage routines
          </Link>
        </div>
      )}
    </section>
  );
}

const STATUS_TABS: { value: TaskStatusFilter; label: string }[] = [
  { value: "active", label: "To do" },
  { value: "overdue", label: "Overdue" },
  { value: "completed", label: "Done" },
  { value: "all", label: "All" },
];

const PRIORITY_BADGE: Record<Priority, "danger" | "warning" | "muted"> = {
  high: "danger",
  medium: "warning",
  low: "muted",
};

function TaskList({ onNew, onEdit }: { onNew: () => void; onEdit: (t: Task) => void }) {
  const { data, update } = useAppData();
  const now = useNow();
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_TASK_FILTERS);

  const visible = useMemo(
    () => sortTasks(filterTasks(data.tasks, filters, now)),
    [data.tasks, filters, now],
  );
  const counts = useMemo(
    () =>
      Object.fromEntries(
        STATUS_TABS.map((s) => [
          s.value,
          filterTasks(data.tasks, { ...DEFAULT_TASK_FILTERS, status: s.value }, now).length,
        ]),
      ),
    [data.tasks, now],
  );
  const filtersActive =
    filters.category !== "all" || filters.priority !== "all" || filters.query.trim() !== "";

  const toggle = (t: Task) =>
    update((d) => ({
      ...d,
      tasks: upsertById(d.tasks, {
        ...t,
        completed: !t.completed,
        completedAt: t.completed ? null : new Date().toISOString(),
      }),
    }));

  if (data.tasks.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No tasks yet"
        description="Add your first task — big or small. Everything stays in this browser."
        action={
          <Button onClick={onNew}>
            <Plus /> Add your first task
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Show tasks" className="flex flex-wrap gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s.value}
            type="button"
            aria-pressed={filters.status === s.value}
            onClick={() => setFilters((f) => ({ ...f, status: s.value }))}
            className={cn(
              "min-h-11 rounded-full border px-4 font-bold transition-colors",
              filters.status === s.value
                ? "border-navy bg-navy text-navy-foreground"
                : "bg-card hover:bg-muted",
            )}
          >
            {s.label} <span className="ml-1 tabular-nums opacity-80">({counts[s.value]})</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="task-search"
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            placeholder="Search tasks"
            className="min-h-11 rounded-xl pl-10 text-base"
          />
        </div>
        <div>
          <label htmlFor="task-cat" className="sr-only">
            Category
          </label>
          <NativeSelect
            id="task-cat"
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          >
            <option value="all">All categories</option>
            {allTaskCategories(data.custom.taskCategories).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </NativeSelect>
        </div>
        <div>
          <label htmlFor="task-pri" className="sr-only">
            Priority
          </label>
          <NativeSelect
            id="task-pri"
            value={filters.priority}
            onChange={(e) =>
              setFilters((f) => ({ ...f, priority: e.target.value as Priority | "all" }))
            }
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)} priority
              </option>
            ))}
          </NativeSelect>
        </div>
        <Button
          variant="ghost"
          disabled={!filtersActive}
          onClick={() => setFilters((f) => ({ ...DEFAULT_TASK_FILTERS, status: f.status }))}
        >
          Clear filters
        </Button>
      </div>

      <p className="sr-only" role="status">
        {visible.length} tasks shown
      </p>

      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">
          No tasks match these filters.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((t) => {
            const status = taskDueStatus(t, now);
            const cbId = `task-${t.id}`;
            return (
              <li
                key={t.id}
                className={cn(
                  "surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start",
                  t.completed && "opacity-75",
                )}
              >
                <div className="flex flex-1 items-start gap-3">
                  <Checkbox
                    id={cbId}
                    checked={t.completed}
                    onCheckedChange={() => toggle(t)}
                    className="mt-1 size-6 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={cbId}
                      className={cn(
                        "cursor-pointer text-base font-bold",
                        t.completed && "line-through",
                      )}
                    >
                      {t.title}
                    </label>
                    {t.notes && (
                      <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{t.notes}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="info">{t.category}</Badge>
                      <Badge variant={PRIORITY_BADGE[t.priority]}>
                        {t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}
                      </Badge>
                      {t.dueDate && (
                        <Badge
                          variant={
                            status === "overdue"
                              ? "danger"
                              : status === "due-today"
                                ? "warning"
                                : "outline"
                          }
                        >
                          {status === "overdue" ? "Overdue · " : "Due "}
                          {formatDate(t.dueDate)} ({relativeDays(daysUntil(t.dueDate, now))})
                        </Badge>
                      )}
                      {t.completed && <Badge variant="success">Done</Badge>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 sm:shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(t)}
                    aria-label={`Edit ${t.title}`}
                  >
                    <Pencil /> Edit
                  </Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Delete ${t.title}`}>
                        <Trash2 /> Delete
                      </Button>
                    }
                    title="Delete this task?"
                    description={`“${t.title}” will be removed from this device.`}
                    onConfirm={() => {
                      update((d) => ({ ...d, tasks: removeById(d.tasks, t.id) }));
                      toast.success("Task deleted");
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
