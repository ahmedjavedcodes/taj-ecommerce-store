import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Where the admin sign-in email link lands (SPEC.md 10: email magic link).
 * Swaps the one-time code in the link for a signed-in session, then opens the admin.
 * The admin pages still check the admins table, so a link alone never grants access.
 * Lives outside /admin so the sign-in guard in proxy.ts doesn't bounce it.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      : { error: new Error("missing code") };

  const to = new URL(error ? "/admin/login?error=link" : "/admin", url.origin);
  return NextResponse.redirect(to);
}
