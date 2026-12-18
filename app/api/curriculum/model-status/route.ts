import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkProviderReady } from "@/lib/curriculum/generator";

export const runtime = "nodejs";

// Tells the admin page which model is in use and whether it is ready, so Bria
// finds out BEFORE clicking Generate that, for example, the API key is missing.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["admin", "staff"].includes(profile.role)) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }

  return NextResponse.json(await checkProviderReady(), { headers: { "Cache-Control": "no-store" } });
}
