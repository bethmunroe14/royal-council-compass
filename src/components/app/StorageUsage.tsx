import { useEffect, useState } from "react";
import { HardDrive } from "lucide-react";
import { STORAGE_KEY, getBrowserStorage } from "@/core/storage";
import { formatBytes, localStorageUsage } from "@/core/storage-usage";
import { useAppData } from "@/state/app-data";

/** Shows real browser storage use. Honest about limits: there is no unlimited storage in this version. */
export function StorageUsage() {
  const { data } = useAppData();
  const [usage, setUsage] = useState(() => localStorageUsage(null));
  const [estimate, setEstimate] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    try {
      setUsage(localStorageUsage(getBrowserStorage()?.getItem(STORAGE_KEY) ?? null));
    } catch {
      setUsage(localStorageUsage(null));
    }
  }, [data]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.storage?.estimate) return;
    navigator.storage
      .estimate()
      .then((e) => setEstimate({ usage: e.usage ?? 0, quota: e.quota ?? 0 }))
      .catch(() => setEstimate(null));
  }, []);

  return (
    <section aria-labelledby="storage-title" className="surface-card space-y-4 p-6">
      <h2 id="storage-title" className="flex items-center gap-2 text-xl font-semibold">
        <HardDrive className="size-5" aria-hidden /> Storage on this device
      </h2>
      <div>
        <div className="mb-1 flex justify-between text-sm font-bold">
          <span>I’m Ready’s saved information</span>
          <span>{usage.percent}% of about 5 MB</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={usage.percent} aria-label="Browser storage used by I’m Ready">
          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(usage.percent, 1)}%` }} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {usage.chars.toLocaleString()} characters saved. Browsers usually let a website keep about 5 MB this way; pictures
          you upload for Council members use the most space.
        </p>
      </div>
      {estimate && estimate.quota > 0 && (
        <p className="text-sm text-muted-foreground">
          Your browser reports {formatBytes(estimate.usage)} used by this website out of an estimated{" "}
          {formatBytes(estimate.quota)} it may allow for all kinds of website storage.
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        <strong className="text-foreground">Unlimited storage isn’t available in this version.</strong> Truly large or
        unlimited storage, and syncing between devices, would need secure online storage with accounts — which isn’t
        set up, because this version is free and keeps everything in your browser. Keep exporting backups.
      </p>
    </section>
  );
}
