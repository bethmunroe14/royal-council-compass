import { describe, expect, it } from "vitest";
import {
  RECOVERY_BACKUP_KEY,
  STORAGE_KEY,
  loadAppData,
  parseStoredJson,
  saveAppData,
  serializeData,
  type StorageLike,
} from "../storage";
import { SCHEMA_VERSION, createDefaultData } from "../schema";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { map: Map<string, string> } {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

const task = {
  id: "t1",
  title: "Call the bank",
  notes: "",
  dueDate: "2026-11-20",
  priority: "high",
  category: "Money",
  completed: false,
  createdAt: "2026-11-01T00:00:00.000Z",
  completedAt: null,
};

describe("storage", () => {
  it("returns defaults with status empty when nothing is saved", () => {
    const r = loadAppData(memoryStorage());
    expect(r.status).toBe("empty");
    expect(r.data.settings.currency).toBe("CAD");
  });

  it("round-trips saved data", () => {
    const s = memoryStorage();
    const data = createDefaultData();
    data.tasks.push(task as never);
    expect(saveAppData(s, data)).toEqual({ ok: true });
    const r = loadAppData(s);
    expect(r.status).toBe("ok");
    expect(r.data.tasks[0]?.title).toBe("Call the bank");
  });

  it("keeps a recovery copy of unreadable JSON instead of discarding it", () => {
    const s = memoryStorage({ [STORAGE_KEY]: "{not json" });
    const r = loadAppData(s);
    expect(r.status).toBe("unreadable");
    if (r.status === "unreadable") expect(r.backupSaved).toBe(true);
    expect(s.map.get(RECOVERY_BACKUP_KEY)).toBe("{not json");
    expect(s.map.get(STORAGE_KEY)).toBe("{not json");
  });

  it("recovers valid items, reports dropped ones and backs up the original", () => {
    const raw = JSON.stringify({
      app: "im-ready",
      version: SCHEMA_VERSION,
      data: { tasks: [task, { id: "bad" }], bills: "oops" },
    });
    const s = memoryStorage({ [STORAGE_KEY]: raw });
    const r = loadAppData(s);
    expect(r.status).toBe("recovered");
    expect(r.data.tasks).toHaveLength(1);
    if (r.status === "recovered") {
      expect(r.issues.join(" ")).toMatch(/Tasks: 1 item/);
      expect(r.issues.join(" ")).toMatch(/Bills/);
    }
    expect(s.map.get(RECOVERY_BACKUP_KEY)).toBe(raw);
  });

  it("refuses data from a newer schema version", () => {
    const r = parseStoredJson(JSON.stringify({ version: SCHEMA_VERSION + 1, data: {} }));
    expect(r.ok).toBe(false);
  });

  it("migrates unversioned (v0) data", () => {
    const r = parseStoredJson(JSON.stringify({ tasks: [task] }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.version).toBe(0);
  });

  it("falls back to a valid category when a stored one is unknown", () => {
    const r = parseStoredJson(serializeData({ ...createDefaultData(), tasks: [{ ...task, category: "Zzz" } as never] }));
    expect(r.ok && r.data.tasks[0]?.category).toBe("Other");
  });

  it("reports unavailable storage", () => {
    expect(loadAppData(null).status).toBe("unavailable");
  });

  it("returns a readable error when storage is full", () => {
    const s = memoryStorage();
    s.setItem = () => {
      const e = new Error("full");
      e.name = "QuotaExceededError";
      throw e;
    };
    const r = saveAppData(s, createDefaultData());
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/full/);
  });
});
