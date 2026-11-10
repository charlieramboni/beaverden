
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // 1. Authenticate the user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Verify staff/admin permissions.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    if (!profile || !["admin", "staff"].includes(profile.role)) {
      return NextResponse.json(
        { error: "Forbidden: Staff access required" },
        { status: 403 }
      );
    }

    // 3. Read the request.
    const body = await req.json();
    const childId = body.childId;
    const blueprint = body.blueprint;

    if (!childId || typeof childId !== "string") {
      return NextResponse.json(
        { error: "A valid childId is required." },
        { status: 400 }
      );
    }

    // 4. Verify that the child exists and retrieve its family.
    const { data: child, error: childError } = await supabase
      .from("children")
      .select("id, family_id")
      .eq("id", childId)
      .maybeSingle();

    if (childError) throw childError;

    if (!child) {
      return NextResponse.json(
        { error: "Child not found." },
        { status: 404 }
      );
    }

    // 5. Require a Stripe-confirmed paid purchase.
    const { data: paidPurchase, error: purchaseError } = await supabase
      .from("purchases")
      .select("id, package, status")
      .eq("family_id", child.family_id)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (purchaseError) throw purchaseError;

    if (!paidPurchase) {
      return NextResponse.json(
        {
          error:
            "This family has not purchased a homeschool plan yet. Blueprint publishing is available only after payment is confirmed.",
        },
        { status: 402 }
      );
    }

    // 6. Prepare the final blueprint update.
    const update: Record<string, unknown> = {
      status: "active",
      updated_at: new Date().toISOString(),
    };

    // Save Bria's final version to both blueprint columns.
    if (
      blueprint &&
      typeof blueprint === "object" &&
      !Array.isArray(blueprint)
    ) {
      update.blueprint = blueprint;
      update.blueprint_data = blueprint;
    }

    // 7. Publish the blueprint.
    const { data, error } = await supabase
      .from("blueprints")
      .update(update)
      .eq("child_id", childId)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        {
          error:
            "No blueprint found for this child. Generate one first.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      status: "active",
    });
  } catch (err: unknown) {
    console.error("Error publishing blueprint:", err);

    const message =
      err instanceof Error
        ? err.message
        : "Failed to publish.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
