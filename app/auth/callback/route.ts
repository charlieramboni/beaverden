import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNext(rawNext: string, origin: string, fallback = "/dashboard") {
  if (!rawNext.startsWith("/") || rawNext.startsWith("//") || rawNext.includes("\\")) {
    return fallback;
  }

  try {
    const url = new URL(rawNext, origin);
    if (url.origin !== new URL(origin).origin) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

// Handles the link in signup confirmation emails.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Only allow redirects to paths on this site.
  const next = safeNext(searchParams.get("next") ?? "/dashboard", origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback`);
}
