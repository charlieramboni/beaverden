import Link from "next/link";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPaidPurchase } from "@/lib/purchases";
import Header from "@/components/site/Header";
import CheckoutButton from "@/components/pricing/CheckoutButton";

const STEPS = [
  {
    title: "Family intake",
    text: "You answer the 20 questions about your child, your family, and your goals.",
  },
  {
    title: "Choose a package",
    text: "Pick the semester or annual package and pay securely with Stripe.",
  },
  {
    title: "Child assessment",
    text: "You add your children and complete a short assessment for each.",
  },
  {
    title: "Bria builds it",
    text: "Bria reviews everything and publishes your blueprint to your dashboard.",
  },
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
              Tell us about your child with the 20-question intake, pick a package, and Bria builds
              a custom blueprint around your life. You only pay after you have finished the intake.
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
              <p className="mt-2 text-sm text-den-muted">For a 6-month blueprint</p>

              <p className="mt-8 max-w-[44ch] text-base leading-7 text-den-muted">
                A custom-built 6-month homeschool setup, tailored by Bria for one semester. A good
                place to start and see how it fits.
              </p>

              <ul className="mt-9 space-y-4 text-base text-den-dark">
                {[
                  "Bria's 1-on-1 review of your 20-question intake",
                  "Custom 6-month blueprint and subject pacing built by Bria",
                  "Full access to the 130+ K-12 printable PDF library",
                  "Personalized learning style and strength recommendations",
                  "Mid-semester rhythm check-in",
                  "Parent dashboard to track your schedule and plans",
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
                  "A 12-month build for your entire family",
                  "Bria's comprehensive intake review and personalized child profiles",
                  "Quarterly blueprint updates as your children grow",
                  "Unlimited access to all 130+ K-12 printables and parent checklists",
                  "Direct, priority messaging and guidance from Bria",
                  "Complete parent dashboard: schedule, plans, and assessments",
                  "Bria's weekly Den Journal pro-tips and resources",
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