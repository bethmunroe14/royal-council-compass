import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/app/PageHeader";
import { EmptyState } from "@/components/app/EmptyState";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { DataGate } from "@/components/app/DataGate";
import { Notice } from "@/components/app/Notice";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import { IDEA_STATUSES, type FeatureIdea, type IdeaStatus } from "@/core/schema";
import { IDEA_STATUS_LABELS } from "@/core/custom";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ideas")({
  head: () => ({
    meta: [
      { title: "Feature Ideas — I’m Ready" },
      { name: "description", content: "Your personal backlog of ideas for I’m Ready, with idea, planned, in-progress and done statuses." },
      { property: "og:title", content: "Feature Ideas — I’m Ready" },
      { property: "og:description", content: "A personal wish list of features for I’m Ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IdeasPage,
});

type Filter = IdeaStatus | "all";

function IdeasPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FeatureIdea | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={Lightbulb}
        eyebrow="Feature Ideas"
        title="Your ideas"
        description="Write down features you’d like I’m Ready to have, and track them."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> Add an idea
          </Button>
        }
      />
      <Notice variant="info" title="This is your personal wish list" className="mb-6">
        Marking an idea “Done” is your own note. It doesn’t build or switch on a feature.
      </Notice>
      <DataGate>
        <IdeaList
          onNew={openNew}
          onEdit={(i) => {
            setEditing(i);
            setOpen(true);
          }}
        />
      </DataGate>
      <IdeaDialog
        open={open}
        onOpenChange={setOpen}
        idea={editing}
        onSave={(i) => {
          update((d) => ({ ...d, featureIdeas: upsertById(d.featureIdeas, i) }));
          toast.success(editing ? "Idea updated" : "Idea added");
        }}
      />
    </div>
  );
}

function IdeaList({ onNew, onEdit }: { onNew: () => void; onEdit: (i: FeatureIdea) => void }) {
  const { data, update } = useAppData();
  const [filter, setFilter] = useState<Filter>("all");
  const visible = useMemo(
    () =>
      data.featureIdeas
        .filter((i) => filter === "all" || i.status === filter)
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [data.featureIdeas, filter],
  );

  if (data.featureIdeas.length === 0) {
    return (
      <EmptyState
        icon={Lightbulb}
        title="No ideas yet"
        description="Got an idea for I’m Ready? Write it here so it’s not forgotten."
        action={
          <Button onClick={onNew}>
            <Plus /> Add your first idea
          </Button>
        }
      />
    );
  }

  const setStatus = (i: FeatureIdea, status: IdeaStatus) =>
    update((d) => ({
      ...d,
      featureIdeas: upsertById(d.featureIdeas, { ...i, status, updatedAt: new Date().toISOString() }),
    }));

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter ideas by status" className="flex flex-wrap gap-2">
        {(["all", ...IDEA_STATUSES] as Filter[]).map((s) => {
          const count = s === "all" ? data.featureIdeas.length : data.featureIdeas.filter((i) => i.status === s).length;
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
              {s === "all" ? "All" : IDEA_STATUS_LABELS[s]} <span className="tabular-nums opacity-75">({count})</span>
            </button>
          );
        })}
      </div>
      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No ideas with this status.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((i) => (
            <li key={i.id} className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold break-words">{i.title}</h2>
                {i.details && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{i.details}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <div className="w-40">
                  <NativeSelect
                    value={i.status}
                    aria-label={`Status for ${i.title}`}
                    onChange={(e) => setStatus(i, e.target.value as IdeaStatus)}
                  >
                    {IDEA_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {IDEA_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <Button variant="outline" size="sm" onClick={() => onEdit(i)} aria-label={`Edit ${i.title}`}>
                  <Pencil /> Edit
                </Button>
                <ConfirmDialog
                  trigger={
                    <Button variant="ghost" size="sm" aria-label={`Delete ${i.title}`}>
                      <Trash2 /> Delete
                    </Button>
                  }
                  title="Delete this idea?"
                  description={`“${i.title}” will be removed from this device.`}
                  onConfirm={() => {
                    update((d) => ({ ...d, featureIdeas: removeById(d.featureIdeas, i.id) }));
                    toast.success("Idea deleted");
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

function IdeaDialog({
  open,
  onOpenChange,
  idea,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  idea: FeatureIdea | null;
  onSave: (i: FeatureIdea) => void;
}) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<IdeaStatus>("idea");
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!open) return;
    setTitle(idea?.title ?? "");
    setDetails(idea?.details ?? "");
    setStatus(idea?.status ?? "idea");
    setError(undefined);
  }, [open, idea]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Give the idea a short title.");
    const now = new Date().toISOString();
    onSave({
      id: idea?.id ?? createId(),
      title: title.trim(),
      details: details.trim(),
      status,
      createdAt: idea?.createdAt ?? now,
      updatedAt: now,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{idea ? "Edit idea" : "Add an idea"}</DialogTitle>
          <DialogDescription>Saved in this browser only.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Idea" required error={error}>
            {(p) => (
              <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} maxLength={200} autoFocus />
            )}
          </Field>
          <Field label="Details" hint="Optional — who it’s for, how it should work.">
            {(p) => (
              <Textarea
                {...p}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                maxLength={5000}
                className="rounded-xl bg-card text-base"
              />
            )}
          </Field>
          <Field label="Status">
            {(p) => (
              <NativeSelect {...p} value={status} onChange={(e) => setStatus(e.target.value as IdeaStatus)}>
                {IDEA_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {IDEA_STATUS_LABELS[s]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{idea ? "Save changes" : "Add idea"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
