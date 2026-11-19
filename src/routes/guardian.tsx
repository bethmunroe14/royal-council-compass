import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { Notice } from "@/components/app/Notice";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { useAppData } from "@/state/app-data";
import { GUARDIAN_SECTIONS, guardianProgress } from "@/features/guardian/checklist";

export const Route = createFileRoute("/guardian")({
  head: () => ({
    meta: [
      { title: "Device & Network Guardian — I’m Ready" },
      { name: "description", content: "A step-by-step safety checklist for your devices, accounts and home Wi-Fi. Nothing is scanned." },
      { property: "og:title", content: "Device & Network Guardian — I’m Ready" },
      { property: "og:description", content: "A calm safety checklist for devices and home networks. Nothing is scanned." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuardianPage,
});

function GuardianPage() {
  return (
    <div>
      <PageHeader
        icon={ShieldCheck}
        eyebrow="Device & Network Guardian"
        title="Stay safe, step by step"
        description="Tick off each step as you do it. Your progress is saved in this browser."
      />
      <Notice variant="not-connected" title="Nothing is scanned" className="mb-6">
        A website can’t look inside your devices, router or network, so I’m Ready doesn’t check them. This is a guide
        you follow yourself.
      </Notice>
      <DataGate>
        <Checklist />
      </DataGate>
    </div>
  );
}

function Checklist() {
  const { data, update } = useAppData();
  const checked = data.guardianChecklist;
  const { done, total } = guardianProgress(checked);
  const pct = total ? Math.round((done / total) * 100) : 0;

  const toggle = (id: string, value: boolean) =>
    update((d) => ({ ...d, guardianChecklist: { ...d.guardianChecklist, [id]: value } }));

  return (
    <div className="space-y-8">
      <section aria-labelledby="progress-title" className="surface-card space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="progress-title" className="text-lg font-semibold">
            {done} of {total} steps done
          </h2>
          <ConfirmDialog
            trigger={
              <Button variant="outline" size="sm" disabled={done === 0}>
                <RotateCcw /> Start over
              </Button>
            }
            title="Clear all ticks?"
            description="Every step will be marked as not done. Nothing else changes."
            confirmLabel="Clear ticks"
            destructive={false}
            onConfirm={() => {
              update((d) => ({ ...d, guardianChecklist: {} }));
              toast.success("Checklist cleared");
            }}
          />
        </div>
        <Progress value={pct} aria-label={`${pct}% of safety steps done`} />
      </section>

      {GUARDIAN_SECTIONS.map((s) => (
        <section key={s.id} aria-labelledby={`g-${s.id}`}>
          <h2 id={`g-${s.id}`} className="text-xl font-semibold">
            {s.title}
          </h2>
          <p className="mb-3 text-sm text-muted-foreground">{s.intro}</p>
          <ul className="space-y-2">
            {s.items.map((item) => {
              const id = `gi-${item.id}`;
              const on = checked[item.id] === true;
              return (
                <li key={item.id} className="flex gap-3 rounded-2xl border bg-card p-4">
                  <Checkbox
                    id={id}
                    checked={on}
                    onCheckedChange={(v) => toggle(item.id, v === true)}
                    className="mt-0.5 size-6"
                    aria-describedby={`${id}-how`}
                  />
                  <div className="min-w-0">
                    <label htmlFor={id} className={on ? "font-bold text-muted-foreground line-through" : "font-bold"}>
                      {item.title}
                    </label>
                    <p id={`${id}-how`} className="mt-0.5 text-sm text-muted-foreground">
                      {item.how}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <Notice variant="warning" title="Think you’ve been scammed or hacked?">
        Contact your bank using the number on your card, change the affected passwords from a device you trust, and
        report fraud to the Canadian Anti-Fraud Centre or your local police.
      </Notice>
    </div>
  );
}
