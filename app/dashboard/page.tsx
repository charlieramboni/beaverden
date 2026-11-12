import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPaidPurchase } from "@/lib/purchases";
import { Check, Lock } from "lucide-react";

const QUICK_LINKS = [
  { href: "/dashboard/children", title: "My children", text: "Profiles and learning information." },
  { href: "/dashboard/assessments", title: "Assessments", text: "Review learning assessments and strengths." },
  { href: "/dashboard/plans", title: "Learning plans", text: "The custom blueprints Bria builds for your family." },
  { href: "/dashboard/schedule", title: "Schedule", text: "Organize lessons, activities, and your week." },
  { href: "/resources", title: "Printable library", text: "130+ worksheets, trackers, and planners." },
];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, first_name, role")
    .eq("id", user.id)
    .maybeSingle();

  // Admin / staff belong in the admin workspace
  if (profile?.role === "admin" || profile?.role === "staff") {
    redirect("/admin");
  }

  const displayName =
    profile?.first_name ||
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Parent";

  const role = profile?.role || "parent";

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  let family: any = null;
  let children: {
    id: string;
    first_name: string;
    last_name: string | null;
    date_of_birth: string | null;
  }[] = [];

  if (membership?.family_id) {
    const { data: familyData } = await supabase
      .from("families")
      .select("*")
      .eq("id", membership.family_id)
      .maybeSingle();

    family = familyData;

    const { data: childrenData } = await supabase
      .from("children")
      .select("id, first_name, last_name, date_of_birth")
      .eq("family_id", membership.family_id)
      .order("first_name", { ascending: true });

    children = childrenData || [];
  }

  const hasFamily = Boolean(family?.id);

  // ---- Intake: one per child -------------------------------------------------
  const { data: intakeRows } = await supabase
    .from("intake_responses")
    .select("child_id, status")
    .eq("user_id", user.id);

  const rows = intakeRows || [];
  const intakeByChild = new Map<string, string>();
  let looseStatus: string | null = null; // an intake saved before any child was attached

  for (const r of rows as any[]) {
    if (r.child_id) intakeByChild.set(r.child_id, r.status);
    else looseStatus = r.status;
  }

  // The earlier, unattached intake gets attached to the first child without one.
  const claimTargetId = looseStatus
    ? children.find((c) => !intakeByChild.has(c.id))?.id
    : undefined;

  type IntakeState = "submitted" | "in_progress" | "none";

  const childStates = children.map((child) => {
    const raw = intakeByChild.get(child.id) ?? (child.id === claimTargetId ? looseStatus : null);
    const state: IntakeState =
      raw === "submitted" ? "submitted" : raw ? "in_progress" : "none";
    return { child, state };
  });

  const anySubmitted = rows.some((r: any) => r.status === "submitted");
  const intakeDone =
    children.length > 0 ? childStates.every((s) => s.state === "submitted") : anySubmitted;

  const nextIntakeChild = childStates.find((s) => s.state !== "submitted");

  const step1Href = nextIntakeChild
    ? `/homeschool/start-here?child=${nextIntakeChild.child.id}`
    : children.length > 0
      ? `/homeschool/start-here?child=${children[0].id}`
      : "/homeschool/start-here";

  const step1Cta = nextIntakeChild
    ? `${nextIntakeChild.state === "in_progress" ? "Continue" : "Start"} intake for ${nextIntakeChild.child.first_name}`
    : children.length === 0
      ? anySubmitted
        ? "Review my answers"
        : rows.length > 0
          ? "Continue the questions"
          : "Start the questions"
      : "Review my answers";

  const step1Desc =
    children.length > 0 && !intakeDone
      ? `Still needed for: ${childStates
          .filter((s) => s.state !== "submitted")
          .map((s) => s.child.first_name)
          .join(", ")}.`
      : "20 quick questions about each child, your family, and your goals.";

  const paidPurchase = hasFamily ? await getPaidPurchase(supabase, family.id) : null;
  const isPaid = Boolean(paidPurchase);

  const steps = [
    {
      n: 1,
      title: "Complete the family intake",
      desc: step1Desc,
      done: intakeDone,
      href: step1Href,
      cta: step1Cta,
    },
    {
      n: 2,
      title: "Set up your family",
      desc: "Name your homeschool so we can connect your account.",
      done: hasFamily,
      href: "/homeschool/family-setup",
      cta: "Set up family",
    },
    {
      n: 3,
      title: "Choose your package",
      desc: "Semester ($100) or Annual ($300), paid securely through Stripe.",
      done: isPaid,
      href: "/pricing",
      cta: "Choose a package",
    },
    {
      n: 4,
      title: "Complete each child's assessment",
      desc: "Bria uses these, plus your intake, to build your blueprint.",
      done: false,
      href: "/dashboard/children",
      cta: "Add children",
    },
  ];

  const firstOpen = steps.find((st) => !st.done && st.n <= 3);
  const currentStep = firstOpen ? firstOpen.n : 4;
  const doneCount = steps.filter((st) => st.done && st.n <= 3).length;
  const familyName = family?.family_name || family?.name;

  return (
    <main className="min-h-screen bg-den-paper text-den-dark">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
        {/* GREETING */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl leading-snug tracking-[-0.02em] text-den-forest sm:text-3xl">
              Welcome back, {displayName}.
            </h1>
            <p className="mt-3 text-base text-den-muted">
              {familyName ? familyName : "Let's get your homeschool set up."}
            </p>
          </div>
          <p className="text-sm font-semibold text-den-gold">
            {doneCount} of 3 setup steps complete
          </p>
        </div>

        {sp.checkout === "success" && (
          <div
            role="status"
            className={`mt-8 rounded-xl border px-5 py-4 text-sm leading-6 ${
              isPaid
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            {isPaid
              ? "Payment received. Thank you! Next, add your children and complete their assessments so Bria can build your blueprint."
              : "Thanks! We are confirming your payment with Stripe. Refresh this page in a few seconds."}
          </div>
        )}

        {/* PATH */}
        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-den-border bg-den-border shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const isCurrent = step.n === currentStep;
            const locked = step.n === 4 && !isPaid;

            return (
              <li
                key={step.n}
                className={`flex flex-col justify-between gap-8 p-6 ${
                  isCurrent ? "bg-den-forest text-white" : "bg-white"
                }`}
              >
                <div>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-[11px] ${
                      step.done
                        ? "bg-den-forest text-white"
                        : isCurrent
                          ? "bg-white text-den-forest"
                          : "bg-den-sand text-den-gold"
                    }`}
                  >
                    {step.done ? <Check size={16} /> : step.n}
                  </span>
                  <h2 className="mt-5 text-lg font-bold leading-snug">{step.title}</h2>
                  <p
                    className={`mt-2 text-sm leading-6 ${
                      isCurrent ? "text-white/75" : "text-den-muted"
                    }`}
                  >
                    {step.desc}
                  </p>
                </div>

                {locked ? (
                  <p className="inline-flex items-center gap-2 text-sm text-den-muted">
                    <Lock size={14} /> Unlocks after you choose a package
                  </p>
                ) : isCurrent ? (
                  <Link
                    href={step.href}
                    className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-den-forest transition hover:bg-den-cream"
                  >
                    {step.cta}
                  </Link>
                ) : (
                  <Link
                    href={step.href}
                    className="text-sm font-semibold text-den-forest underline underline-offset-4 hover:text-den-terracotta"
                  >
                    {step.done ? "View" : step.cta}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>

        {/* CHILDREN + LINKS */}
        <div className="mt-14 grid gap-14 lg:grid-cols-[1.4fr_0.6fr] lg:gap-20">
          <section>
            <h2 className="font-display text-lg leading-snug text-den-forest">Your children</h2>

            {children.length > 0 ? (
              <ul className="mt-6 border-b border-den-border">
                {childStates.map(({ child, state }) => (
                  <li
                    key={child.id}
                    className="flex flex-col gap-3 border-t border-den-border py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-lg font-semibold">
                        {child.first_name} {child.last_name || ""}
                      </p>
                      {child.date_of_birth && (
                        <p className="mt-1 text-sm text-den-muted">
                          Born {new Date(`${child.date_of_birth}T00:00:00`).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      <Link
                        href={`/homeschool/start-here?child=${child.id}`}
                        className={
                          state === "submitted"
                            ? "text-sm font-semibold text-green-700 underline-offset-4 hover:underline"
                            : "rounded-full bg-den-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-den-dark"
                        }
                      >
                        {state === "submitted"
                          ? "Intake done, edit"
                          : state === "in_progress"
                            ? "Continue intake"
                            : "Start intake"}
                      </Link>
                      <Link
                        href={`/dashboard/children/${child.id}`}
                        className="text-sm font-semibold text-den-gold underline-offset-4 hover:underline"
                      >
                        Open profile
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-den-border bg-white px-6 py-10">
                <p className="text-lg font-semibold text-den-forest">
                  {hasFamily ? "No children added yet" : "Family setup required"}
                </p>
                <p className="mt-2 max-w-[44ch] text-base leading-7 text-den-muted">
                  {hasFamily
                    ? "Add your first child to begin building their homeschool profile."
                    : "Set up your family before adding your first child."}
                </p>
                <Link
                  href={hasFamily ? "/dashboard/children" : "/homeschool/family-setup"}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                >
                  {hasFamily ? "Add a child" : "Set up family"}
                </Link>
              </div>
            )}
          </section>

          <aside>
            <h2 className="font-display text-lg leading-snug text-den-forest">Jump to</h2>

            <ul className="mt-6 border-b border-den-border">
              {QUICK_LINKS.map((link) => (
                <li key={link.href} className="border-t border-den-border">
                  <Link href={link.href} className="group block py-4 transition hover:bg-white/60">
                    <span className="font-semibold text-den-dark group-hover:text-den-terracotta">
                      {link.title}
                    </span>
                    <span className="mt-1 block text-sm text-den-muted">{link.text}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 text-sm leading-6 text-den-muted">
              <p className="font-semibold text-den-dark">Your account</p>
              <p className="mt-1 break-all">{user.email}</p>
              <p className="capitalize">{role} account</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}