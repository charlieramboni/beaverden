
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Webhook signature configuration is missing." },
      { status: 400 }
    );
  }

  if (
    !process.env.STRIPE_SECRET_KEY ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    console.error("Webhook environment configuration is incomplete.");
    return NextResponse.json(
      { error: "Webhook server configuration is incomplete." },
      { status: 500 }
    );
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  let event: Stripe.Event;

  try {
    const rawBody = await request.text();

    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  const admin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      // Only unlock after Stripe confirms that payment is complete.
      if (session.payment_status !== "paid") {
        return NextResponse.json({ received: true });
      }

      const { error } = await admin
        .from("purchases")
        .update({
          status: "paid",
          stripe_payment_intent_id:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id ?? null,
          stripe_customer_id:
            typeof session.customer === "string"
              ? session.customer
              : session.customer?.id ?? null,
          amount_total: session.amount_total,
          currency: session.currency,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_checkout_session_id", session.id);

      if (error) {
        console.error("Failed to update paid purchase:", error);
        return NextResponse.json(
          { error: "Failed to update purchase." },
          { status: 500 }
        );
      }
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;

      const { error } = await admin
        .from("purchases")
        .update({
          status: "expired",
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_checkout_session_id", session.id)
        .eq("status", "pending");

      if (error) {
        console.error("Failed to expire purchase:", error);
        return NextResponse.json(
          { error: "Failed to update expired purchase." },
          { status: 500 }
        );
      }
    }

    if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object as Stripe.Checkout.Session;

      const { error } = await admin
        .from("purchases")
        .update({
          status: "failed",
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_checkout_session_id", session.id)
        .eq("status", "pending");

      if (error) {
        console.error("Failed to update failed purchase:", error);
        return NextResponse.json(
          { error: "Failed to update failed purchase." },
          { status: 500 }
        );
      }
    }
  } catch (error) {
    console.error("Stripe webhook processing error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
