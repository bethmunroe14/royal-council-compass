import { useState, type FormEvent } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { ReorderButtons } from "@/components/app/ReorderButtons";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import { moveItem } from "@/core/custom";
import { MODULES, getModule } from "@/config/modules";
import { createId } from "@/core/ids";
import { MAX_SHORTCUTS, validateShortcut, type ShortcutDraft } from "./extras";

const SECTIONS = MODULES.filter((m) => m.id !== "home");

export function ShortcutsSection() {
  const { data, update } = useAppData();
  const shortcuts = data.custom.shortcuts;
  const [draft, setDraft] = useState<ShortcutDraft>({ label: "", kind: "module", target: SECTIONS[0]?.id ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = validateShortcut(draft, shortcuts, createId());
    if (!r.ok) return setErrors(r.errors);
    update((d) => ({ ...d, custom: { ...d.custom, shortcuts: [...d.custom.shortcuts, r.value] } }));
    toast.success(`Shortcut “${r.value.label}” added`, { description: "Saved. Showing shortcuts on the Command Centre is the next step." });
    setDraft({ label: "", kind: draft.kind, target: draft.kind === "module" ? (SECTIONS[0]?.id ?? "") : "" });
    setErrors({});
  };

  const describe = (kind: string, target: string) =>
    kind === "module" ? `Opens ${getModule(target)?.label ?? "a section that no longer exists"}` : `Opens ${target} in a new tab`;

  return (
    <section id="shortcuts" aria-labelledby="sc-title" className="scroll-mt-24 surface-card space-y-4 p-6">
      <div>
        <h2 id="sc-title" className="text-2xl font-semibold">Command Centre shortcuts</h2>
        <p className="text-sm text-muted-foreground">
          Quick buttons on your home page, up to {MAX_SHORTCUTS}. They only open a section or website — the menu stays the same.
        </p>
      </div>

      {shortcuts.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">No shortcuts yet. Add one below.</p>
      ) : (
        <ol className="space-y-2" aria-label="Your shortcuts, in display order">
          {shortcuts.map((s, i) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-3 py-2">
              {s.kind === "url" && <ExternalLink className="size-4 text-teal-ink" aria-hidden />}
              <div className="min-w-0 flex-1">
                <p className="font-bold">{s.label}</p>
                <p className="truncate text-sm text-muted-foreground">{describe(s.kind, s.target)}</p>
              </div>
              <ReorderButtons
                label={s.label}
                canUp={i > 0}
                canDown={i < shortcuts.length - 1}
                onMove={(dir) => update((d) => ({ ...d, custom: { ...d.custom, shortcuts: moveItem(d.custom.shortcuts, s.id, dir) } }))}
              />
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" aria-label={`Remove shortcut ${s.label}`}>
                    <Trash2 /> Remove
                  </Button>
                }
                title={`Remove shortcut “${s.label}”?`}
                description="Only the button is removed. Nothing else changes."
                confirmLabel="Remove"
                onConfirm={() => update((d) => ({ ...d, custom: { ...d.custom, shortcuts: d.custom.shortcuts.filter((x) => x.id !== s.id) } }))}
              />
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={submit} className="grid gap-3 rounded-2xl border bg-muted/40 p-4 sm:grid-cols-2" noValidate aria-label="Add a shortcut">
        <Field label="Button name" required error={errors["label"]}>
          {(p) => <Input {...p} value={draft.label} onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))} className={inputClass} maxLength={40} placeholder="e.g. Pay rent" />}
        </Field>
        <Field label="Opens">
          {(p) => (
            <NativeSelect
              {...p}
              value={draft.kind}
              onChange={(e) => {
                const kind = e.target.value === "url" ? "url" : "module";
                setDraft((d) => ({ ...d, kind, target: kind === "module" ? (SECTIONS[0]?.id ?? "") : "" }));
                setErrors({});
              }}
            >
              <option value="module">A section of I’m Ready</option>
              <option value="url">A website (new tab)</option>
            </NativeSelect>
          )}
        </Field>
        {draft.kind === "module" ? (
          <Field label="Section" error={errors["target"]}>
            {(p) => (
              <NativeSelect {...p} value={draft.target} onChange={(e) => setDraft((d) => ({ ...d, target: e.target.value }))}>
                {SECTIONS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </NativeSelect>
            )}
          </Field>
        ) : (
          <Field label="Website address" hint="Opens in a new tab. Nothing is connected or shared." error={errors["target"]}>
            {(p) => <Input {...p} type="url" value={draft.target} onChange={(e) => setDraft((d) => ({ ...d, target: e.target.value }))} className={inputClass} maxLength={2000} placeholder="https://example.com" />}
          </Field>
        )}
        <div className="flex items-end">
          <Button type="submit" className="w-full sm:w-auto">
            <Plus /> Add shortcut
          </Button>
        </div>
      </form>
    </section>
  );
}
