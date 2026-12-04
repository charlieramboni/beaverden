import Link from "next/link";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/site/Header";
import CheckoutButton from "@/components/pricing/CheckoutButton";

const PLANS = {
  semester: {
    name: "Semester package",
    price: "$100",
    term: "For a complete 18-week semester",
    features: [
      "Bria's 1-on-1 review of your intake",
      "Complete 18-week personalized curriculum for one child",
      "Relevant curated printables, assignments, and answer keys",
      "One mid-semester progress review and recommended adjustments",
      "Parent dashboard to track your schedule and plans",
    ],
  },
  annual: {
    name: "Annual package",
    price: "$300",
    term: "36 weeks for your whole family",
    features: [
      "Individual 36-week curricula for every child",
      "Bria's comprehensive intake review and personalized child profiles",
      "Four quarterly learning packs, updates, and included revisions",
      "Unlimited access to all 130+ K-12 printables and parent checklists",
      "Direct priority support from Bria by email or phone",
    ],
  },
} as const;

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; child?: string }>;
}) {
  const sp = await searchParams;
  const pkg = sp.package === "semester" || sp.package === "annual" ? sp.package : null;
  const selectedChildId = sp.child || null;
  const suffix = pkg ? `?package=${pkg}` : "";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) redirect(`/homeschool/family-setup${suffix}`);

  const { data: children } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("family_id", membership.family_id)
    .order("first_name", { ascending: true });

  if (!children || children.length === 0) redirect("/dashboard/children");

  if (pkg === "semester" && !selectedChildId) {
    return (
      <>
        <Header />
        <main className="bg-den-paper text-den-dark">
          <div className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
            <h1 className="font-display text-2xl text-den-forest sm:text-3xl">Choose the child for this semester.</h1>
            <p className="mt-5 text-base leading-7 text-den-muted">The $100 Semester Blueprint is a complete 18-week curriculum for one child. Choose which child this package will cover.</p>
            <div className="mt-8 space-y-3">
              {children.map((child) => (
                <Link key={child.id} href={`/homeschool/checkout?package=semester&child=${child.id}`} className="block rounded-2xl border border-den-border bg-white p-5 font-semibold text-den-forest hover:border-den-forest">
                  {child.first_name} {child.last_name || ""}
                </Link>
              ))}
            </div>
          </div>
        </main>
      </>
    );
  }

  if (pkg) {
    const requiredChildIds = pkg === "semester" ? [selectedChildId!] : children.map((child) => child.id);
    const { data: submitted } = await supabase
      .from("intake_responses")
      .select("child_id")
      .eq("user_id", user.id)
      .eq("status", "submitted")
      .in("child_id", requiredChildIds);

    const submittedIds = new Set((submitted || []).map((row) => row.child_id));
    const missingChildId = requiredChildIds.find((id) => !submittedIds.has(id));
    if (missingChildId) redirect(`/homeschool/start-here?child=${missingChildId}`);
  }

  const { data: paidPackages } = await supabase
    .from("purchases")
    .select("package, child_id")
    .eq("family_id", membership.family_id)
    .eq("status", "paid");

  const alreadyCovered = pkg === "annual"
    ? (paidPackages || []).some((item) => item.package === "annual")
    : (paidPackages || []).some((item) =>
        item.package === "annual" ||
        (item.package === "semester" && item.child_id === selectedChildId)
      );

  if (alreadyCovered) redirect("/dashboard");

  // No package chosen yet: let them pick one.
  if (!pkg) {
    return (
      <>
        <Header />
        <main className="bg-den-paper text-den-dark">
          <div className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
            <h1 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
              Choose your package.
            </h1>
            <p className="mt-6 text-lg leading-8 text-den-muted">
              Your intake is finished. Pick the package that fits your family and you will go
              straight to secure checkout.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {(["semester", "annual"] as const).map((key) => (
                <Link
                  key={key}
                  href={`/homeschool/checkout?package=${key}`}
                  className="rounded-2xl border border-den-border bg-white p-7 shadow-soft transition hover:border-den-forest"
                >
                  <p className="text-sm font-semibold text-den-gold">{PLANS[key].name}</p>
                  <p className="mt-3 font-display text-3xl text-den-forest">{PLANS[key].price}</p>
                  <p className="mt-2 text-sm text-den-muted">{PLANS[key].term}</p>
                </Link>
              ))}
            </div>
          </div>
        </main>
      </>
    );
  }

  const plan = PLANS[pkg];
  const other = pkg === "semester" ? "annual" : "semester";

  return (
    <>
      <Header />
      <main className="bg-den-paper text-den-dark">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <section>
            <h1 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
              You&apos;re one step away.
            </h1>
            <p className="mt-6 max-w-[54ch] text-lg leading-8 text-den-muted">
              Review your package, then pay securely with Stripe. Bria starts building your
              blueprint as soon as your payment goes through.
            </p>

            <div className="mt-10 rounded-2xl border border-den-border bg-white p-8 shadow-soft sm:p-10">
              <p className="text-sm font-semibold text-den-gold">{plan.name}</p>
              <p className="mt-4 font-display text-4xl text-den-forest">{plan.price}</p>
              <p className="mt-2 text-sm text-den-muted">{plan.term}</p>

              <ul className="mt-8 space-y-4 text-base text-den-dark">
                {plan.features.map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-den-gold" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 text-sm text-den-muted">
              Want the {PLANS[other].name.toLowerCase()} instead?{" "}
              <Link
                href={`/homeschool/checkout?package=${other}`}
                className="font-semibold text-den-forest underline underline-offset-4"
              >
                Switch to {PLANS[other].price}
              </Link>
            </p>
          </section>

          <aside className="lg:pt-24">
            <div className="rounded-2xl bg-den-forest p-8 text-white shadow-lift sm:p-10">
              <h2 className="font-display text-lg leading-snug">Secure checkout</h2>
              <p className="mt-4 text-base leading-7 text-white/75">
                You will be taken to Stripe to enter your payment details. The Beaver Den never
                sees or stores your card.
              </p>

              <div className="mt-8">
                <CheckoutButton
                  pkg={pkg}
                  childId={pkg === "semester" ? selectedChildId || undefined : undefined}
                  label={`Pay ${plan.price} with Stripe`}
                  variant="light"
                />
              </div>

              <p className="mt-6 text-sm leading-6 text-white/60">
                After payment you will land on your dashboard. Bria will review the submitted questionnaire and prepare the curriculum for the child or family covered by your package.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}