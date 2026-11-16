import { useEffect, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { PRIORITIES, TASK_CATEGORIES, type Priority, type Task, type TaskCategory } from "@/core/schema";
import { createId } from "@/core/ids";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  task: Task | null;
  onSave: (t: Task) => void;
}

export function TaskDialog({ open, onOpenChange, task, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState<TaskCategory>("Personal");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? "");
    setNotes(task?.notes ?? "");
    setDueDate(task?.dueDate ?? "");
    setPriority(task?.priority ?? "medium");
    setCategory(task?.category ?? "Personal");
    setErrors({});
  }, [open, task]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!title.trim()) errs["title"] = "Please give the task a name.";
    else if (title.trim().length > 300) errs["title"] = "Keep the name under 300 characters.";
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) errs["dueDate"] = "Choose a valid date.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({
      id: task?.id ?? createId(),
      title: title.trim(),
      notes: notes.trim(),
      dueDate: dueDate || null,
      priority,
      category,
      completed: task?.completed ?? false,
      createdAt: task?.createdAt ?? new Date().toISOString(),
      completedAt: task?.completedAt ?? null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>Saved in this browser on this device.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Task" required error={errors["title"]}>
            {(p) => <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} autoFocus />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Due date" hint="Optional" error={errors["dueDate"]}>
              {(p) => <Input {...p} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />}
            </Field>
            <Field label="Priority">
              {(p) => (
                <NativeSelect {...p} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  {PRIORITIES.map((x) => (
                    <option key={x} value={x}>
                      {x.charAt(0).toUpperCase() + x.slice(1)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </div>
          <Field label="Category">
            {(p) => (
              <NativeSelect {...p} value={category} onChange={(e) => setCategory(e.target.value as TaskCategory)}>
                {TASK_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Notes" hint="Optional">
            {(p) => <Textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="rounded-xl bg-card text-base" maxLength={5000} />}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{task ? "Save changes" : "Add task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
