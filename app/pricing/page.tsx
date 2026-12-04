import Link from "next/link";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/site/Header";
import CheckoutButton from "@/components/pricing/CheckoutButton";

const STEPS = [
  { title: "Create your account and family", text: "Set up your parent account, create your homeschool family, and add the children who will be part of your plan." },
  { title: "Complete each child's questionnaire", text: "Answer the 20 questions for every child so Bria can understand their interests, learning preferences, goals, and your family's real-life schedule." },
  { title: "Choose your package", text: "Select a complete 18-week plan for one child or a coordinated 36-week annual plan for your whole family." },
  { title: "Bria reviews and personalizes", text: "Bria reviews the parent answers, adds her professional guidance, and prepares the curriculum for AI-assisted generation." },
  { title: "Review, approve, and begin", text: "Bria checks and publishes the finished curriculum. Your lessons, activities, and materials then appear in your parent dashboard." },
];

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; needs?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let intakeDone = false;
  let paid = false;

  if (user) {
    const { data: intake } = await supabase
      .from("intake_responses")
      .select("status")
      .eq("user_id", user.id)
      .eq("status", "submitted")
      .limit(1)
      .maybeSingle();

    intakeDone = Boolean(intake);

    const { data: membership } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("profile_id", user.id)
      .limit(1)
      .maybeSingle();

    if (membership?.family_id) {
      const { data: annualPurchase } = await supabase
        .from("purchases")
        .select("id")
        .eq("family_id", membership.family_id)
        .eq("package", "annual")
        .eq("status", "paid")
        .limit(1)
        .maybeSingle();
      paid = Boolean(annualPurchase);
    }
  }

  const hasNotice =
    sp.checkout === "cancelled" || sp.needs === "package" || paid || (user && !intakeDone) || !user;

  return (
    <>
      <Header />
      <main className="bg-den-paper text-den-dark">
        {/* HERO */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(48,72,59,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(48,72,59,0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]"
          />

          <div className="mx-auto max-w-7xl px-6 pb-14 pt-16 sm:pb-20 sm:pt-24">
            <h1 className="max-w-4xl font-display text-[1.9rem] leading-[1.25] tracking-[-0.03em] text-den-forest sm:text-5xl lg:text-[3.1rem]">
              Choose the package that fits your family.
            </h1>
            <p className="mt-7 max-w-[56ch] text-lg leading-8 text-den-muted">
              Create your family, add your children, and complete a questionnaire for each. Then choose the curriculum package that fits your homeschool.
            </p>
          </div>
        </section>

        {/* NOTICES */}
        {hasNotice && (
          <section className="mx-auto max-w-7xl px-6 pb-10">
            <div className="max-w-3xl space-y-3">
              {sp.checkout === "cancelled" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900">
                  Checkout was cancelled and you have not been charged. Choose a package whenever
                  you are ready.
                </div>
              )}

              {sp.needs === "package" && !paid && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900">
                  Child assessments unlock after you choose a package.
                </div>
              )}

              {paid && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm leading-6 text-green-800">
                  Your family already has an active package.{" "}
                  <Link href="/dashboard" className="font-semibold underline">
                    Go to your dashboard
                  </Link>
                  .
                </div>
              )}

              {!paid && user && !intakeDone && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900">
                  Finish the{" "}
                  <Link href="/homeschool/start-here" className="font-semibold underline">
                    20-question family intake
                  </Link>{" "}
                  before checkout, so Bria has what she needs to build your blueprint.
                </div>
              )}

              {!user && (
                <div className="rounded-xl border border-den-border bg-white px-5 py-4 text-sm leading-6 text-den-muted">
                  New here? Start with the{" "}
                  <Link
                    href="/homeschool/start-here"
                    className="font-semibold text-den-forest underline"
                  >
                    20-question intake
                  </Link>
                  . You will create a free account, then come back here to choose your package.
                </div>
              )}
            </div>
          </section>
        )}

        {/* PACKAGES */}
        <section className="mx-auto max-w-7xl px-6 pb-24 sm:pb-32">
          <div className="grid overflow-hidden rounded-3xl border border-den-border shadow-lift lg:grid-cols-2">
            {/* Semester */}
            <div className="flex flex-col bg-white p-8 sm:p-12">
              <p className="text-sm font-semibold text-den-gold">Semester package</p>
              <p className="mt-5 font-display text-5xl text-den-forest">$100</p>
              <p className="mt-2 text-sm text-den-muted">For a complete 18-week semester</p>

              <p className="mt-8 max-w-[44ch] text-base leading-7 text-den-muted">
                A custom-built 6-month homeschool setup, tailored by Bria for one semester. A good
                place to start and see how it fits.
              </p>

              <ul className="mt-9 space-y-4 text-base text-den-dark">
                {[
                  "Bria's review of your child's 20-question questionnaire",
                  "Complete 18-week personalized curriculum for one child",
                  "Daily lesson plans with parent teaching instructions and assignments",
                  "Practice activities, original printable tasks, and answer keys where appropriate",
                  "Relevant curated printables from the Beaver Den library",
                  "Editable weekly rhythm and progress tracking",
                  "One mid-semester progress review and recommended adjustments",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-den-gold" />
                    {line}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-12">
                <CheckoutButton
                  pkg="semester"
                  label={paid ? "Already purchased" : "Choose semester, $100"}
                  variant="solid"
                  disabled={paid}
                />
              </div>
            </div>

            {/* Annual */}
            <div className="flex flex-col bg-den-forest p-8 text-white sm:p-12">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold text-[#d9c7a9]">Annual package</p>
                <span className="rounded-full bg-[#d9c7a9] px-3 py-1 text-xs font-semibold text-den-dark">
                  Most popular
                </span>
              </div>
              <p className="mt-5 font-display text-5xl">$300</p>
              <p className="mt-2 text-sm text-white/70">For a full year, your whole family</p>

              <p className="mt-8 max-w-[44ch] text-base leading-7 text-white/75">
                A complete 12-month custom homeschool build for every child in your family, with
                ongoing updates and priority support from Bria. Best value if you have more than
                one child.
              </p>

              <ul className="mt-9 space-y-4 text-base text-white/90">
                {[
                  "Individual 36-week curriculum roadmaps for every child",
                  "Coordinated family schedule and personalized teaching guides",
                  "Four quarterly prepared learning packs with practice and assessments",
                  "Quarterly updates, included revisions, and progress tracking for each child",
                  "Full access to the 130+ K-12 printable library",
                  "Direct priority support from Bria by email or phone",
                  "Complete parent dashboard for plans, lessons, and progress",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-[#d9c7a9]" />
                    {line}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-12">
                <CheckoutButton
                  pkg="annual"
                  label={paid ? "Already purchased" : "Choose annual, $300"}
                  variant="light"
                  disabled={paid}
                />
              </div>
            </div>
          </div>

          <p className="mt-8 max-w-2xl text-sm leading-6 text-den-muted">
            Payments are processed securely by Stripe. The Beaver Den never sees or stores your
            card details.
          </p>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-t border-den-border bg-den-cream">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 sm:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                How Bria builds your package.
              </h2>
              <p className="mt-6 max-w-[44ch] text-base leading-8 text-den-muted">
                We don&apos;t use generic templates. Bria personally reviews your answers and
                builds a custom setup inside your parent dashboard.
              </p>
            </div>

            <ol className="relative space-y-12 border-l border-den-border pl-9">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                  <span className="absolute -left-[3.375rem] top-0 flex h-9 w-9 items-center justify-center rounded-full bg-den-forest font-display text-[11px] text-white ring-4 ring-den-cream">
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-bold leading-snug text-den-dark">{step.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-base leading-7 text-den-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </>
  );
}