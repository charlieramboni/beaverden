import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (typeof window === "undefined" || !url || !key) {
    return new Proxy({} as any, {
      get: () => () => Promise.resolve({ data: null, error: null }),
    });
  }

  return createBrowserClient(url, key);
}