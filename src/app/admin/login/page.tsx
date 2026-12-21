import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { site } from "@/lib/site";

/** Emails a one-time sign-in link (no password needed). */
async function sendLink(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin/login?error=email");
  const h = await headers();
  const origin = h.get("origin") ?? site.url;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    // Only existing accounts get a link; the admins table is still checked after sign-in.
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` },
  });
  // Too many requests is the only error worth showing; anything else (e.g. an unknown email)
  // gets the same "check your email" message, so the page never reveals who is an admin.
  if (error && /rate|too many|seconds|security purposes/i.test(error.message)) redirect("/admin/login?error=wait");
  redirect(`/admin/login?sent=${encodeURIComponent(email)}`);
}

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

const messages: Record<string, string> = {
  "1": "Wrong email or password.",
  email: "Please enter a valid email address.",
  wait: "Too many sign-in emails just now. Please wait a minute and try again.",
  link: "That sign-in link has expired or was already used. Send yourself a new one.",
};

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;
  const input = "border border-hairline bg-ivory-deep px-3 py-2";
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <h1 className="text-3xl">Admin sign in</h1>

        {sent ? (
          <div role="status" className="flex flex-col gap-2 border border-hairline px-4 py-3">
            <p className="font-semibold">Check your email</p>
            <p className="text-sm opacity-80">
              If {sent} is an admin account, a sign-in link is on its way. Open it on this device to sign in. It works
              once and expires after an hour.
            </p>
            <a href="/admin/login" className="text-sm underline">
              Use a different email
            </a>
          </div>
        ) : (
          <form action={sendLink} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm">
              Email
              <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={input} />
            </label>
            <button type="submit" className="bg-burgundy px-4 py-2 text-ivory">
              Email me a sign-in link
            </button>
          </form>
        )}

        {error && messages[error] && (
          <p role="alert" className="text-sm">
            {messages[error]}
          </p>
        )}

        <details className="border-t border-hairline pt-4 text-sm" open={error === "1"}>
          <summary className="cursor-pointer opacity-80">Sign in with a password instead</summary>
          <form action={signIn} className="mt-4 flex flex-col gap-4">
            <input name="email" type="email" required autoComplete="email" placeholder="Email" className={input} />
            <input name="password" type="password" required autoComplete="current-password" placeholder="Password" className={input} />
            <button type="submit" className="self-start border border-hairline px-4 py-2">
              Sign in
            </button>
          </form>
        </details>
      </div>
    </main>
  );
}

export const instant = false;
