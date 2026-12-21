import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Call at the top of every admin page and every admin Server Action.
 * Server Actions can be hit with a direct POST, so the check cannot live in the UI only.
 * Writes go through the signed-in user's client, so row-level security is the second lock.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?error=1");

  return { supabase, user };
}
