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

    // 4. The 20-question intake must be finished for at least one child.
    const { data: intake } = await supabase
      .from("intake_responses")
      .select("status")
      .eq("user_id", user.id)
      .eq("status", "submitted")
      .limit(1)
      .maybeSingle();

    if (!intake) {
      return NextResponse.json(
        {
          error: "Please finish the family intake questions first.",
          code: "intake_required",
        },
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
    const { data: alreadyPaid } = await admin
      .from("purchases")
      .select("id")
      .eq("family_id", membership.family_id)
      .eq("status", "paid")
      .limit(1)
      .maybeSingle();

    if (alreadyPaid) {
      return NextResponse.json(
        {
          error: "Your family already has an active package.",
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
      },
      payment_intent_data: {
        metadata: {
          user_id: user.id,
          family_id: membership.family_id,
          package: packageName,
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