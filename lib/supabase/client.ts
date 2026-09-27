import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://bhssxrdemkdcxavmhgkn.supabase.co";

  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "sb_publishable_cIDpjJR1znMTBBTVnt2cOQ_Yh5TpK6p";

  return createBrowserClient(supabaseUrl, supabaseKey);
}