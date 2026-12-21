import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Anonymous client with no cookies, for public catalogue reads inside "use cache".
 * Row-level security limits it to active products, images and categories.
 */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
