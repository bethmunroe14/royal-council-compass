/** Returns a normalised http(s) URL, or null for anything else (blocks javascript:, data:, etc.). */
export function safeExternalUrl(input: string): string | null {
  const v = input.trim();
  if (!v) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export const IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
/** Max stored size for a member picture (characters of base64 text, ~220 KB). */
export const MAX_IMAGE_DATA_URL_LENGTH = 300_000;
