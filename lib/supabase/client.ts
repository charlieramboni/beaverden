import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://bhssxrdemkdcxavmhgkn.supabase.co";

const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJoc3N4cmRlbWtkY3hhdm1oZ2tuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgyOTkzNzQsImV4cCI6MjE0Mzg3NTM3NH0.3GyjfUlKZNXxUHo9JzTgPznJ7kOpjnZwY5gTxXUz7LE";

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}