import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  Star,
  Users,
} from "lucide-react";

type Family = {
  id: string;
  name: string;
  created_at: string;
};

type Child = {
  id: string;
  family_id: string;
  first_name: string;
  last_name: string | null;
};

type Assessment = {
  id: string;
  child_id: string;
  status: string;
};

type Blueprint = {
  id: string;
  child_id: string;
  status: string;
};

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const role = profile?.role || "parent";

  if (role !== "admin" && role !== "staff") {
    redirect("/dashboard");
  }

  const displayName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@") ||
    "Staff";

  const [
    { data: families },
    { data: children },
    { data: assessments },
    { data: blueprints },
  ] = await Promise.all([
    supabase
      .from("families")
      .select("id, name, created_at")
      .order("created_at", { ascending: false }),

    supabase
      .from("children")
      .select("id, family_id, first_name, last_name")
      .order("first_name", { ascending: true }),

    supabase.from("assessments").select("id, child_id, status"),

    supabase.from("blueprints").select("id, child_id, status"),
  ]);

  const familyList: Family[] = families || [];
  const childList: Child[] = children || [];
  const assessmentList: Assessment[] = assessments || [];
  const blueprintList: Blueprint[] = blueprints || [];

  const completedAssessments = assessmentList.filter(
    (assessment) =>
      assessment.status === "submitted" || assessment.status === "complete"
  ).length;

  const completedBlueprints = blueprintList.filter(
    (blueprint) => blueprint.status === "active"
  ).length;

  const needsAttention = childList.filter((child) => {
    const assessment = assessmentList.find(
      (item) => item.child_id === child.id
    );
    const blueprint = blueprintList.find(
      (item) => item.child_id === child.id
    );

    return (
      !assessment ||
      (assessment.status !== "submitted" && assessment.status !== "complete") ||
      !blueprint ||
      blueprint.status !== "active"
    );
  }).length;

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
      <header className="border-b border-[#ddd5c8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#30483b]">
              The Beaver Den Admin
            </h1>
            <p className="text-xs text-[#8a6a45]">Staff & Creator Workspace</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-[#59655e]">
              {displayName} ({role})
            </span>
            <Link
              href="/dashboard"
              className="rounded-xl border border-[#d8d0c4] bg-[#faf8f3] px-4 py-2 text-xs font-semibold text-[#30483b] transition hover:bg-[#eee7da]"
            >
              Parent View →
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
            Overview
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#30483b]">
            Welcome back, {displayName}.
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#59655e]">
            Manage homeschool families, complete student assessments, build blueprints, publish journal articles, and curate Amazon Finds.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStat
            icon={<Users size={22} />}
            label="Total Families"
            value={familyList.length}
          />
          <AdminStat
            icon={<GraduationCap size={22} />}
            label="Children Profiles"
            value={childList.length}
          />
          <AdminStat
            icon={<ClipboardList size={22} />}
            label="Completed Assessments"
            value={completedAssessments}
          />
          <AdminStat
            icon={<FileText size={22} />}
            label="Active Blueprints"
            value={completedBlueprints}
          />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Link
            href="/admin/journal"
            className="group rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-7 transition hover:border-[#8a6a45] hover:bg-[#e8dcc9] hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#30483b] text-white transition group-hover:scale-105">
              <BookOpen size={22} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Content Publishing
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#30483b]">
              Manage Journal →
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#59655e]">
              Draft stories, publish "This Week in the Den" entries, and edit featured articles for the Journal.
            </p>
          </Link>

          <Link
            href="/admin/finds"
            className="group rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-7 transition hover:border-[#8a6a45] hover:bg-[#e8dcc9] hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#30483b] text-white transition group-hover:scale-105">
              <Star size={22} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Affiliate Curation
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#30483b]">
              Manage Amazon Finds →
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#59655e]">
              Upload Amazon affiliate links, add product details, select category pillars, and publish to Finds.
            </p>
          </Link>

          <div className="rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eee7da] text-[#30483b]">
              <Users size={22} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Student Workflow
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#30483b]">
              {needsAttention} Need Attention
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#59655e]">
              Children with pending assessments or incomplete blueprints ready for staff evaluation.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee7da] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
                Directory
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#30483b]">
                Homeschool Families ({familyList.length})
              </h3>
            </div>
          </div>

          {familyList.length > 0 ? (
            <div className="mt-6 divide-y divide-[#eee7da]">
              {familyList.map((fam) => {
                const familyChildren = childList.filter(
                  (c) => c.family_id === fam.id
                );

                return (
                  <div
                    key={fam.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-[#30483b]">{fam.name}</h4>
                      <p className="mt-1 text-xs text-[#8a8c83]">
                        Joined {new Date(fam.created_at).toLocaleDateString()} ·{" "}
                        {familyChildren.length} child(ren) registered
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/families/${fam.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-2 text-xs font-semibold text-[#30483b] transition hover:bg-[#eee7da]"
                      >
                        View Family
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-[#ddd5c8] p-8 text-center text-sm text-[#59655e]">
              No families have registered yet.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function AdminStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee7da] text-[#30483b]">
        {icon}
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6a45]">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-[#30483b]">{value}</p>
    </div>
  );
}