import { MAX_IMAGE_DATA_URL_LENGTH } from "./urls";

export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const MAX_IMAGE_FILE_BYTES = 8 * 1024 * 1024;

/**
 * Shrinks a picture to a small square-ish JPEG data URL so it fits in this
 * browser's storage. Browser only — call from an event handler.
 */
export async function imageFileToDataUrl(file: File, maxSide = 256): Promise<string> {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) throw new Error("Choose a PNG, JPG, WebP or GIF picture.");
  if (file.size > MAX_IMAGE_FILE_BYTES) throw new Error("That picture is larger than 8 MB. Choose a smaller one.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That picture couldn’t be opened."));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser can’t resize pictures.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    for (const q of [0.85, 0.7, 0.5]) {
      const out = canvas.toDataURL("image/jpeg", q);
      if (out.length <= MAX_IMAGE_DATA_URL_LENGTH) return out;
    }
    throw new Error("That picture is too detailed to save. Try a simpler one.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
