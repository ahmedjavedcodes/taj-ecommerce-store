"use server";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

/** Public Supabase Storage bucket for product photos (SPEC.md section 4). */
const BUCKET = "products";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/webp", "image/jpeg", "image/png"];

export type UploadResult = { url: string } | { error: string };

/**
 * Saves one product photo. The admin page has already shrunk it in the browser to at most
 * 1600px on the long side (WebP), so uploads are quick on mobile data.
 * Admin only: the check runs here too, because a Server Action can be called directly.
 */
export async function uploadPhoto(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "No photo was received. Please try again." };
  if (!TYPES.includes(file.type)) return { error: "Please choose a JPG, PNG or WebP photo." };
  if (file.size > MAX_BYTES) return { error: "That photo is over 5 MB even after shrinking. Please choose a smaller one." };

  // Photos are grouped in a folder per bag; new bags without a slug yet go to "new".
  const folder = String(formData.get("slug") ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 80) || "new";
  const ext = file.type === "image/webp" ? "webp" : file.type === "image/png" ? "png" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const storage = createAdminClient().storage;

  // First upload ever: create the public bucket (no SQL needed).
  const { error: missing } = await storage.getBucket(BUCKET);
  if (missing) {
    const { error } = await storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_BYTES, allowedMimeTypes: TYPES });
    if (error && !/already exists/i.test(error.message)) return { error: `Could not set up photo storage: ${error.message}` };
  }

  const { error } = await storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000", // file names are unique, so browsers can keep them for a year
    upsert: false,
  });
  if (error) return { error: `Upload failed: ${error.message}` };

  return { url: storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}
