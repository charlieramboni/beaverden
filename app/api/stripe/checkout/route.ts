import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    // 1. Must be signed in.
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to continue.", code: "auth_required" },
        { status: 401 }
      );
    }

    // 2. Only the two approved packages.
    const body = await request.json();
    const packageName = body.package;
    const childId = typeof body.childId === "string" ? body.childId : null;

    if (packageName !== "semester" && packageName !== "annual") {
      return NextResponse.json(
        { error: "Invalid package selection." },
        { status: 400 }
      );
    }

    const priceId =
      packageName === "semester"
        ? process.env.STRIPE_SEMESTER_PRICE_ID
        : process.env.STRIPE_ANNUAL_PRICE_ID;

    if (
      !process.env.STRIPE_SECRET_KEY ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY ||
      !priceId ||
      !process.env.NEXT_PUBLIC_SITE_URL
    ) {
      console.error(
        "Stripe checkout environment configuration is incomplete."
      );
      return NextResponse.json(
        { error: "Checkout is not configured yet." },
        { status: 500 }
      );
    }

    // 3. Family membership.
    const { data: membership, error: membershipError } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("profile_id", user.id)
      .limit(1)
      .maybeSingle();

    if (membershipError) {
      console.error("Family lookup failed:", membershipError);
      return NextResponse.json(
        { error: "Unable to verify your family account." },
        { status: 500 }
      );
    }

    if (!membership?.family_id) {
      return NextResponse.json(
        {
          error: "Please set up your family before checkout.",
          code: "family_required",
        },
        { status: 400 }
      );
    }

    // Semester packages belong to one child; annual packages cover the family.
    if (packageName === "semester" && !childId) {
      return NextResponse.json(
        { error: "Choose which child this semester package is for.", code: "child_required" },
        { status: 400 }
      );
    }

    if (childId) {
      const { data: selectedChild, error: childError } = await supabase
        .from("children")
        .select("id")
        .eq("id", childId)
        .eq("family_id", membership.family_id)
        .maybeSingle();
      if (childError) throw childError;
      if (!selectedChild) {
        return NextResponse.json({ error: "The selected child does not belong to this family." }, { status: 403 });
      }
    }

    // 4. Every child covered by the purchase must have a submitted questionnaire.
    const coveredChildIds = packageName === "semester"
      ? [childId!]
      : (await supabase.from("children").select("id").eq("family_id", membership.family_id)).data?.map((child) => child.id) || [];

    if (coveredChildIds.length === 0) {
      return NextResponse.json({ error: "Add at least one child before checkout.", code: "child_required" }, { status: 400 });
    }

    const { data: submittedIntakes, error: intakeError } = await supabase
      .from("intake_responses")
      .select("child_id")
      .eq("user_id", user.id)
      .eq("status", "submitted")
      .in("child_id", coveredChildIds);

    if (intakeError) throw intakeError;
    const completedChildIds = new Set((submittedIntakes || []).map((row) => row.child_id));
    const missingChildId = coveredChildIds.find((id) => !completedChildIds.has(id));
    if (missingChildId) {
      return NextResponse.json(
        { error: "Complete the 20-question questionnaire for each child covered by this package.", code: "intake_required", childId: missingChildId },
        { status: 400 }
      );
    }

    // 5. Privileged client + Stripe client (server only).
    const admin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Do not sell the same family a second package by accident.
    const { data: paidPackages, error: paidPackagesError } = await admin
      .from("purchases")
      .select("id, package, child_id")
      .eq("family_id", membership.family_id)
      .eq("status", "paid");

    if (paidPackagesError) throw paidPackagesError;

    const alreadyCovered = packageName === "annual"
      ? (paidPackages || []).some((item) => item.package === "annual")
      : (paidPackages || []).some((item) =>
          item.package === "annual" ||
          (item.package === "semester" && item.child_id === childId)
        );

    if (alreadyCovered) {
      return NextResponse.json(
        {
          error: "This child or family is already covered by an active package.",
          code: "already_paid",
        },
        { status: 400 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

    // 6. Stripe Checkout session.
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: user.email,
      client_reference_id: user.id,
      metadata: {
        user_id: user.id,
        family_id: membership.family_id,
        package: packageName,
        child_id: packageName === "semester" ? childId! : "",
      },
      payment_intent_data: {
        metadata: {
          user_id: user.id,
          family_id: membership.family_id,
          package: packageName,
          child_id: packageName === "semester" ? childId! : "",
        },
      },
      success_url: `${siteUrl}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/pricing?checkout=cancelled`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Unable to create the checkout page." },
        { status: 500 }
      );
    }

    // 7. Record the pending purchase (the webhook marks it paid).
    const { error: purchaseError } = await admin.from("purchases").insert({
      user_id: user.id,
      family_id: membership.family_id,
      package: packageName,
      child_id: packageName === "semester" ? childId : null,
      stripe_checkout_session_id: session.id,
      status: "pending",
    });

    if (purchaseError) {
      console.error("Purchase record creation failed:", purchaseError);
      await stripe.checkout.sessions.expire(session.id);
      return NextResponse.json(
        { error: "Unable to prepare your purchase. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Something went wrong starting checkout." },
      { status: 500 }
    );
  }
}