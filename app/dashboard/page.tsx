import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LogOut,
  Users,
} from "lucide-react";

export default async function DashboardPage() {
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

  let family = null;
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

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
      <header className="border-b border-[#ddd5c8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Beaver Den
            </h1>
            <p className="mt-1 text-sm text-[#756d63]">
              Your homeschool command center
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-[#24352d]">
                {displayName}
              </p>
              <p className="text-xs capitalize text-[#8a6a45]">{role}</p>
            </div>

            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl border border-[#d8d0c4] bg-white px-4 py-2.5 text-sm font-medium text-[#30483b] transition hover:bg-[#f4efe7]"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
            Dashboard
          </p>

          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, {displayName}.
          </h2>

          <p className="mt-3 max-w-2xl text-base leading-7 text-[#756d63]">
            Everything you need to organize your homeschool journey starts
            here.
          </p>
        </div>

        {!hasFamily && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-[#d8c8b3] bg-white shadow-sm">
            <div className="p-7 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f2eadf] text-[#8a6a45]">
                    <Users size={23} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                      Getting Started
                    </p>

                    <h3 className="mt-1 text-xl font-semibold text-[#24352d]">
                      Set up your homeschool family
                    </h3>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#756d63]">
                      Before you can add children and start building
                      personalized learning plans, let's set up your family
                      first.
                    </p>
                  </div>
                </div>

                <Link
                  href="/homeschool/family-setup"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#30483b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                >
                  Set Up Your Family →
                </Link>
              </div>
            </div>
          </div>
        )}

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
            description="Build and manage personalized learning plans."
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
          <div className="rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                  Family
                </p>

                <h3 className="mt-1 text-xl font-semibold text-[#24352d]">
                  {family?.family_name || family?.name || "Your Family"}
                </h3>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ed] text-[#30483b]">
                <Users size={22} />
              </div>
            </div>

            {children.length > 0 ? (
              <div className="mt-6 space-y-3">
                {children.map((child) => (
                  <Link
                    key={child.id}
                    href={`/dashboard/children/${child.id}`}
                    className="flex items-center justify-between rounded-xl border border-[#e6dfd4] bg-[#fcfaf7] px-4 py-4 transition hover:border-[#c8bba9]"
                  >
                    <div>
                      <p className="font-medium text-[#24352d]">
                        {child.first_name} {child.last_name || ""}
                      </p>

                      {child.date_of_birth && (
                        <p className="mt-1 text-xs text-[#756d63]">
                          Born{" "}
                          {new Date(
                            `${child.date_of_birth}T00:00:00`
                          ).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <span className="text-sm font-medium text-[#8a6a45]">
                      View →
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-[#d8d0c4] bg-[#fcfaf7] px-5 py-8 text-center">
                <p className="font-medium text-[#30483b]">
                  {hasFamily ? "No children added yet" : "Family setup required"}
                </p>

                <p className="mt-1 text-sm text-[#756d63]">
                  {hasFamily
                    ? "Add your first child to begin building their homeschool profile."
                    : "Set up your family before adding your first child."}
                </p>

                {hasFamily ? (
                  <Link
                    href="/dashboard/children"
                    className="mt-4 inline-block rounded-xl bg-[#30483b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                  >
                    Add a Child
                  </Link>
                ) : (
                  <Link
                    href="/homeschool/family-setup"
                    className="mt-4 inline-block rounded-xl bg-[#30483b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                  >
                    Set Up Family
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ed] text-[#30483b]">
              <GraduationCap size={23} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-[#24352d]">
              Your Homeschool Journey
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#756d63]">
              Beaver Den will use your family information, assessments, and
              learning goals to help create a personalized homeschool
              experience.
            </p>

            <div className="mt-6 border-t border-[#e6dfd4] pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6a45]">
                Account
              </p>

              <p className="mt-2 break-all text-sm text-[#756d63]">
                {user.email}
              </p>

              <p className="mt-1 text-sm capitalize text-[#30483b]">
                {role} account
              </p>
            </div>
          </div>
        </div>
      </section>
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
      className="group rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#c8bba9] hover:shadow-md"
    >
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ed] text-[#30483b] transition group-hover:bg-[#e5ebe5]">
        {icon}
      </div>

      <h3 className="text-lg font-semibold text-[#24352d]">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-[#756d63]">{description}</p>

      <div className="mt-5 text-sm font-semibold text-[#8a6a45]">
        Open →
      </div>
    </Link>
  );
}