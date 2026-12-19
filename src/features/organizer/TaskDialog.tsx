import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { validateTemplate } from "@/features/customize/extras";
import { PRIORITIES, type Priority, type Task, type TaskTemplate } from "@/core/schema";
import { allTaskCategories, taskFromTemplate, upsertTaskTemplate } from "@/core/custom";
import { daysUntil } from "@/core/dates";
import { createId } from "@/core/ids";
import { useAppData } from "@/state/app-data";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  task: Task | null;
  onSave: (t: Task) => void;
}

export function TaskDialog({ open, onOpenChange, task, onSave }: Props) {
  const { data, update } = useAppData();
  const categories = allTaskCategories(data.custom.taskCategories);
  const templates = data.custom.taskTemplates;
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("Personal");
  const [templateId, setTemplateId] = useState("");
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? "");
    setNotes(task?.notes ?? "");
    setDueDate(task?.dueDate ?? "");
    setPriority(task?.priority ?? "medium");
    setCategory(task?.category ?? "Personal");
    setTemplateId("");
    setSaveAsTemplate(false);
    setTemplateName("");
    setErrors({});
  }, [open, task]);

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return;
    const draft = taskFromTemplate(tpl, new Date());
    setTitle(draft.title);
    setNotes(draft.notes);
    setPriority(draft.priority);
    setCategory(draft.category);
    setDueDate(draft.dueDate ?? "");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const cleanTitle = title.trim();
    const cleanCategory = categories.includes(category) ? category : "Other";
    if (!cleanTitle) errs["title"] = "Please give the task a name.";
    else if (cleanTitle.length > 300) errs["title"] = "Keep the name under 300 characters.";
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) errs["dueDate"] = "Choose a valid date.";

    let pendingTemplate: TaskTemplate | null = null;
    if (saveAsTemplate && !errs["title"] && !errs["dueDate"]) {
      const dueOffset = dueDate ? daysUntil(dueDate, new Date()) : null;
      const result = validateTemplate(
        {
          name: templateName,
          title: cleanTitle,
          notes,
          priority,
          category: cleanCategory,
          dueInDays: dueOffset === null ? "" : String(dueOffset),
        },
        templates,
        data.custom.taskCategories,
        createId(),
      );
      if (result.ok) {
        pendingTemplate = result.value;
      } else {
        if (result.errors["name"]) errs["templateName"] = result.errors["name"];
        if (result.errors["dueInDays"])
          errs["saveTemplate"] =
            "To save this as a template, use no due date or a due date from today to 365 days ahead.";
        if (result.errors["category"] || result.errors["priority"] || result.errors["title"]) {
          errs["saveTemplate"] = "Check the task details before saving this template.";
        }
      }
    }

    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (pendingTemplate) {
      const savedTemplate = pendingTemplate;
      update((d) => upsertTaskTemplate(d, savedTemplate));
      toast.success(`Template “${savedTemplate.name}” saved`, {
        description: "Find it in Customize → Task templates.",
      });
    }
    onSave({
      id: task?.id ?? createId(),
      title: cleanTitle,
      notes: notes.trim(),
      dueDate: dueDate || null,
      priority,
      category: cleanCategory,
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
          {!task && templates.length > 0 && (
            <Field label="Start from a template" hint="Optional — fills in the form for you.">
              {(p) => (
                <NativeSelect
                  {...p}
                  value={templateId}
                  onChange={(e) => applyTemplate(e.target.value)}
                >
                  <option value="">No template</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          )}
          <Field label="Task" required error={errors["title"]}>
            {(p) => (
              <Input
                {...p}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                maxLength={300}
                autoFocus
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Due date" hint="Optional" error={errors["dueDate"]}>
              {(p) => (
                <Input
                  {...p}
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="Priority">
              {(p) => (
                <NativeSelect
                  {...p}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                >
                  {PRIORITIES.map((x) => (
                    <option key={x} value={x}>
                      {x.charAt(0).toUpperCase() + x.slice(1)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </div>
          <Field label="Category" hint="Add your own categories in Customize.">
            {(p) => (
              <NativeSelect {...p} value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Notes" hint="Optional">
            {(p) => (
              <Textarea
                {...p}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="rounded-xl bg-card text-base"
                maxLength={5000}
              />
            )}
          </Field>
          <div className="space-y-3 rounded-2xl border bg-muted/40 p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="save-task-as-template"
                checked={saveAsTemplate}
                onCheckedChange={(checked) => {
                  const enabled = checked === true;
                  setSaveAsTemplate(enabled);
                  if (enabled && !templateName) setTemplateName(title.trim());
                }}
                className="mt-1 size-6 rounded-md"
              />
              <div>
                <label htmlFor="save-task-as-template" className="cursor-pointer font-bold">
                  Save as a reusable template
                </label>
                <p className="text-sm text-muted-foreground">
                  Keep these details for future routines. A due date becomes days after the template
                  is used.
                </p>
              </div>
            </div>
            {saveAsTemplate && (
              <Field label="Template name" required error={errors["templateName"]}>
                {(p) => (
                  <Input
                    {...p}
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    className={inputClass}
                    maxLength={80}
                    placeholder="e.g. Weekly groceries"
                  />
                )}
              </Field>
            )}
            {errors["saveTemplate"] && (
              <p role="alert" className="text-sm font-bold text-destructive">
                {errors["saveTemplate"]}
              </p>
            )}
          </div>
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
