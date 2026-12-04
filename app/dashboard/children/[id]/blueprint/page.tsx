
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  LockKeyhole,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import BlueprintView from "@/components/blueprint/BlueprintView";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ChildBlueprintViewPage({ params }: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { id } = await params;

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) redirect("/homeschool/family-setup");

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("id", id)
    .eq("family_id", membership.family_id)
    .maybeSingle();

  if (!child) notFound();

  // Only a purchase confirmed by the Stripe webhook grants access.
  const { data: paidPurchases, error: purchaseError } = await supabase
    .from("purchases")
    .select("id, package, child_id")
    .eq("family_id", membership.family_id)
    .eq("status", "paid")
    .order("created_at", { ascending: false });

  const paidPurchase = (paidPurchases || []).find((item) => item.package === "annual")
    || (paidPurchases || []).find((item) => item.package === "semester" && item.child_id === child.id);

  // Fail closed: a semester package must belong to this child; an annual
  // package covers every child in the family.
  const hasPaidPlan = !purchaseError && !!paidPurchase;

  const { data: blueprint } = hasPaidPlan
    ? await supabase
        .from("blueprints")
        .select("id, status, blueprint_data, created_at, updated_at")
        .eq("child_id", child.id)
        .maybeSingle()
    : { data: null };

  const isActive = blueprint?.status === "active";
  const updatedAt = blueprint?.updated_at || blueprint?.created_at;

  const packageName =
    paidPurchase?.package === "annual" ? "Annual Family Plan" : "Semester Plan";

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark font-sans">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href={`/dashboard/children/${child.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-den-gold hover:underline"
        >
          <ArrowLeft size={16} /> Back to {child.first_name}&apos;s Profile
        </Link>

        <section className="rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-den-sand text-den-forest">
              <Sparkles size={26} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-den-gold">
                Custom Educational Blueprint
              </p>
              <h1 className="font-display text-2xl font-bold text-den-dark sm:text-3xl">
                {child.first_name}&apos;s Homeschool Package
              </h1>
            </div>
          </div>
        </section>

        {!hasPaidPlan ? (
          <div className="space-y-5 rounded-3xl border border-den-border bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-den-paper text-den-gold">
              <LockKeyhole size={28} />
            </div>

            <h2 className="text-xl font-bold text-den-dark">
              Your Custom Blueprint Starts Here
            </h2>

            <p className="mx-auto max-w-lg text-sm leading-6 text-den-muted">
              Your family dashboard, questionnaire, and child profiles are
              available for free. Choose a homeschool plan to begin Bria&apos;s
              personalized blueprint work for your family.
            </p>

            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Link
                href="/homeschool/checkout?package=semester"
                className="rounded-xl bg-den-forest px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
              >
                Semester Plan — $100
              </Link>

              <Link
                href="/homeschool/checkout?package=annual"
                className="rounded-xl border border-den-forest px-6 py-3 text-sm font-bold text-den-forest transition hover:bg-den-paper"
              >
                Annual Plan — $300
              </Link>
            </div>

            <p className="text-xs text-den-muted">
              Your personalized work begins after payment is confirmed.
            </p>
          </div>
        ) : isActive ? (
          <div className="space-y-6 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
            <div className="flex items-center justify-between border-b border-den-border pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3.5 py-1 text-xs font-bold text-green-800">
                <CheckCircle2 size={14} /> Active Custom Package
              </span>
              {updatedAt && (
                <span className="text-xs text-den-muted">
                  Updated {new Date(updatedAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <BlueprintView data={blueprint?.blueprint_data} />
          </div>
        ) : (
          <div className="space-y-4 rounded-3xl border border-dashed border-den-border bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-den-paper text-den-gold">
              <Clock size={28} />
            </div>

            <h2 className="text-xl font-bold text-den-dark">
              Custom Blueprint in Progress
            </h2>

            <p className="mx-auto max-w-md text-sm leading-6 text-den-muted">
              Your {packageName} is confirmed. Bria is reviewing{" "}
              {child.first_name}&apos;s assessment and crafting their custom
              educational blueprint. Check back soon!
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
