import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { BackupControls } from "@/components/app/BackupControls";
import { NotificationToggle } from "@/components/app/NotificationToggle";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { StorageUsage } from "@/components/app/StorageUsage";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import { CURRENCIES, TEXT_SCALES, type Currency, type Settings as AppSettings, type TextScale } from "@/core/schema";
import { summarizeData } from "@/core/backup";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Accessibility & Settings — I’m Ready" },
      { name: "description", content: "Text size, motion, contrast, currency, backups and the information I’m Ready keeps in this browser." },
      { property: "og:title", content: "Accessibility & Settings — I’m Ready" },
      { property: "og:description", content: "Accessibility choices, currency, backups and data controls for I’m Ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const TEXT_SCALE_LABELS: Record<TextScale, string> = { 100: "Standard", 112.5: "Large", 125: "Larger", 150: "Largest" };

function SettingsPage() {
  return (
    <div>
      <PageHeader
        icon={Settings}
        eyebrow="Settings"
        title="Accessibility & Settings"
        description="Changes save straight away, in this browser on this device."
      />
      <DataGate>
        <div className="space-y-8">
          <AccessibilitySection />
          <PersonalSection />
          <section aria-labelledby="alerts-title" className="space-y-3">
            <h2 id="alerts-title" className="text-xl font-semibold">
              Alerts
            </h2>
            <NotificationToggle />
          </section>
          <section aria-labelledby="backup-title" className="surface-card space-y-4 p-6">
            <h2 id="backup-title" className="text-xl font-semibold">
              Backup and restore
            </h2>
            <p className="text-sm text-muted-foreground">
              This is not cloud sync. Download a backup file now and then — clearing this browser’s data removes
              everything saved here.
            </p>
            <BackupControls />
          </section>
          <StorageUsage />
          <ClearDataSection />
        </div>
      </DataGate>
    </div>
  );
}

function useSetting() {
  const { update } = useAppData();
  return <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    update((d) => ({ ...d, settings: { ...d.settings, [key]: value } }));
}

function AccessibilitySection() {
  const { data } = useAppData();
  const set = useSetting();
  const s = data.settings;
  return (
    <section aria-labelledby="a11y-title" className="surface-card space-y-6 p-6">
      <h2 id="a11y-title" className="text-xl font-semibold">
        Reading and comfort
      </h2>
      <div role="group" aria-labelledby="text-size-label" className="space-y-2">
        <p id="text-size-label" className="text-sm font-bold">
          Text size
        </p>
        <div className="flex flex-wrap gap-2">
          {TEXT_SCALES.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={s.textScale === n}
              onClick={() => set("textScale", n)}
              className={cn(
                "min-h-11 rounded-full border px-4 font-bold transition-colors",
                s.textScale === n ? "border-navy bg-navy text-navy-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {TEXT_SCALE_LABELS[n]}
            </button>
          ))}
        </div>
      </div>
      <ToggleRow
        id="reduce-motion"
        label="Reduce motion"
        hint="Turns off animations and moving effects."
        checked={s.reduceMotion}
        onChange={(v) => set("reduceMotion", v)}
      />
      <ToggleRow
        id="high-contrast"
        label="High contrast"
        hint="Stronger text and borders for easier reading."
        checked={s.highContrast}
        onChange={(v) => set("highContrast", v)}
      />
    </section>
  );
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label htmlFor={id} className="text-base font-bold">
          {label}
        </Label>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        aria-describedby={`${id}-hint`}
        className="mt-1 h-7 w-12 [&>span]:size-6 [&>span]:data-[state=checked]:translate-x-5"
      />
    </div>
  );
}

function PersonalSection() {
  const { data } = useAppData();
  const set = useSetting();
  const [name, setName] = useState(data.settings.displayName);
  const [error, setError] = useState<string | undefined>();
  useEffect(() => setName(data.settings.displayName), [data.settings.displayName]);

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (!v) return setError("Type the name you’d like to be greeted by.");
    if (v.length > 60) return setError("Keep it under 60 characters.");
    setError(undefined);
    set("displayName", v);
    toast.success("Name saved");
  };

  return (
    <section aria-labelledby="personal-title" className="surface-card space-y-6 p-6">
      <h2 id="personal-title" className="text-xl font-semibold">
        Name and money
      </h2>
      <form onSubmit={saveName} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
        <div className="flex-1">
          <Field label="What should I’m Ready call you?" error={error}>
            {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={60} />}
          </Field>
        </div>
        <Button type="submit" disabled={name.trim() === data.settings.displayName}>
          Save name
        </Button>
      </form>
      <Field label="Currency" hint="Used for bills. Changing it doesn’t convert amounts you’ve already entered.">
        {(p) => (
          <NativeSelect
            {...p}
            value={data.settings.currency}
            onChange={(e) => {
              set("currency", e.target.value as Currency);
              toast.success(`Currency set to ${e.target.value}`);
            }}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
    </section>
  );
}

function ClearDataSection() {
  const { data, resetAll } = useAppData();
  return (
    <section aria-labelledby="clear-title" className="rounded-3xl border-2 border-destructive/30 bg-card p-6">
      <h2 id="clear-title" className="text-xl font-semibold">
        Clear all data
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Removes everything I’m Ready has saved in this browser: {summarizeData(data)}. Export a backup first if you
        might want it later. This can’t be undone.
      </p>
      <ConfirmDialog
        trigger={
          <Button variant="destructive" className="mt-4">
            <Trash2 /> Clear all data…
          </Button>
        }
        title="Clear everything saved in this browser?"
        description="Tasks, bills, reminders, opportunities, chats, added Council members, apps, ideas and settings will all be removed. The original 24 Council members stay."
        confirmLabel="Clear all data"
        onConfirm={() => {
          resetAll();
          toast.success("All data cleared from this browser");
        }}
      />
    </section>
  );
}
