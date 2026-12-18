import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.toLowerCase().trim() : "";

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    const supabase = await createClient();

    // Plain insert: anonymous visitors only need an INSERT policy.
    // A duplicate email (unique violation 23505) counts as success.
    const { error } = await supabase.from("subscribers").insert({ email });

    if (error && error.code !== "23505") {
      console.error("Newsletter subscription error:", error);
      return NextResponse.json(
        { error: "Failed to save subscription. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Successfully subscribed to The Weekly Den!",
    });
  } catch (err) {
    console.error("Newsletter route error:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
