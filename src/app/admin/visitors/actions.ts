"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";

/** Marks an abandoned checkout as messaged on WhatsApp, or clears the mark. */
export async function setMessaged(visitId: string, messaged: boolean) {
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(visitId)) return;
  await supabase
    .from("visits")
    .update({ followed_up_at: messaged ? new Date().toISOString() : null })
    .eq("id", visitId);
  revalidatePath("/admin/visitors", "layout");
}
