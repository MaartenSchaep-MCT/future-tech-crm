import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL en NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY moeten in .env.local staan",
  );
}

/** Demo client: publishable key, no auth, no RLS. Use server-side only. */
export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
