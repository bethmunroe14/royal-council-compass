import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { ReorderButtons } from "@/components/app/ReorderButtons";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import {
  allTaskCategories,
  isStarterTaskTemplate,
  moveItem,
  removeTaskTemplate,
  upsertTaskTemplate,
} from "@/core/custom";
import { PRIORITIES } from "@/core/schema";
import { createId } from "@/core/ids";
import { validateTemplate, type TemplateDraft } from "./extras";

const EMPTY: TemplateDraft = {
  name: "",
  title: "",
  notes: "",
  priority: "medium",
  category: "Personal",
  dueInDays: "",
};

export function TemplatesSection() {
  const { data, update } = useAppData();
  const templates = data.custom.taskTemplates;
  const categories = allTaskCategories(data.custom.taskCategories);
  const [draft, setDraft] = useState<TemplateDraft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: keyof TemplateDraft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const reset = () => {
    setDraft(EMPTY);
    setEditingId(null);
    setErrors({});
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const id = editingId ?? createId();
    const r = validateTemplate(draft, templates, data.custom.taskCategories, id);
    if (!r.ok) return setErrors(r.errors);
    update((d) => upsertTaskTemplate(d, r.value));
    toast.success(
      editingId ? `Template “${r.value.name}” updated` : `Template “${r.value.name}” added`,
      {
        description: "Use it from “Add task” in the Organizer.",
      },
    );
    reset();
  };

  return (
    <section
      id="templates"
      aria-labelledby="tpl-title"
      className="scroll-mt-24 surface-card space-y-4 p-6"
    >
      <div>
        <h2 id="tpl-title" className="text-2xl font-semibold">
          Task templates & routines
        </h2>
        <p className="text-sm text-muted-foreground">
          Ready-made tasks you add often. Use “Add routine task” in the Organizer for one-click
          creation, or pick a template in the task form to adjust it first.
        </p>
      </div>

      {templates.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
          No templates yet. Add your first one below.
        </p>
      ) : (
        <ol className="space-y-2" aria-label="Your task templates">
          {templates.map((t, i) => (
            <li
              key={t.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="font-bold">
                  {t.name}{" "}
                  {isStarterTaskTemplate(t.id) && (
                    <Badge variant="secondary" className="ml-1">
                      Starter routine
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t.title} · {t.category} · {t.priority} priority
                  {t.dueInDays !== null &&
                    ` · due ${t.dueInDays === 0 ? "same day" : `in ${t.dueInDays} day${t.dueInDays === 1 ? "" : "s"}`}`}
                </p>
              </div>
              <ReorderButtons
                label={t.name}
                canUp={i > 0}
                canDown={i < templates.length - 1}
                onMove={(dir) =>
                  update((d) => ({
                    ...d,
                    custom: {
                      ...d.custom,
                      taskTemplates: moveItem(d.custom.taskTemplates, t.id, dir),
                    },
                  }))
                }
              />
              <Button
                variant="outline"
                size="sm"
                aria-label={`Edit template ${t.name}`}
                onClick={() => {
                  setEditingId(t.id);
                  setErrors({});
                  setDraft({
                    name: t.name,
                    title: t.title,
                    notes: t.notes,
                    priority: t.priority,
                    category: t.category,
                    dueInDays: t.dueInDays === null ? "" : String(t.dueInDays),
                  });
                }}
              >
                <Pencil /> Edit
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" aria-label={`Delete template ${t.name}`}>
                    <Trash2 /> Delete
                  </Button>
                }
                title={`Delete template “${t.name}”?`}
                description="Tasks you already made from it stay in your Organizer."
                confirmLabel="Delete"
                onConfirm={() => {
                  update((d) => removeTaskTemplate(d, t.id));
                  toast.success(`Template “${t.name}” deleted`);
                  if (editingId === t.id) reset();
                }}
              />
            </li>
          ))}
        </ol>
      )}

      <form
        onSubmit={submit}
        className="space-y-3 rounded-2xl border bg-muted/40 p-4"
        noValidate
        aria-label={editingId ? "Edit template" : "Add a template"}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{editingId ? "Edit template" : "Add a template"}</h3>
          {editingId && (
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              <X /> Cancel edit
            </Button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Template name" required error={errors["name"]}>
            {(p) => (
              <Input
                {...p}
                value={draft.name}
                onChange={(e) => set("name")(e.target.value)}
                className={inputClass}
                maxLength={80}
                placeholder="e.g. Weekly groceries"
              />
            )}
          </Field>
          <Field label="Task it creates" required error={errors["title"]}>
            {(p) => (
              <Input
                {...p}
                value={draft.title}
                onChange={(e) => set("title")(e.target.value)}
                className={inputClass}
                maxLength={300}
                placeholder="e.g. Buy groceries"
              />
            )}
          </Field>
          <Field label="Category" error={errors["category"]}>
            {(p) => (
              <NativeSelect
                {...p}
                value={draft.category}
                onChange={(e) => set("category")(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Priority" error={errors["priority"]}>
            {(p) => (
              <NativeSelect
                {...p}
                value={draft.priority}
                onChange={(e) => set("priority")(e.target.value)}
              >
                {PRIORITIES.map((x) => (
                  <option key={x} value={x}>
                    {x[0]!.toUpperCase() + x.slice(1)}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field
            label="Due in how many days?"
            hint="Optional. 0 = the same day. Leave blank for no due date."
            error={errors["dueInDays"]}
          >
            {(p) => (
              <Input
                {...p}
                inputMode="numeric"
                value={draft.dueInDays}
                onChange={(e) => set("dueInDays")(e.target.value)}
                className={inputClass}
                maxLength={3}
                placeholder="e.g. 3"
              />
            )}
          </Field>
          <Field label="Notes" hint="Optional.">
            {(p) => (
              <Textarea
                {...p}
                value={draft.notes}
                onChange={(e) => set("notes")(e.target.value)}
                className="rounded-xl bg-card text-base"
                maxLength={5000}
                rows={2}
              />
            )}
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">
            <Plus /> {editingId ? "Save template" : "Add template"}
          </Button>
          <Badge variant="muted">Saved in this browser only</Badge>
        </div>
      </form>
    </section>
  );
}
