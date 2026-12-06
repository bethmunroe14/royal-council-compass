import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/app/PageHeader";
import { EmptyState } from "@/components/app/EmptyState";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { DataGate } from "@/components/app/DataGate";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import { GOAL_CATEGORIES, GOAL_STATUSES, type Goal, type GoalCategory, type GoalStatus } from "@/core/schema";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Goals — I’m Ready" },
      { name: "description", content: "Track big goals, milestones, progress and your next small step — stored privately on this device." },
      { property: "og:title", content: "Goals — I’m Ready" },
      { property: "og:description", content: "Set goals, track progress and keep your next step clear." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GoalsPage,
});

const STATUS_LABELS: Record<GoalStatus, string> = { active: "Active", paused: "Paused", completed: "Completed" };
const STATUS_VARIANT: Record<GoalStatus, "info" | "warning" | "success"> = { active: "info", paused: "warning", completed: "success" };
type Filter = GoalStatus | "all";

function GoalsPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={Target}
        eyebrow="Goals"
        title="Your goals & milestones"
        description="Turn big dreams into calm, steady progress. Saved privately in this browser."
        actions={<Button size="lg" onClick={openNew}><Plus /> Add a goal</Button>}
      />
      <DataGate>
        <GoalList onNew={openNew} onEdit={(g) => { setEditing(g); setOpen(true); }} />
      </DataGate>
      <GoalDialog
        open={open}
        onOpenChange={setOpen}
        item={editing}
        onSave={(g) => {
          update((d) => ({ ...d, goals: upsertById(d.goals, g) }));
          toast.success(editing ? "Goal updated" : "Goal added");
        }}
      />
    </div>
  );
}

function GoalList({ onNew, onEdit }: { onNew: () => void; onEdit: (g: Goal) => void }) {
  const { data, update } = useAppData();
  const [filter, setFilter] = useState<Filter>("all");
  const visible = useMemo(
    () => data.goals.filter((g) => filter === "all" || g.status === filter).slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [data.goals, filter],
  );

  if (data.goals.length === 0) {
    return (
      <EmptyState
        icon={Target}
        title="No goals yet"
        description="Add a personal, money, health or creative goal and keep your next small step in view."
        action={<Button onClick={onNew}><Plus /> Add your first goal</Button>}
      />
    );
  }

  const setProgress = (g: Goal, progress: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(progress)));
    const status: GoalStatus = clamped === 100 ? "completed" : g.status === "completed" ? "active" : g.status;
    update((d) => ({ ...d, goals: upsertById(d.goals, { ...g, progress: clamped, status, updatedAt: new Date().toISOString() }) }));
  };

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter goals by status" className="flex flex-wrap gap-2">
        {(["all", ...GOAL_STATUSES] as Filter[]).map((s) => {
          const count = s === "all" ? data.goals.length : data.goals.filter((g) => g.status === s).length;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={cn(
                "min-h-11 rounded-full border px-4 font-bold transition-colors",
                filter === s ? "border-navy bg-navy text-navy-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {s === "all" ? "All" : STATUS_LABELS[s]} <span className="tabular-nums opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No goals with this status.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((g) => (
            <li key={g.id} className="surface-card flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold break-words">{g.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {g.category}{g.targetDate ? ` · Target ${g.targetDate}` : ""}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANT[g.status]}>{STATUS_LABELS[g.status]}</Badge>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>Progress</span>
                  <span className="tabular-nums text-teal-ink">{g.progress}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={g.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${g.title} progress`}>
                  <div className="h-full rounded-full bg-turquoise transition-all" style={{ width: `${g.progress}%` }} />
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => setProgress(g, g.progress + 10)} disabled={g.progress >= 100}>+10%</Button>
                  {g.status !== "completed" && (
                    <Button variant="outline" size="sm" onClick={() => { setProgress(g, 100); toast.success("Goal marked complete"); }}>
                      <CheckCircle2 /> Complete
                    </Button>
                  )}
                </div>
              </div>

              {g.nextStep && (
                <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm">
                  <span className="font-bold">Next step:</span> {g.nextStep}
                </p>
              )}
              {g.notes && <p className="line-clamp-3 text-sm text-muted-foreground">{g.notes}</p>}

              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => onEdit(g)} aria-label={`Edit ${g.title}`}><Pencil /> Edit</Button>
                <ConfirmDialog
                  trigger={<Button variant="ghost" size="sm" aria-label={`Delete ${g.title}`}><Trash2 /> Delete</Button>}
                  title="Delete this goal?"
                  description={`“${g.title}” will be removed from this device.`}
                  onConfirm={() => {
                    update((d) => ({ ...d, goals: removeById(d.goals, g.id) }));
                    toast.success("Goal deleted");
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GoalDialog({ open, onOpenChange, item, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; item: Goal | null; onSave: (g: Goal) => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("Personal");
  const [targetDate, setTargetDate] = useState("");
  const [progress, setProgress] = useState("0");
  const [status, setStatus] = useState<GoalStatus>("active");
  const [nextStep, setNextStep] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(item?.title ?? "");
    setCategory(item?.category ?? "Personal");
    setTargetDate(item?.targetDate ?? "");
    setProgress(String(item?.progress ?? 0));
    setStatus(item?.status ?? "active");
    setNextStep(item?.nextStep ?? "");
    setNotes(item?.notes ?? "");
    setErrors({});
  }, [open, item]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const pct = Number(progress);
    if (!title.trim()) errs["title"] = "Give your goal a short title.";
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) errs["progress"] = "Enter a number between 0 and 100.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const now = new Date().toISOString();
    const rounded = Math.round(pct);
    onSave({
      id: item?.id ?? createId(),
      title: title.trim(),
      category,
      targetDate: targetDate || null,
      progress: rounded,
      status: rounded === 100 ? "completed" : status,
      nextStep: nextStep.trim(),
      notes: notes.trim(),
      createdAt: item?.createdAt ?? now,
      updatedAt: now,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Edit goal" : "Add a goal"}</DialogTitle>
          <DialogDescription>Saved on this device only.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Goal title" required error={errors["title"]}>
            {(p) => <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} maxLength={200} autoFocus placeholder="e.g. Build a 3-month emergency fund" />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              {(p) => (
                <NativeSelect {...p} value={category} onChange={(e) => setCategory(e.target.value as GoalCategory)}>
                  {GOAL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </NativeSelect>
              )}
            </Field>
            <Field label="Status">
              {(p) => (
                <NativeSelect {...p} value={status} onChange={(e) => setStatus(e.target.value as GoalStatus)}>
                  {GOAL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </NativeSelect>
              )}
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Progress (%)" error={errors["progress"]}>
              {(p) => <Input {...p} type="number" min={0} max={100} value={progress} onChange={(e) => setProgress(e.target.value)} className={inputClass} />}
            </Field>
            <Field label="Target date (optional)">
              {(p) => <Input {...p} type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={inputClass} />}
            </Field>
          </div>
          <Field label="Next small step" hint="One clear thing you can do next.">
            {(p) => <Input {...p} value={nextStep} onChange={(e) => setNextStep(e.target.value)} className={inputClass} maxLength={300} placeholder="e.g. Set aside $25 on Friday" />}
          </Field>
          <Field label="Notes">
            {(p) => <Textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={5000} className="rounded-xl bg-card text-base" />}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{item ? "Save changes" : "Add goal"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}