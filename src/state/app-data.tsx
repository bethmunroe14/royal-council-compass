import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { createDefaultData, type AppData } from "@/core/schema";
import {
  STORAGE_KEY,
  getBrowserStorage,
  loadAppData,
  saveAppData,
  type LoadResult,
} from "@/core/storage";
import { remindersToAnnounce } from "@/core/reminders";

interface AppDataContextValue {
  /** False until browser data has been read (SSR and first paint show a loading state). */
  ready: boolean;
  data: AppData;
  loadResult: LoadResult | null;
  saveError: string | null;
  /** Saving is paused when unreadable data could not be backed up, so it is never overwritten. */
  savingPaused: boolean;
  update: (fn: (d: AppData) => AppData) => void;
  replaceAll: (data: AppData) => void;
  resetAll: () => void;
  dismissLoadNotice: () => void;
  resumeSaving: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(createDefaultData);
  const [loadResult, setLoadResult] = useState<LoadResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savingPaused, setSavingPaused] = useState(false);
  const skipNextSave = useRef(true);

  // Load once on the client.
  useEffect(() => {
    const result = loadAppData(getBrowserStorage());
    setData(result.data);
    setLoadResult(result);
    if ((result.status === "unreadable" || result.status === "recovered") && !result.backupSaved) {
      setSavingPaused(true);
    }
    skipNextSave.current = true;
    setReady(true);
  }, []);

  // Persist on change.
  useEffect(() => {
    if (!ready) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    if (savingPaused) return;
    const r = saveAppData(getBrowserStorage(), data);
    if (!r.ok) {
      setSaveError((prev) => {
        if (prev !== r.error) toast.error("Couldn’t save on this device", { description: r.error });
        return r.error;
      });
    } else {
      setSaveError(null);
    }
  }, [data, ready, savingPaused]);

  // Keep multiple open tabs in sync.
  useEffect(() => {
    if (!ready) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const result = loadAppData(getBrowserStorage());
      if (result.status === "ok" || result.status === "empty") {
        skipNextSave.current = true;
        setData(result.data);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [ready]);

  // Apply accessibility settings to the page.
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${data.settings.textScale}%`;
    root.classList.toggle("reduce-motion", data.settings.reduceMotion);
    root.classList.toggle("high-contrast", data.settings.highContrast);
  }, [data.settings.textScale, data.settings.reduceMotion, data.settings.highContrast]);

  // Announce reminders that come due while the site is open (in-tab only).
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      setData((d) => {
        const due = remindersToAnnounce(d.reminders, new Date());
        if (due.length === 0) return d;
        const canNotify =
          d.settings.notificationsEnabled &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted";
        for (const r of due) {
          if (canNotify) {
            try {
              new Notification("I’m Ready reminder", { body: r.title, tag: r.id });
            } catch {
              /* some browsers only allow notifications from a service worker */
            }
          }
          toast(`Reminder: ${r.title}`, { description: "This reminder is now due." });
        }
        const stamp = new Date().toISOString();
        const ids = new Set(due.map((r) => r.id));
        return {
          ...d,
          reminders: d.reminders.map((r) => (ids.has(r.id) ? { ...r, notifiedAt: stamp } : r)),
        };
      });
    };
    check();
    const t = window.setInterval(check, 30_000);
    return () => window.clearInterval(t);
  }, [ready]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);
  const replaceAll = useCallback((next: AppData) => {
    setSavingPaused(false);
    setData(next);
  }, []);
  const resetAll = useCallback(() => {
    setSavingPaused(false);
    setData(createDefaultData());
  }, []);
  const dismissLoadNotice = useCallback(() => setLoadResult((r) => (r ? { status: "ok", data: r.data } : r)), []);
  const resumeSaving = useCallback(() => {
    setSavingPaused(false);
    setData((d) => ({ ...d }));
  }, []);

  const value = useMemo(
    () => ({
      ready,
      data,
      loadResult,
      saveError,
      savingPaused,
      update,
      replaceAll,
      resetAll,
      dismissLoadNotice,
      resumeSaving,
    }),
    [ready, data, loadResult, saveError, savingPaused, update, replaceAll, resetAll, dismissLoadNotice, resumeSaving],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
  return ctx;
}

/** A stable "now" that refreshes every minute, for due-date badges. */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}
