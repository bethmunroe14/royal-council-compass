import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Pencil, Plus, SlidersHorizontal, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { ReorderButtons } from "@/components/app/ReorderButtons";
import { PersonaAvatar } from "@/components/app/PersonaAvatar";
import { Field, inputClass } from "@/components/app/fields";
import { PersonaDialog } from "@/features/council/PersonaDialog";
import { TemplatesSection } from "@/features/customize/TemplatesSection";
import { ShortcutsSection } from "@/features/customize/ShortcutsSection";
import {
  archiveCouncilMember,
  deleteCustomMember,
  moveCouncilMember,
  restoreCouncilMember,
  saveCustomMember,
} from "@/features/council/manage";
import { validateReminderTypeName } from "@/features/customize/validation";
import { useAppData } from "@/state/app-data";
import { useCouncil } from "@/state/council";
import { allReminderTypes, removeReminderType, removeTaskCategory, validateCategoryName } from "@/core/custom";
import { TASK_CATEGORIES, type CustomPersona } from "@/core/schema";
import { createId } from "@/core/ids";

export const Route = createFileRoute("/customize")({
  head: () => ({
    meta: [
      { title: "Customize I’m Ready — I’m Ready" },
      { name: "description", content: "Add, edit, reorder, archive and restore Council members, and add task categories, task templates, reminder types and home shortcuts." },
      { property: "og:title", content: "Customize I’m Ready — I’m Ready" },
      { property: "og:description", content: "Add Council members, task categories and reminder types — saved in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomizePage,
});

function CustomizePage() {
  return (
    <div>
      <PageHeader
        icon={SlidersHorizontal}
        eyebrow="Customize I’m Ready"
        title="Add to I’m Ready"
        description="Add your own Council members, task categories, templates, reminder types and home shortcuts. The menu and layout stay the same for everyone."
      />
      <nav aria-label="Customize sections" className="mb-8 flex flex-wrap gap-2">
        {[
          ["council", "Council members"],
          ["categories", "Task categories"],
          ["templates", "Task templates"],
          ["reminder-types", "Reminder types"],
          ["shortcuts", "Shortcuts"],
          ["more", "Apps, ideas & more"],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border bg-card px-4 font-bold hover:border-primary">
            {label}
          </a>
        ))}
      </nav>
      <DataGate>
        <div className="space-y-12">
          <CouncilSection />
          <CategoriesSection />
          <TemplatesSection />
          <ReminderTypesSection />
          <ShortcutsSection />
          <MoreSection />
        </div>
      </DataGate>
    </div>
  );
}

function CouncilSection() {
  const { data, update } = useAppData();
  const council = useCouncil();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomPersona | null>(null);

  const startEdit = (id: string) => {
    setEditing(data.custom.personas.find((p) => p.id === id) ?? null);
    setOpen(true);
  };

  return (
    <section id="council" aria-labelledby="council-title" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="council-title" className="text-2xl font-semibold">Council members</h2>
          <p className="text-sm text-muted-foreground">
            {council.active.length} active · {council.archived.length} archived · no limit on how many you add. The original 24
            can be archived and restored but never deleted.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <UserPlus /> Add a Council member
        </Button>
      </div>

      <ol className="space-y-2" aria-label="Active Council members, in display order">
        {council.active.map((m, i) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-3">
            <PersonaAvatar persona={m} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">
                {m.name} {m.source === "custom" && <Badge variant="secondary" className="ml-1">Added by you</Badge>}
              </p>
              <p className="text-sm text-muted-foreground">{m.specialty}</p>
            </div>
            <ReorderButtons
              label={m.name}
              canUp={i > 0}
              canDown={i < council.active.length - 1}
              onMove={(dir) => update((d) => moveCouncilMember(d, m.id, dir))}
            />
            {m.source === "custom" && (
              <Button variant="outline" size="sm" onClick={() => startEdit(m.id)} aria-label={`Edit ${m.name}`}>
                <Pencil /> Edit
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              aria-label={`Archive ${m.name}`}
              onClick={() => {
                update((d) => archiveCouncilMember(d, m.id));
                toast.success(`${m.name} archived`, { description: "Restore them any time below." });
              }}
            >
              <Archive /> Archive
            </Button>
          </li>
        ))}
      </ol>
      {council.active.length === 0 && (
        <p className="rounded-2xl border border-dashed p-5 text-muted-foreground">Every member is archived. Restore one below.</p>
      )}

      <h3 className="mb-2 mt-6 text-lg font-semibold">Archived</h3>
      {council.archived.length === 0 ? (
        <p className="text-sm text-muted-foreground">No archived members. Archived members are hidden from the Council but kept safe here.</p>
      ) : (
        <ul className="space-y-2">
          {council.archived.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed bg-card/60 p-3">
              <PersonaAvatar persona={m} size="sm" />
              <p className="min-w-0 flex-1 font-bold">{m.name}</p>
              <Button
                variant="outline"
                size="sm"
                aria-label={`Restore ${m.name}`}
                onClick={() => {
                  update((d) => restoreCouncilMember(d, m.id));
                  toast.success(`${m.name} restored`);
                }}
              >
                <ArchiveRestore /> Restore
              </Button>
              {m.source === "custom" && (
                <ConfirmDialog
                  trigger={
                    <Button variant="ghost" size="sm" aria-label={`Delete ${m.name} permanently`}>
                      <Trash2 /> Delete
                    </Button>
                  }
                  title={`Delete ${m.name} permanently?`}
                  description="Their profile and demo chat will be removed from this browser. This can’t be undone."
                  onConfirm={() => {
                    update((d) => deleteCustomMember(d, m.id));
                    toast.success(`${m.name} deleted`);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      <PersonaDialog
        open={open}
        onOpenChange={setOpen}
        member={editing}
        takenNames={council.all.map((m) => m.name)}
        onSave={(m) => {
          update((d) => saveCustomMember(d, m));
          toast.success(editing ? `${m.name} updated` : `${m.name} joined the Council`);
        }}
      />
    </section>
  );
}

function CategoriesSection() {
  const { data, update } = useAppData();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();
  const custom = data.custom.taskCategories;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const err = validateCategoryName(name, custom);
    if (err) return setError(err);
    update((d) => ({ ...d, custom: { ...d.custom, taskCategories: [...d.custom.taskCategories, name.trim()] } }));
    toast.success(`Category “${name.trim()}” added`);
    setName("");
    setError(undefined);
  };

  return (
    <section id="categories" aria-labelledby="cat-title" className="scroll-mt-24 surface-card space-y-4 p-6">
      <div>
        <h2 id="cat-title" className="text-2xl font-semibold">Task categories</h2>
        <p className="text-sm text-muted-foreground">Used in the Daily Life Organizer.</p>
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Built-in categories">
        {TASK_CATEGORIES.map((c) => (
          <li key={c}>
            <Badge variant="muted">{c}</Badge>
          </li>
        ))}
      </ul>
      {custom.length > 0 ? (
        <ul className="space-y-2" aria-label="Your categories">
          {custom.map((c) => (
            <li key={c} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
              <span className="flex-1 font-bold">{c}</span>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" aria-label={`Remove category ${c}`}>
                    <Trash2 /> Remove
                  </Button>
                }
                title={`Remove “${c}”?`}
                description="Tasks and templates in this category move to “Other”. Nothing is deleted."
                confirmLabel="Remove"
                onConfirm={() => update((d) => removeTaskCategory(d, c))}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">You haven’t added any categories yet.</p>
      )}
      <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
        <div className="flex-1">
          <Field label="New category" error={error}>
            {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={40} placeholder="e.g. School" />}
          </Field>
        </div>
        <Button type="submit">
          <Plus /> Add category
        </Button>
      </form>
    </section>
  );
}

function ReminderTypesSection() {
  const { data, update } = useAppData();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🔔");
  const [error, setError] = useState<string | undefined>();
  const custom = data.custom.reminderTypes;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const err = validateReminderTypeName(name, custom) ?? (!emoji.trim() ? "Add an emoji." : null);
    if (err) return setError(err);
    const t = { id: `custom-${createId()}`, name: name.trim(), emoji: emoji.trim().slice(0, 16) };
    update((d) => ({ ...d, custom: { ...d.custom, reminderTypes: [...d.custom.reminderTypes, t] } }));
    toast.success(`Reminder type “${t.name}” added`);
    setName("");
    setError(undefined);
  };

  return (
    <section id="reminder-types" aria-labelledby="rt-title" className="scroll-mt-24 surface-card space-y-4 p-6">
      <div>
        <h2 id="rt-title" className="text-2xl font-semibold">Reminder types</h2>
        <p className="text-sm text-muted-foreground">Used in Reminders & Alerts.</p>
      </div>
      <ul className="space-y-2">
        {allReminderTypes(custom).map((t) => {
          const mine = custom.some((c) => c.id === t.id);
          return (
            <li key={t.id} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
              <span aria-hidden>{t.emoji}</span>
              <span className="flex-1 font-bold">{t.name}</span>
              {mine ? (
                <ConfirmDialog
                  trigger={
                    <Button variant="ghost" size="sm" aria-label={`Remove reminder type ${t.name}`}>
                      <Trash2 /> Remove
                    </Button>
                  }
                  title={`Remove “${t.name}”?`}
                  description="Reminders of this type become “General”. Nothing is deleted."
                  confirmLabel="Remove"
                  onConfirm={() => update((d) => removeReminderType(d, t.id))}
                />
              ) : (
                <Badge variant="muted">Built in</Badge>
              )}
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} className="grid gap-3 sm:grid-cols-[1fr_100px_auto] sm:items-end" noValidate>
        <Field label="New reminder type" error={error}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={40} placeholder="e.g. Pet care" />}
        </Field>
        <Field label="Emoji">
          {(p) => <Input {...p} value={emoji} onChange={(e) => setEmoji(e.target.value)} className={inputClass} maxLength={16} />}
        </Field>
        <Button type="submit">
          <Plus /> Add type
        </Button>
      </form>
    </section>
  );
}

function MoreSection() {
  return (
    <section id="more" aria-labelledby="more-title" className="scroll-mt-24">
      <h2 id="more-title" className="mb-3 text-2xl font-semibold">Apps, ideas & more</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        <li className="rounded-2xl border bg-card p-4">
          <p className="font-bold">Custom app cards</p>
          <p className="text-sm text-muted-foreground">Add, edit and reorder cards on My Apps. They always start as “Not connected”.</p>
          <Link to="/apps" className="mt-2 inline-flex min-h-11 items-center font-bold text-teal-ink hover:underline">Go to My Apps</Link>
        </li>
        <li className="rounded-2xl border bg-card p-4">
          <p className="font-bold">Feature ideas</p>
          <p className="text-sm text-muted-foreground">Your personal wish list with Idea / Planned / In progress / Done.</p>
          <Link to="/ideas" className="mt-2 inline-flex min-h-11 items-center font-bold text-teal-ink hover:underline">Go to Feature Ideas</Link>
        </li>
      </ul>
    </section>
  );
}
