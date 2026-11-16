import { Button } from "@/components/ui/button";
import { Notice } from "./Notice";
import { useAppData } from "@/state/app-data";
import { downloadText } from "@/core/backup";
import { format } from "date-fns";

/** Global, honest feedback about reading/saving data on this device. */
export function DataStatusBanner() {
  const { ready, loadResult, saveError, savingPaused, dismissLoadNotice, resumeSaving } = useAppData();
  if (!ready || !loadResult) return null;

  const items = [];

  if (loadResult.status === "unavailable") {
    items.push(
      <Notice key="unavail" variant="warning" role="alert" title="Saving isn’t available in this browser">
        {loadResult.error} You can still use the site, but changes will disappear when you close this tab. Private
        browsing modes often cause this.
      </Notice>,
    );
  }

  if (loadResult.status === "unreadable" || loadResult.status === "recovered") {
    const raw = loadResult.raw;
    items.push(
      <Notice
        key="load"
        variant={loadResult.status === "unreadable" ? "danger" : "warning"}
        role="alert"
        title={
          loadResult.status === "unreadable"
            ? "We couldn’t read your saved information"
            : "Some saved information couldn’t be read"
        }
      >
        <ul className="ml-4 list-disc">
          {loadResult.issues.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
        <p className="mt-2">
          {loadResult.backupSaved
            ? "Your original saved information has been kept as a recovery copy in this browser."
            : "We couldn’t make a recovery copy, so saving is paused to protect your original information."}{" "}
          Download it to keep it safe.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => downloadText(`im-ready-original-${format(new Date(), "yyyy-MM-dd-HHmm")}.json`, raw)}
          >
            Download original
          </Button>
          {savingPaused ? (
            <Button size="sm" variant="navy" onClick={resumeSaving}>
              I’ve downloaded it — continue and save
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={dismissLoadNotice}>
              Dismiss
            </Button>
          )}
        </div>
      </Notice>,
    );
  }

  if (saveError && loadResult.status !== "unavailable") {
    items.push(
      <Notice key="save" variant="danger" role="alert" title="Your latest change wasn’t saved on this device">
        {saveError}
      </Notice>,
    );
  }

  if (items.length === 0) return null;
  return <div className="mb-6 space-y-3">{items}</div>;
}
