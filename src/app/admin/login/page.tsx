import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function signIn(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  if (error) redirect("/admin/login?error=1");
  redirect("/admin");
}

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <form action={signIn} className="flex w-full max-w-sm flex-col gap-4">
        <h1 className="text-3xl">Admin sign in</h1>
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="border border-hairline bg-ivory-deep px-3 py-2"
        />
        <input
          name="password"
          type="password"
          required
          placeholder="Password"
          className="border border-hairline bg-ivory-deep px-3 py-2"
        />
        {error && <p className="text-sm">Wrong email or password.</p>}
        <button type="submit" className="bg-burgundy px-4 py-2 text-ivory">
          Sign in
        </button>
      </form>
    </main>
  );
}

export const instant = false;
