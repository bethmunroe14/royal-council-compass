import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCircle2, Pencil, Plus, RotateCcw, SlidersHorizontal, Trash2 } from "lucide-react";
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
import { Notice } from "@/components/app/Notice";
import { NotificationToggle } from "@/components/app/NotificationToggle";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData, useNow } from "@/state/app-data";
import type { Reminder } from "@/core/schema";
import { reminderStatus, sortReminders, type ReminderStatus } from "@/core/reminders";
import { allReminderTypes } from "@/core/custom";
import { formatDateTime, toLocalDateTime } from "@/core/dates";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Reminders & Alerts — I’m Ready" },
      { name: "description", content: "Set reminders for appointments, medication, calls and more. See what’s due soon and overdue." },
      { property: "og:title", content: "Reminders & Alerts — I’m Ready" },
      { property: "og:description", content: "Gentle reminders with due-soon and overdue at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

const STATUS_BADGE: Record<ReminderStatus, { label: string; variant: "success" | "danger" | "warning" | "outline" }> = {
  done: { label: "Done", variant: "success" },
  overdue: { label: "Overdue", variant: "danger" },
  "due-soon": { label: "Within 24 hours", variant: "warning" },
  upcoming: { label: "Upcoming", variant: "outline" },
};

function RemindersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={Bell}
        eyebrow="Reminders & Alerts"
        title="Your reminders"
        description="Appointments, medication, calls — gently kept in one place."
        actions={
          <>
            <Button size="lg" onClick={openNew}>
              <Plus /> New reminder
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/customize" hash="reminder-types">
                <SlidersHorizontal /> Reminder types
              </Link>
            </Button>
          </>
        }
      />
      <Notice variant="warning" title="Reminders only alert while I’m Ready is open" className="mb-4">
        There are no text messages, emails or phone alarms in this free version. Keep your phone alarm for anything
        important, like medication.
      </Notice>
      <DataGate>
        <div className="mb-6">
          <NotificationToggle />
        </div>
        <ReminderList
          onNew={openNew}
          onEdit={(r) => {
            setEditing(r);
            setOpen(true);
          }}
        />
      </DataGate>
      <ReminderDialog
        open={open}
        onOpenChange={setOpen}
        reminder={editing}
        onSave={(r) => {
          update((d) => ({ ...d, reminders: upsertById(d.reminders, r) }));
          toast.success(editing ? "Reminder updated" : "Reminder added");
        }}
      />
    </div>
  );
}

function ReminderList({ onNew, onEdit }: { onNew: () => void; onEdit: (r: Reminder) => void }) {
  const { data, update } = useAppData();
  const now = useNow(30_000);
  const [showDone, setShowDone] = useState(false);
  const types = useMemo(() => new Map(allReminderTypes(data.custom.reminderTypes).map((t) => [t.id, t])), [data.custom.reminderTypes]);
  const visible = useMemo(() => sortReminders(data.reminders).filter((r) => showDone || !r.done), [data.reminders, showDone]);
  const doneCount = data.reminders.filter((r) => r.done).length;

  if (data.reminders.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="No reminders yet"
        description="Add an appointment, a call to make or a birthday to remember."
        action={
          <Button onClick={onNew}>
            <Plus /> Add your first reminder
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={() => setShowDone((v) => !v)} aria-pressed={showDone}>
        {showDone ? "Hide done reminders" : `Show done reminders (${doneCount})`}
      </Button>
      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">Everything is done. Lovely.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => {
            const s = reminderStatus(r, now);
            const type = types.get(r.type) ?? types.get("general");
            return (
              <li key={r.id} className={cn("surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center", r.done && "opacity-75")}>
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-2xl">
                  {type?.emoji ?? "🔔"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-base font-bold", r.done && "line-through")}>{r.title}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge variant={STATUS_BADGE[s].variant}>{STATUS_BADGE[s].label}</Badge>
                    <Badge variant="outline">{formatDateTime(r.dueAt)}</Badge>
                    <Badge variant="info">{type?.name ?? "General"}</Badge>
                  </div>
                  {r.notes && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{r.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  <Button
                    size="sm"
                    variant={r.done ? "outline" : "default"}
                    onClick={() => update((d) => ({ ...d, reminders: upsertById(d.reminders, { ...r, done: !r.done }) }))}
                  >
                    {r.done ? <RotateCcw /> : <CheckCircle2 />} {r.done ? "Not done" : "Done"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onEdit(r)} aria-label={`Edit ${r.title}`}>
                    <Pencil /> Edit
                  </Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Delete ${r.title}`}>
                        <Trash2 /> Delete
                      </Button>
                    }
                    title="Delete this reminder?"
                    description={`“${r.title}” will be removed from this device.`}
                    onConfirm={() => {
                      update((d) => ({ ...d, reminders: removeById(d.reminders, r.id) }));
                      toast.success("Reminder deleted");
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

function ReminderDialog({ open, onOpenChange, reminder, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; reminder: Reminder | null; onSave: (r: Reminder) => void }) {
  const { data } = useAppData();
  const types = allReminderTypes(data.custom.reminderTypes);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [type, setType] = useState("general");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(reminder?.title ?? "");
    setDueAt(reminder?.dueAt ?? toLocalDateTime(new Date(Date.now() + 3600_000)));
    setType(reminder?.type ?? "general");
    setNotes(reminder?.notes ?? "");
    setErrors({});
  }, [open, reminder]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!title.trim()) errs["title"] = "What should I remind you about?";
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dueAt)) errs["dueAt"] = "Choose a date and time.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const changedTime = reminder && reminder.dueAt !== dueAt;
    onSave({
      id: reminder?.id ?? createId(),
      title: title.trim(),
      dueAt,
      type,
      notes: notes.trim(),
      done: reminder?.done ?? false,
      createdAt: reminder?.createdAt ?? new Date().toISOString(),
      notifiedAt: changedTime ? null : (reminder?.notifiedAt ?? null),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{reminder ? "Edit reminder" : "New reminder"}</DialogTitle>
          <DialogDescription>Saved in this browser on this device.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Remind me to…" required error={errors["title"]}>
            {(p) => <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} maxLength={300} autoFocus />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date and time" required error={errors["dueAt"]}>
              {(p) => <Input {...p} type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value.slice(0, 16))} className={inputClass} />}
            </Field>
            <Field label="Type">
              {(p) => (
                <NativeSelect {...p} value={type} onChange={(e) => setType(e.target.value)}>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.emoji} {t.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </div>
          <Field label="Notes" hint="Optional">
            {(p) => <Textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={5000} className="rounded-xl bg-card text-base" />}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{reminder ? "Save changes" : "Add reminder"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
