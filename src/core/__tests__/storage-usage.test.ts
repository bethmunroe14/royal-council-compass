import { describe, expect, it } from "vitest";
import { LOCAL_STORAGE_LIMIT_CHARS, formatBytes, localStorageUsage } from "../storage-usage";

describe("storage usage", () => {
  it("reports 0% when nothing is saved", () => {
    expect(localStorageUsage(null)).toEqual({ chars: 0, percent: 0 });
  });
  it("reports half of the typical 5 million character allowance as 50%", () => {
    expect(localStorageUsage("x".repeat(LOCAL_STORAGE_LIMIT_CHARS / 2)).percent).toBe(50);
  });
  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});
