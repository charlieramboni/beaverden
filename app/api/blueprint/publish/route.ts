import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkBlueprintComplete } from "@/lib/curriculum/validate";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // 1. Authenticate the user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Verify staff/admin permissions.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    if (!profile || !["admin", "staff"].includes(profile.role)) {
      return NextResponse.json({ error: "Forbidden: Staff access required" }, { status: 403 });
    }

    // 3. Read the request.
    const body = await req.json();
    const childId = body.childId;
    const blueprint = body.blueprint;

    if (!childId || typeof childId !== "string") {
      return NextResponse.json({ error: "A valid childId is required." }, { status: 400 });
    }

    // 4. Verify that the child exists and retrieve its family.
    const { data: child, error: childError } = await supabase
      .from("children")
      .select("id, family_id")
      .eq("id", childId)
      .maybeSingle();

    if (childError) throw childError;

    if (!child) {
      return NextResponse.json({ error: "Child not found." }, { status: 404 });
    }

    // 5. Require a Stripe-confirmed paid purchase.
    const { data: paidPurchases, error: purchaseError } = await supabase
      .from("purchases")
      .select("package, child_id")
      .eq("family_id", child.family_id)
      .eq("status", "paid")
      .order("created_at", { ascending: false });

    if (purchaseError) throw purchaseError;

    const purchases = (paidPurchases || []) as Array<{ package: string; child_id?: string | null }>;
    const paidPurchase =
      purchases.find((item) => item.package === "annual") ||
      purchases.find((item) => item.package === "semester" && item.child_id === child.id);

    if (!paidPurchase) {
      return NextResponse.json(
        {
          error:
            "This family has not purchased a homeschool plan yet. Blueprint publishing is available only after payment is confirmed.",
        },
        { status: 402 }
      );
    }

    // 6. Only a complete program may be published: every week (36 annual, 18 semester),
    //    five full days in each, and the summer track for annual families.
    if (blueprint && typeof blueprint === "object" && blueprint.package && blueprint.package !== paidPurchase.package) {
      return NextResponse.json(
        { error: `This blueprint was built for the ${blueprint.package} package but the family purchased the ${paidPurchase.package} package. Regenerate it before publishing.` },
        { status: 409 }
      );
    }

    const incomplete = checkBlueprintComplete(blueprint);
    if (incomplete) {
      return NextResponse.json({ error: incomplete }, { status: 400 });
    }

    // 7. Publish. Bria's final edited version goes into both blueprint columns.
    const { data, error } = await supabase
      .from("blueprints")
      .update({
        status: "active",
        updated_at: new Date().toISOString(),
        blueprint,
        blueprint_data: blueprint,
      })
      .eq("child_id", childId)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json({ error: "No blueprint found for this child. Generate one first." }, { status: 404 });
    }

    return NextResponse.json({ success: true, status: "active" });
  } catch (err: unknown) {
    console.error("Error publishing blueprint:", err);

    const message = err instanceof Error ? err.message : "Failed to publish.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
