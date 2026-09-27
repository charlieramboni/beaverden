import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  // If running on the Vercel build server (Node.js), return a safe mock object
  // so Supabase SDK never attempts validation or network calls during build pre-rendering.
  if (typeof window === "undefined") {
    return new Proxy({} as any, {
      get() {
        return () => Promise.resolve({ data: null, error: null });
      },
    });
  }

  // Running in the actual browser: use real environment variables
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
