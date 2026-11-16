import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./ConfirmDialog";
import { Notice } from "./Notice";
import { useAppData } from "@/state/app-data";
import { backupFilename, createBackupJson, downloadText, parseBackup, summarizeData } from "@/core/backup";
import type { AppData } from "@/core/schema";

export function BackupControls() {
  const { data, replaceAll } = useAppData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ data: AppData; issues: string[]; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const exportNow = () => {
    try {
      downloadText(backupFilename(), createBackupJson(data));
      toast.success("Backup downloaded", { description: "Keep this file somewhere safe." });
    } catch {
      toast.error("Couldn’t create the backup file in this browser.");
    }
  };

  const onFile = async (file: File | undefined) => {
    setError(null);
    setPending(null);
    if (!file) return;
    try {
      const text = await file.text();
      const r = parseBackup(text);
      if (!r.ok) setError(r.error);
      else setPending({ data: r.data, issues: r.issues, name: file.name });
    } catch {
      setError("That file couldn’t be opened.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button variant="navy" onClick={exportNow}>
          <Download /> Export backup (JSON)
        </Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload /> Import backup…
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Choose an I’m Ready backup file to import"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>

      {error && (
        <Notice variant="danger" role="alert" title="This file can’t be imported">
          {error} Nothing was changed.
        </Notice>
      )}

      {pending && (
        <Notice variant="info" role="status" title={`Ready to import “${pending.name}”`}>
          <p>Contains: {summarizeData(pending.data)}.</p>
          {pending.issues.length > 0 && (
            <ul className="ml-4 mt-1 list-disc">
              {pending.issues.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
          <p className="mt-1">Importing replaces everything currently saved in this browser.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ConfirmDialog
              trigger={<Button size="sm">Replace my data with this backup</Button>}
              title="Replace all current data?"
              description={
                <>
                  Your current information ({summarizeData(data)}) will be replaced. Export a backup first if you
                  might want it later.
                </>
              }
              confirmLabel="Replace data"
              onConfirm={() => {
                replaceAll(pending.data);
                setPending(null);
                toast.success("Backup imported");
              }}
            />
            <Button size="sm" variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        </Notice>
      )}
    </div>
  );
}
