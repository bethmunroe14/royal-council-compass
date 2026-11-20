import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";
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
import { ReorderButtons } from "@/components/app/ReorderButtons";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import { APP_STATUSES, type AppStatus, type CustomApp } from "@/core/schema";
import { APP_CATEGORIES, APP_STATUS_HINTS, APP_STATUS_LABELS, moveItem } from "@/core/custom";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { safeExternalUrl } from "@/core/urls";

export const Route = createFileRoute("/apps")({
  head: () => ({
    meta: [
      { title: "My Apps — I’m Ready" },
      { name: "description", content: "Keep cards for the apps and services you use. None are connected in this free version." },
      { property: "og:title", content: "My Apps — I’m Ready" },
      { property: "og:description", content: "Cards for the apps you use, all clearly marked Not connected." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppsPage,
});

/** Services people often ask about. Shown for honesty — none can be connected in this version. */
const COMMON_SERVICES = [
  { name: "Calendar", icon: "📅" },
  { name: "Email", icon: "✉️" },
  { name: "Bank accounts", icon: "🏦" },
  { name: "Text messages", icon: "💬" },
  { name: "Job boards", icon: "💼" },
  { name: "Live AI models", icon: "🤖" },
  { name: "Amazon Alexa / Echo", icon: "🔊" },
];

/** What a real Alexa/Echo connection would need. Planning only — nothing here is set up. */
const ALEXA_NEEDS = [
  "An Alexa Skill registered by the owner in Amazon’s developer console.",
  "An always-on online service that answers Alexa’s requests (this free, browser-only version has none).",
  "Secure accounts and “account linking” so Alexa can reach only your own information.",
  "Amazon’s certification review before the skill can be used by other people.",
];

function AppsPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomApp | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={LayoutGrid}
        eyebrow="My Apps"
        title="Your apps"
        description="Keep a card for each app or website you use, with a link and notes."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> Add an app
          </Button>
        }
      />
      <Notice variant="not-connected" title="No apps are connected" className="mb-6">
        App cards are reminders and shortcuts only. I’m Ready never asks for passwords and doesn’t read or share
        data with any app.
      </Notice>
      <DataGate>
        <AppList
          onNew={openNew}
          onEdit={(a) => {
            setEditing(a);
            setOpen(true);
          }}
        />
      </DataGate>

      <section aria-labelledby="common-title" className="mt-10">
        <h2 id="common-title" className="mb-1 text-xl font-semibold">
          Connections people often ask about
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          None of these are available in this free version. They’re listed so it’s clear what isn’t happening.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMMON_SERVICES.map((s) => (
            <li key={s.name} className="flex items-center gap-3 rounded-2xl border bg-card p-4">
              <span className="text-2xl" aria-hidden>
                {s.icon}
              </span>
              <span className="flex-1 font-bold">{s.name}</span>
              <Badge variant="muted">Not connected</Badge>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="alexa-title" className="surface-card mt-10 space-y-3 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-3xl" aria-hidden>🔊</span>
          <h2 id="alexa-title" className="flex-1 text-xl font-semibold">Alexa & Echo centre</h2>
          <Badge variant="muted">Not connected</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          I’m Ready can’t talk to Alexa or Echo devices yet. You can’t ask Alexa about your tasks, bills or reminders,
          and I’m Ready can’t send anything to your Echo. A real connection would need:
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {ALEXA_NEEDS.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Until then, you can add an “Alexa” card above as a reminder or link to the Alexa website.
        </p>
      </section>

      <AppDialog
        open={open}
        onOpenChange={setOpen}
        app={editing}
        onSave={(a) => {
          update((d) => ({ ...d, custom: { ...d.custom, apps: upsertById(d.custom.apps, a) } }));
          toast.success(editing ? "App card updated" : "App card added");
        }}
      />
    </div>
  );
}

function AppList({ onNew, onEdit }: { onNew: () => void; onEdit: (a: CustomApp) => void }) {
  const { data, update } = useAppData();
  const apps = data.custom.apps;

  if (apps.length === 0) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No app cards yet"
        description="Add the apps and websites you use — banking, pharmacy, streaming — to keep links and notes in one place."
        action={
          <Button onClick={onNew}>
            <Plus /> Add your first app
          </Button>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {apps.map((a, i) => {
        const link = a.status === "link-only" ? safeExternalUrl(a.url) : null;
        return (
          <li key={a.id} className="surface-card flex flex-col gap-3 p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-2xl" aria-hidden>
                {a.icon}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold break-words">{a.name}</h2>
                <p className="text-sm text-muted-foreground">{a.category}</p>
              </div>
              <ReorderButtons
                label={a.name}
                canUp={i > 0}
                canDown={i < apps.length - 1}
                onMove={(dir) => update((d) => ({ ...d, custom: { ...d.custom, apps: moveItem(d.custom.apps, a.id, dir) } }))}
              />
            </div>
            <div>
              <Badge variant={a.status === "link-only" ? "info" : "muted"}>{APP_STATUS_LABELS[a.status]}</Badge>
              <p className="mt-1 text-xs text-muted-foreground">{APP_STATUS_HINTS[a.status]}</p>
            </div>
            {a.notes && <p className="line-clamp-3 text-sm">{a.notes}</p>}
            <div className="mt-auto flex flex-wrap gap-2">
              {link && (
                <Button variant="navy" size="sm" asChild>
                  <a href={link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink /> Open website
                  </a>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => onEdit(a)} aria-label={`Edit ${a.name}`}>
                <Pencil /> Edit
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" aria-label={`Delete ${a.name}`}>
                    <Trash2 /> Delete
                  </Button>
                }
                title="Delete this app card?"
                description={`The “${a.name}” card will be removed from this device. The app itself isn’t affected.`}
                onConfirm={() => {
                  update((d) => ({ ...d, custom: { ...d.custom, apps: removeById(d.custom.apps, a.id) } }));
                  toast.success("App card deleted");
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AppDialog({
  open,
  onOpenChange,
  app,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  app: CustomApp | null;
  onSave: (a: CustomApp) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("Other");
  const [icon, setIcon] = useState("📱");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<AppStatus>("not-connected");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setName(app?.name ?? "");
    setCategory(app?.category ?? "Other");
    setIcon(app?.icon ?? "📱");
    setUrl(app?.url ?? "");
    setNotes(app?.notes ?? "");
    setStatus(app?.status ?? "not-connected");
    setErrors({});
  }, [open, app]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const safe = url.trim() ? safeExternalUrl(url) : "";
    if (!name.trim()) errs["name"] = "Give the app a name.";
    if (!icon.trim()) errs["icon"] = "Add an emoji to show on the card.";
    else if (icon.trim().length > 16) errs["icon"] = "Use just one or two emoji.";
    if (safe === null) errs["url"] = "Enter a web address starting with https://, or leave it blank.";
    if (status === "link-only" && !safe) errs["url"] = "Add the website address to use “Website link only”.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({
      id: app?.id ?? createId(),
      name: name.trim(),
      category,
      icon: icon.trim(),
      url: safe ?? "",
      notes: notes.trim(),
      status,
      createdAt: app?.createdAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{app ? "Edit app card" : "Add an app"}</DialogTitle>
          <DialogDescription>Don’t enter passwords or account numbers — this is just a card.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <Field label="App name" required error={errors["name"]}>
              {(p) => (
                <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={80} autoFocus />
              )}
            </Field>
            <Field label="Icon" required error={errors["icon"]}>
              {(p) => <Input {...p} value={icon} onChange={(e) => setIcon(e.target.value)} className={inputClass} maxLength={16} />}
            </Field>
          </div>
          <Field label="Category">
            {(p) => (
              <NativeSelect {...p} value={category} onChange={(e) => setCategory(e.target.value)}>
                {APP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Website" hint="Optional." error={errors["url"]}>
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
          <Field label="Status" hint={APP_STATUS_HINTS[status]}>
            {(p) => (
              <NativeSelect {...p} value={status} onChange={(e) => setStatus(e.target.value as AppStatus)}>
                {APP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {APP_STATUS_LABELS[s]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Notes">
            {(p) => (
              <Textarea
                {...p}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={2000}
                className="rounded-xl bg-card text-base"
              />
            )}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{app ? "Save changes" : "Add app card"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
