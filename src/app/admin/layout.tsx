import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import { NoTrack } from "./NoTrack";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <NoTrack />
      {user && (
        <header className="flex items-center justify-between border-b border-hairline px-6 py-3">
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/admin" className="font-display text-lg">
              TAJ admin
            </Link>
            <Link href="/admin">Bags</Link>
            <Link href="/admin/products/new">Add bag</Link>
            <Link href="/admin/visitors">Visitors</Link>
          </nav>
          <form action={signOut} className="flex items-center gap-4 text-sm">
            <span className="opacity-70">{user.email}</span>
            <button type="submit" className="underline">
              Sign out
            </button>
          </form>
        </header>
      )}
      {children}
    </>
  );
}

export const instant = false;
