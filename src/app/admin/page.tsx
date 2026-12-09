import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHome() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  // Signed in is not enough: the user must be listed in the admins table.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?error=1");

  return (
    <main className="flex flex-1 items-center justify-center">
      <h1 className="text-3xl">Admin: signed in as {user.email}</h1>
    </main>
  );
}

export const instant = false;
