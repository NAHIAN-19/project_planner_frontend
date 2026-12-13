/**
 * Shrinks a picture in the browser before it's uploaded: turned upright from its EXIF
 * orientation, centre-cropped square and re-encoded as WebP (JPEG where the browser
 * can't write WebP). A 4 MB phone photo usually leaves as 50 to 150 KB, and its EXIF,
 * GPS included, never leaves the device. The server checks and re-encodes it again.
 */
export interface CompressedImage {
  blob: Blob;
  /** File name with the extension that matches the encoded type. */
  name: string;
  before: number;
  after: number;
}

export const MAX_INPUT_BYTES = 25 * 1024 * 1024;
const OUTPUT_SIDE = 768;
const QUALITY = 0.86;

export class ImageError extends Error {}

async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ImageError("This browser can't open that picture. Try a JPEG, PNG or WebP.");
  }
}

function toBlob(canvas: HTMLCanvasElement | OffscreenCanvas, type: string): Promise<Blob | null> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type, quality: QUALITY }).catch(() => null);
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

export async function compressSquare(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) throw new ImageError("Choose a picture file.");
  if (file.size > MAX_INPUT_BYTES) throw new ImageError("That picture is over 25 MB. Try a smaller one.");

  const bitmap = await decode(file);
  const side = Math.min(bitmap.width, bitmap.height);
  if (side < 64) {
    bitmap.close();
    throw new ImageError("That picture is too small. Use one at least 64 pixels on each side.");
  }
  const out = Math.min(OUTPUT_SIDE, side);
  const canvas: HTMLCanvasElement | OffscreenCanvas =
    typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(out, out) : Object.assign(document.createElement("canvas"), { width: out, height: out });
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) throw new ImageError("This browser can't resize pictures. Try another browser.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, out, out);
  bitmap.close();

  let blob = await toBlob(canvas, "image/webp");
  // Some browsers quietly fall back to PNG when they can't write WebP; JPEG is smaller then.
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg");
  if (!blob) throw new ImageError("That picture couldn't be prepared. Try another.");

  // Never send something bigger than what was picked.
  if (blob.size >= file.size && /^image\/(jpeg|png|webp)$/.test(file.type)) {
    return { blob: file, name: file.name, before: file.size, after: file.size };
  }
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return { blob, name: `avatar.${ext}`, before: file.size, after: blob.size };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Pictures come back as absolute URLs on the API's host. Served through this app's
 * /media route instead, they're same-origin and get long-lived cache headers.
 */
export function mediaUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url, "http://local");
    return parsed.pathname.startsWith("/media/") ? parsed.pathname : url;
  } catch {
    return url;
  }
}
