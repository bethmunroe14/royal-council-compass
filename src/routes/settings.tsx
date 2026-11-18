import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { BackupControls } from "@/components/app/BackupControls";
import { NotificationToggle } from "@/components/app/NotificationToggle";
import { Notice } from "@/components/app/Notice";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Accessibility & Settings — I’m Ready" },
      { name: "description", content: "Back up, restore and manage the information I’m Ready keeps in this browser." },
      { property: "og:title", content: "Accessibility & Settings — I’m Ready" },
      { property: "og:description", content: "Backups, alerts and accessibility settings for I’m Ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div>
      <PageHeader icon={Settings} eyebrow="Settings" title="Accessibility & Settings" description="Your information stays in this browser on this device." />
      <DataGate>
        <div className="space-y-8">
          <section aria-labelledby="backup-title" className="surface-card space-y-4 p-6">
            <h2 id="backup-title" className="text-xl font-semibold">Backup and restore</h2>
            <p className="text-sm text-muted-foreground">Download a backup file now and then. Clearing this browser’s data removes everything saved here.</p>
            <BackupControls />
          </section>
          <section aria-labelledby="alerts-title" className="space-y-3">
            <h2 id="alerts-title" className="text-xl font-semibold">Alerts</h2>
            <NotificationToggle />
          </section>
          <Notice variant="not-connected" title="Text size, motion, contrast, name and currency controls are still being built">
            They’ll appear here next. Your saved choices are already kept and applied.
          </Notice>
        </div>
      </DataGate>
    </div>
  );
}
