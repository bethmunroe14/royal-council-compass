/** Typical localStorage cap per website in major browsers (about 5 million characters). */
export const LOCAL_STORAGE_LIMIT_CHARS = 5_000_000;

export interface LocalUsage {
  chars: number;
  percent: number;
}

/** How much of the typical per-site localStorage allowance the saved text uses. */
export function localStorageUsage(saved: string | null): LocalUsage {
  const chars = saved?.length ?? 0;
  return { chars, percent: Math.min(100, Math.round((chars / LOCAL_STORAGE_LIMIT_CHARS) * 1000) / 10) };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(1)} GB`;
}
