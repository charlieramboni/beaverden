import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // On the build server (or if env vars are missing), return a safe mock proxy so build pre-rendering passes
  if (typeof window === "undefined" || !url || !key) {
    return new Proxy({} as any, {
      get: () => () => Promise.resolve({ data: null, error: null }),
    });
  }

  return createBrowserClient(url, key);
}