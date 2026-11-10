import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPaidPurchase } from "@/lib/purchases";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardList,
  GraduationCap,
  Lock,
  LogOut,
  Users,
} from "lucide-react";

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
      title: "Complete the family intake for each child",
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
      title: "Add your children and complete their assessments",
      desc: "Bria uses these, plus your intake, to build your blueprint.",
      done: false,
      href: "/dashboard/children",
      cta: "Add children",
    },
  ];

  const firstOpen = steps.find((st) => !st.done && st.n <= 3);
  const currentStep = firstOpen ? firstOpen.n : 4;

  return (
    <main className="min-h-screen bg-den-paper text-den-dark">
      <header className="border-b border-den-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <Link href="/" className="font-display text-lg text-den-terracotta">
              BEAVER DEN
            </Link>
            <p className="mt-1 text-sm text-den-muted">Your homeschool command center</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs capitalize text-den-gold">{role}</p>
            </div>

            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl border border-den-border bg-den-cream px-4 py-2 text-xs font-bold uppercase tracking-wider text-den-terracotta transition hover:bg-den-sand"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-den-gold">
            Dashboard
          </p>
          <h2 className="font-display text-2xl leading-snug text-den-forest sm:text-3xl">
            Welcome back, {displayName}.
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-den-muted">
            Everything you need to organize your homeschool journey starts here.
          </p>
        </div>

        {sp.checkout === "success" && (
          <div
            className={`mb-8 rounded-2xl border p-5 text-sm ${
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

        <section className="mb-10 rounded-2xl border border-den-border bg-white p-7 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-den-gold">
            Your path
          </p>
          <h3 className="mt-2 font-display text-base leading-snug text-den-forest sm:text-lg">
            Getting your blueprint started
          </h3>

          <ol className="mt-6 space-y-3">
            {steps.map((step) => {
              const isCurrent = step.n === currentStep;
              const locked = step.n === 4 && !isPaid;

              return (
                <li
                  key={step.n}
                  className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    isCurrent ? "border-den-forest bg-den-paper" : "border-den-border"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        step.done ? "bg-den-forest text-white" : "bg-den-sand text-den-gold"
                      }`}
                    >
                      {step.done ? <Check size={16} /> : step.n}
                    </span>
                    <div>
                      <p className="font-semibold">{step.title}</p>
                      <p className="mt-0.5 text-sm text-den-muted">{step.desc}</p>
                    </div>
                  </div>

                  {locked ? (
                    <span className="inline-flex items-center gap-1.5 text-sm text-den-muted">
                      <Lock size={14} /> Unlocks after you choose a package
                    </span>
                  ) : isCurrent ? (
                    <Link
                      href={step.href}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-den-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-den-dark"
                    >
                      {step.cta} <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <Link
                      href={step.href}
                      className="shrink-0 text-sm font-semibold text-den-gold hover:underline"
                    >
                      {step.done ? "View" : step.cta}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            icon={<Users size={22} />}
            title="My Children"
            description="Manage your children's profiles and learning information."
            href="/dashboard/children"
          />
          <DashboardCard
            icon={<ClipboardList size={22} />}
            title="Assessments"
            description="Review learning assessments and identify strengths."
            href="/dashboard/assessments"
          />
          <DashboardCard
            icon={<BookOpen size={22} />}
            title="Learning Plans"
            description="View the custom blueprints Bria builds for your family."
            href="/dashboard/plans"
          />
          <DashboardCard
            icon={<CalendarDays size={22} />}
            title="Schedule"
            description="Organize lessons, activities, and your homeschool week."
            href="/dashboard/schedule"
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-den-border bg-white p-7 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-den-gold">
                  Family
                </p>
                <h3 className="mt-2 font-display text-base leading-snug text-den-forest sm:text-lg">
                  {family?.family_name || family?.name || "Your Family"}
                </h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-den-sand text-den-forest">
                <Users size={22} />
              </div>
            </div>

            {children.length > 0 ? (
              <div className="mt-6 space-y-3">
                {childStates.map(({ child, state }) => (
                  <div
                    key={child.id}
                    className="flex flex-col gap-3 rounded-xl border border-den-border bg-den-paper px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium">
                        {child.first_name} {child.last_name || ""}
                      </p>
                      {child.date_of_birth && (
                        <p className="mt-1 text-xs text-den-muted">
                          Born {new Date(`${child.date_of_birth}T00:00:00`).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        href={`/homeschool/start-here?child=${child.id}`}
                        className={
                          state === "submitted"
                            ? "text-sm font-semibold text-green-700 hover:underline"
                            : "rounded-lg bg-den-forest px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-den-dark"
                        }
                      >
                        {state === "submitted"
                          ? "Intake done · Edit"
                          : state === "in_progress"
                            ? "Continue intake"
                            : "Start intake"}
                      </Link>
                      <Link
                        href={`/dashboard/children/${child.id}`}
                        className="text-sm font-medium text-den-gold hover:underline"
                      >
                        View →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-den-border bg-den-paper px-5 py-8 text-center">
                <p className="font-medium text-den-forest">
                  {hasFamily ? "No children added yet" : "Family setup required"}
                </p>
                <p className="mt-1 text-sm text-den-muted">
                  {hasFamily
                    ? "Add your first child to begin building their homeschool profile."
                    : "Set up your family before adding your first child."}
                </p>
                <Link
                  href={hasFamily ? "/dashboard/children" : "/homeschool/family-setup"}
                  className="mt-4 inline-block rounded-xl bg-den-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-den-dark"
                >
                  {hasFamily ? "Add a Child" : "Set Up Family"}
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-den-border bg-white p-7 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-den-sand text-den-forest">
              <GraduationCap size={23} />
            </div>
            <h3 className="mt-5 font-display text-sm leading-6 text-den-forest">
              Your Homeschool Journey
            </h3>
            <p className="mt-2 text-sm leading-6 text-den-muted">
              Beaver Den uses your family information, assessments, and learning goals to help
              Bria create a personalized homeschool experience.
            </p>

            <div className="mt-6 border-t border-den-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-den-gold">
                Account
              </p>
              <p className="mt-2 break-all text-sm text-den-muted">{user.email}</p>
              <p className="mt-1 text-sm capitalize text-den-forest">{role} account</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function DashboardCard({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-den-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-den-gold hover:shadow-md"
    >
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-den-sand text-den-forest">
        {icon}
      </div>
      <h3 className="font-display text-sm leading-6 text-den-forest">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-den-muted">{description}</p>
      <div className="mt-5 text-sm font-semibold text-den-gold">Open →</div>
    </Link>
  );
}