import { createClient } from "@/lib/supabase/client";
import { AppError } from "@/lib/errors";
import { t } from "@/lib/i18n";

export const PHOTO_BUCKET = "photos";
export const photoShortSide = 720;
export const photoQuality = 0.7;
export const thumbShortSide = 256;
export const thumbQuality = 0.6;
export const avatarShortSide = 384;

const signTtlSeconds = 60 * 60;
const refreshBeforeMs = 10 * 60 * 1000;
const urlCache = new Map<string, { url: string; expiresAt: number }>();
const pendingUrls = new Map<string, Promise<string>>();

export interface CompressedPhoto {
  full: Blob;
  thumb: Blob;
}

export function cachedSignedUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const cached = urlCache.get(path);
  return cached && cached.expiresAt - refreshBeforeMs > Date.now() ? cached.url : null;
}

export async function getSignedUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  const cached = cachedSignedUrl(path);
  if (cached) return cached;
  const pending = pendingUrls.get(path);
  if (pending) return pending;
  const request = (async () => {
    const { data, error } = await createClient().storage.from(PHOTO_BUCKET).createSignedUrl(path, signTtlSeconds);
    if (error) throw error;
    if (!data) throw new Error("Missing signed URL response");
    urlCache.set(path, { url: data.signedUrl, expiresAt: Date.now() + signTtlSeconds * 1000 });
    return data.signedUrl;
  })();
  pendingUrls.set(path, request);
  try {
    return await request;
  } finally {
    pendingUrls.delete(path);
  }
}

export async function getSignedUrls(paths: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const missing = [...new Set(paths.filter(Boolean))].filter((path) => {
    const cached = cachedSignedUrl(path);
    if (cached) result[path] = cached;
    return !cached;
  });
  if (!missing.length) return result;
  const { data, error } = await createClient().storage.from(PHOTO_BUCKET).createSignedUrls(missing, signTtlSeconds);
  if (error) throw error;
  for (const signed of data ?? []) {
    if (!signed.signedUrl || !signed.path) continue;
    urlCache.set(signed.path, { url: signed.signedUrl, expiresAt: Date.now() + signTtlSeconds * 1000 });
    result[signed.path] = signed.signedUrl;
  }
  return result;
}

async function decodeImage(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    } catch {
      // Some browsers do not support all image formats through createImageBitmap.
    }
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Image decode failed"));
      element.src = objectUrl;
    });
    return {
      source: image,
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
      release: () => URL.revokeObjectURL(objectUrl),
    };
  } catch {
    URL.revokeObjectURL(objectUrl);
    throw new AppError(t("webErrImageUnreadable"));
  }
}

export async function compressImage(file: Blob, shortSide = photoShortSide, quality = photoQuality): Promise<Blob> {
  let decoded: Awaited<ReturnType<typeof decodeImage>>;
  try {
    decoded = await decodeImage(file);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(t("webErrImageUnreadable"));
  }
  try {
    const { source, width, height } = decoded;
    if (!width || !height) throw new AppError(t("webErrImageUnreadable"));
    const scale = Math.min(1, shortSide / Math.min(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new AppError(t("webErrImageUnreadable"));
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const output = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob?.size) resolve(blob);
        else reject(new AppError(t("webErrImageUnreadable")));
      }, "image/jpeg", quality);
    });
    return output;
  } finally {
    decoded.release();
  }
}

export async function compressPhoto(file: Blob): Promise<CompressedPhoto> {
  const full = await compressImage(file);
  const thumb = await compressImage(full, thumbShortSide, thumbQuality);
  return { full, thumb };
}

/** Orphan files are harmless: a failure never blocks the user. */
export async function removeFiles(paths: string[]): Promise<void> {
  if (!paths.length) return;
  await createClient().storage.from(PHOTO_BUCKET).remove(paths).catch(() => undefined);
  for (const path of paths) urlCache.delete(path);
}
