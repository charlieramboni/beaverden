import Link from "next/link";
import { CheckCircle2, Sparkles, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPaidPurchase } from "@/lib/purchases";
import Header from "@/components/site/Header";
import CheckoutButton from "@/components/pricing/CheckoutButton";

const tiers = [
  {
    id: "semester" as const,
    name: "Semester Package",
    price: "$100",
    period: "per 6-month semester",
    description:
      "A custom-built 6-month homeschool setup, tailored by Bria for one semester.",
    badge: "Flexible Option",
    featured: false,
    cta: "Choose Semester ($100)",
    features: [
      "Bria's 1-on-1 review of your 20-question intake",
      "Custom 6-month educational blueprint and subject pacing built by Bria",
      "Full access to the 130+ K-12 printable PDF library",
      "Personalized learning style and strength recommendations",
      "Mid-semester rhythm adjustment check-in",
      "Parent dashboard access to track schedule and plans",
    ],
  },
  {
    id: "annual" as const,
    name: "Annual Flagship Package",
    price: "$300",
    period: "per full year (best value)",
    description:
      "A complete 12-month custom homeschool build for your entire family, with ongoing updates and priority support from Bria.",
    badge: "Most Popular",
    featured: true,
    cta: "Choose Annual ($300)",
    features: [
      "Full 12-month custom homeschool build for your entire family",
      "Bria's comprehensive intake review and personalized child profiles",
      "Quarterly blueprint updates as your child grows",
      "Unlimited access to all 130+ K-12 PDF printables and parent checklists",
      "Direct priority messaging and guidance from Bria",
      "Complete parent command center (schedule, plans, assessments)",
      "Access to Bria's weekly Den Journal pro-tips and resources",
    ],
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
      paid = Boolean(await getPaidPurchase(supabase, membership.family_id));
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-den-paper text-den-dark">
        <section className="relative overflow-hidden px-6 pb-12 pt-16 text-center sm:pb-16 sm:pt-24">
          <div className="relative mx-auto max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-sand px-4 py-1.5 text-xs font-semibold text-den-gold">
              <Sparkles size={14} /> Bria&apos;s Custom Homeschool Service
            </span>
            <h1 className="mt-6 font-display text-3xl leading-[1.4] tracking-[-0.05em] sm:text-5xl">
              CHOOSE YOUR PACKAGE, <br />
              <span className="text-den-gold">BUILT FOR YOUR FAMILY.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-den-muted sm:text-lg">
              Tell us about your child with the 20-question intake, pick a package, and Bria will
              design a custom educational blueprint fitted to your life.
            </p>
          </div>
        </section>

        <section className="px-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {sp.checkout === "cancelled" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Checkout was cancelled and you have not been charged. You can choose a package
                whenever you are ready.
              </div>
            )}

            {paid && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                Your family already has an active package.{" "}
                <Link href="/dashboard" className="font-semibold underline">
                  Go to your dashboard
                </Link>
                .
              </div>
            )}

            {!paid && user && !intakeDone && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Finish the{" "}
                <Link href="/homeschool/start-here" className="font-semibold underline">
                  20-question family intake
                </Link>{" "}
                before checkout, so Bria has what she needs to build your blueprint.
              </div>
            )}

            {!user && (
              <div className="rounded-2xl border border-den-border bg-white p-4 text-sm text-den-muted">
                New here? Start with the{" "}
                <Link href="/homeschool/start-here" className="font-semibold text-den-forest underline">
                  20-question intake
                </Link>
                . You will create a free account, then come back here to choose your package.
              </div>
            )}
          </div>
        </section>

        <section className="px-6 pb-20 pt-8">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-[2.5rem] border bg-white p-8 shadow-sm sm:p-10 ${
                    tier.featured
                      ? "border-den-forest shadow-xl ring-2 ring-den-forest/20"
                      : "border-[#ddd5c8]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                          tier.featured ? "bg-den-forest text-white" : "bg-den-sand text-den-gold"
                        }`}
                      >
                        {tier.badge}
                      </span>
                      {tier.featured && (
                        <span className="flex items-center gap-1 text-xs font-bold text-den-gold">
                          <Star size={14} fill="currentColor" /> Flagship Offer
                        </span>
                      )}
                    </div>

                    <h2 className="mt-6 font-display text-xl text-den-forest">{tier.name}</h2>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-5xl font-extrabold text-den-dark">{tier.price}</span>
                      <span className="text-sm text-[#756d63]">{tier.period}</span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-den-muted">{tier.description}</p>

                    <div className="mt-8 border-t border-[#eee7da] pt-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-den-gold">
                        What&apos;s included
                      </p>

                      <ul className="mt-4 space-y-3.5 text-sm text-den-dark">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-den-forest" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-10 pt-4">
                    <CheckoutButton
                      pkg={tier.id}
                      label={paid ? "Already purchased" : tier.cta}
                      featured={tier.featured}
                      disabled={paid}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 text-center text-xs text-den-muted">
              Payments are processed securely by Stripe. Beaver Den never sees or stores your card
              details.
            </p>
          </div>
        </section>

        <section className="bg-den-sand px-6 py-20">
          <div className="mx-auto max-w-4xl space-y-4 text-center">
            <h2 className="font-display text-xl text-den-forest sm:text-2xl">
              HOW BRIA BUILDS YOUR PACKAGE
            </h2>

            <p className="text-sm leading-7 text-den-muted">
              We don&apos;t use generic templates. Bria personally reviews your answers and builds a
              custom setup inside your parent dashboard.
            </p>

            <div className="mt-10 grid gap-6 text-left sm:grid-cols-4">
              {[
                ["1", "Family intake", "You answer the 20 questions about your child, family, and goals."],
                ["2", "Choose a package", "Pick the semester or annual package and pay securely with Stripe."],
                ["3", "Child assessment", "You add your children and complete a short assessment for each."],
                ["4", "Bria builds it", "Bria reviews everything and publishes your blueprint to your dashboard."],
              ].map(([n, title, text]) => (
                <div key={n} className="space-y-2 rounded-2xl bg-white p-6 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-den-forest text-sm font-bold text-white">
                    {n}
                  </div>
                  <h3 className="text-sm font-bold text-den-forest">{title}</h3>
                  <p className="text-sm text-den-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}