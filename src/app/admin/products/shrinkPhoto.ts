/**
 * Shrinks a photo in the browser before upload: longest side at most 1600px, WebP
 * (SPEC.md 10: "resize to max 1600px wide WebP on upload"). Phone photos are often
 * 4000px and 3-8 MB; this brings them to roughly 150-400 KB, so uploads are quick on 4G.
 */
export async function shrinkPhoto(file: File, max = 1600): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`"${file.name}" could not be opened. Please choose a JPG or PNG (iPhone HEIC photos may need converting).`);
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot prepare photos. Please try Chrome or Safari.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob = (await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.82))) ?? null;
  // Browsers that can't write WebP fall back to PNG; use JPEG then, which stays small.
  const out =
    blob && blob.type === "image/webp"
      ? blob
      : await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
  if (!out) throw new Error(`"${file.name}" could not be prepared for upload.`);

  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([out], `${base}.${out.type === "image/webp" ? "webp" : "jpg"}`, { type: out.type });
}
