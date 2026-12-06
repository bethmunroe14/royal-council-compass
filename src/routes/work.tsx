import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { OPPORTUNITY_STATUSES, type Opportunity, type OpportunityStatus } from "@/core/schema";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { safeExternalUrl } from "@/core/urls";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work & Income Finder — I’m Ready" },
      {
        name: "description",
        content: "Save job and income opportunities you find and track where you are with each one.",
      },
      { property: "og:title", content: "Work & Income Finder — I’m Ready" },
      {
        property: "og:description",
        content: "Your own list of job and income opportunities. No job boards are connected.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkPage,
});

const STATUS_VARIANT: Record<OpportunityStatus, "info" | "warning" | "success" | "muted" | "outline"> = {
  Interested: "outline",
  Applied: "info",
  Interview: "warning",
  Offer: "success",
  Closed: "muted",
};

type Filter = OpportunityStatus | "All";

function makeSampleOpportunities(): Opportunity[] {
  const now = new Date().toISOString();
  return [
    { id: createId(), title: "[Demo sample] Remote customer support specialist", organization: "Sample Co. (not a live listing)", url: "", status: "Interested", notes: "Example card to show how saved opportunities look. Edit or delete anytime.", createdAt: now },
    { id: createId(), title: "[Demo sample] Weekend craft market table", organization: "Local Community Market (sample)", url: "", status: "Applied", notes: "Example side-income idea. Replace with your own real opportunities.", createdAt: now },
    { id: createId(), title: "[Demo sample] Virtual assistant — flexible hours", organization: "Sample Agency (not a live listing)", url: "", status: "Interview", notes: "Example card for tracking interview notes and next steps.", createdAt: now },
  ];
}

function WorkPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={Briefcase}
        eyebrow="Work & Income Finder"
        title="Your opportunities"
        description="Save jobs, gigs and income ideas you find, and track where you are with each."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> Save an opportunity
          </Button>
        }
      />
      <Notice variant="not-connected" title="Live job listings — not connected" className="mb-6">
        I’m Ready doesn’t search job boards or show live listings. Add opportunities you find yourself, with a link
        to the original posting.
      </Notice>
      <DataGate>
        <OpportunityList
          onNew={openNew}
          onEdit={(o) => {
            setEditing(o);
            setOpen(true);
          }}
        />
      </DataGate>
      <OpportunityDialog
        open={open}
        onOpenChange={setOpen}
        item={editing}
        onSave={(o) => {
          update((d) => ({ ...d, opportunities: upsertById(d.opportunities, o) }));
          toast.success(editing ? "Opportunity updated" : "Opportunity saved");
        }}
      />
    </div>
  );
}

function OpportunityList({ onNew, onEdit }: { onNew: () => void; onEdit: (o: Opportunity) => void }) {
  const { data, update } = useAppData();
  const [filter, setFilter] = useState<Filter>("All");
  const visible = useMemo(
    () =>
      data.opportunities
        .filter((o) => filter === "All" || o.status === filter)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.opportunities, filter],
  );

  if (data.opportunities.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No opportunities saved yet"
        description="Found a job post, gig or side-income idea? Save it here so you don’t lose track."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={onNew}>
              <Plus /> Save your first opportunity
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                update((d) => ({ ...d, opportunities: makeSampleOpportunities() }));
                toast.success("Loaded 3 demo sample opportunities");
              }}
            >
              Try 3 demo examples
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {(["All", ...OPPORTUNITY_STATUSES] as Filter[]).map((s) => {
          const count = s === "All" ? data.opportunities.length : data.opportunities.filter((o) => o.status === s).length;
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
              {s} <span className="tabular-nums opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">
          No opportunities with this status.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((o) => {
            const link = safeExternalUrl(o.url);
            return (
              <li key={o.id} className="surface-card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold break-words">{o.title}</h2>
                    {o.organization && <p className="text-sm text-muted-foreground">{o.organization}</p>}
                  </div>
                  <Badge variant={STATUS_VARIANT[o.status]}>{o.status}</Badge>
                </div>
                {o.notes && <p className="line-clamp-3 text-sm text-muted-foreground">{o.notes}</p>}
                <label className="block text-sm font-bold">
                  <span className="sr-only">Status for {o.title}</span>
                  <NativeSelect
                    value={o.status}
                    aria-label={`Status for ${o.title}`}
                    onChange={(e) =>
                      update((d) => ({
                        ...d,
                        opportunities: upsertById(d.opportunities, { ...o, status: e.target.value as OpportunityStatus }),
                      }))
                    }
                  >
                    {OPPORTUNITY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </NativeSelect>
                </label>
                <div className="mt-auto flex flex-wrap gap-2">
                  {link && (
                    <Button variant="navy" size="sm" asChild>
                      <a href={link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink /> Open posting
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => onEdit(o)} aria-label={`Edit ${o.title}`}>
                    <Pencil /> Edit
                  </Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Delete ${o.title}`}>
                        <Trash2 /> Delete
                      </Button>
                    }
                    title="Delete this opportunity?"
                    description={`“${o.title}” will be removed from this device.`}
                    onConfirm={() => {
                      update((d) => ({ ...d, opportunities: removeById(d.opportunities, o.id) }));
                      toast.success("Opportunity deleted");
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

function OpportunityDialog({
  open,
  onOpenChange,
  item,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  item: Opportunity | null;
  onSave: (o: Opportunity) => void;
}) {
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<OpportunityStatus>("Interested");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(item?.title ?? "");
    setOrganization(item?.organization ?? "");
    setUrl(item?.url ?? "");
    setStatus(item?.status ?? "Interested");
    setNotes(item?.notes ?? "");
    setErrors({});
  }, [open, item]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const safe = url.trim() ? safeExternalUrl(url) : "";
    if (!title.trim()) errs["title"] = "Give it a title, like “Part-time cashier”.";
    if (safe === null) errs["url"] = "Enter a web address starting with https://, or leave it blank.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({
      id: item?.id ?? createId(),
      title: title.trim(),
      organization: organization.trim(),
      url: safe ?? "",
      status,
      notes: notes.trim(),
      createdAt: item?.createdAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Edit opportunity" : "Save an opportunity"}</DialogTitle>
          <DialogDescription>Saved in this browser only. Nothing is sent to employers.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Title" required error={errors["title"]}>
            {(p) => (
              <Input
                {...p}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                maxLength={200}
                autoFocus
              />
            )}
          </Field>
          <Field label="Company or organization">
            {(p) => (
              <Input
                {...p}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className={inputClass}
                maxLength={200}
              />
            )}
          </Field>
          <Field label="Link to the posting" hint="Optional. Opens in a new tab." error={errors["url"]}>
            {(p) => (
              <Input
                {...p}
                type="url"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className={inputClass}
                maxLength={2000}
                placeholder="https://"
              />
            )}
          </Field>
          <Field label="Status">
            {(p) => (
              <NativeSelect {...p} value={status} onChange={(e) => setStatus(e.target.value as OpportunityStatus)}>
                {OPPORTUNITY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Notes" hint="Pay, hours, contact person, next step…">
            {(p) => (
              <Textarea
                {...p}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={5000}
                className="rounded-xl bg-card text-base"
              />
            )}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{item ? "Save changes" : "Save opportunity"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
