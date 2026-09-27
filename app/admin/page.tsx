export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  MessageCircle,
  Star,
  Users,
} from "lucide-react";

type Family = { id: string; name: string; created_at: string };
type Child = { id: string; family_id: string; first_name: string; last_name: string | null };
type Assessment = { id: string; child_id: string; status: string };
type Blueprint = { id: string; child_id: string; status: string };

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
    user.email?.split("@")[0] ||
    "Staff";

  const [
    { data: families },
    { data: children },
    { data: assessments },
    { data: blueprints },
    { data: communityPosts },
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
    supabase.from("community_posts").select("id"),
  ]);

  const familyList: Family[] = families || [];
  const childList: Child[] = children || [];
  const assessmentList: Assessment[] = assessments || [];
  const blueprintList: Blueprint[] = blueprints || [];

  const completedAssessments = assessmentList.filter(
    (assessment) => assessment.status === "submitted" || assessment.status === "complete"
  ).length;

  const completedBlueprints = blueprintList.filter(
    (blueprint) => blueprint.status === "active"
  ).length;

  const needsAttention = childList.filter((child) => {
    const assessment = assessmentList.find((item) => item.child_id === child.id);
    const blueprint = blueprintList.find((item) => item.child_id === child.id);

    return (
      !assessment ||
      (assessment.status !== "submitted" && assessment.status !== "complete") ||
      !blueprint ||
      blueprint.status !== "active"
    );
  }).length;

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#A0522D]">
      <header className="border-b border-[#E8DCC4] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#A0522D]">
              The Beaver Den Admin
            </h1>
            <p className="text-xs text-[#A0522D]/70">Staff & Creator Workspace</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-[#A0522D]/80">
              {displayName} ({role})
            </span>
            <Link
              href="/dashboard"
              className="rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#A0522D] transition hover:bg-[#A0522D] hover:text-white"
            >
              Parent View →
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#FFD700]">
            Overview
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#A0522D]">
            Welcome back, {displayName}.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#A0522D]/80">
            Manage homeschool families, complete student assessments, build blueprints, publish journal articles, curate Amazon Finds, and moderate community discussions.
          </p>
        </div>

        {/* Dashboard Stats */}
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

        {/* Attention Banner */}
        {needsAttention > 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                  Needs Attention
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
                  {needsAttention}{" "}
                  {needsAttention === 1 ? "child needs" : "children need"}{" "}
                  work
                </h3>
                <p className="mt-1 text-xs text-[#A0522D]/70">
                  Open a child in the directory below to review their assessment or blueprint progress.
                </p>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#A0522D] text-[#FFD700]">
                <ClipboardList size={22} />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-[#E8DCC4] bg-[#77DD77]/20 p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A0522D] text-white">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="font-bold text-[#A0522D]">
                  Everything is up to date
                </p>
                <p className="mt-1 text-xs text-[#A0522D]/80">
                  Every child currently has a completed assessment and blueprint.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Management Action Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Link
            href="/admin/journal"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <BookOpen size={22} />
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
              Content Publishing
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
              Manage Journal →
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">
              Draft stories, publish "This Week in the Den" entries, and edit featured articles for the Journal.
            </p>
          </Link>

          <Link
            href="/admin/finds"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <Star size={22} fill="currentColor" />
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
              Affiliate Curation
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
              Manage Amazon Finds →
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">
              Upload Amazon affiliate links, add product details, select category pillars, and publish to Finds.
            </p>
          </Link>

          <Link
            href="/admin/community"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <MessageCircle size={22} />
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
              Community & Newsletter
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
              Manage Community →
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">
              Moderate discussions ({communityPosts?.length || 0}) and view newsletter email subscribers.
            </p>
          </Link>
        </div>

        {/* Directory Listing */}
        <div className="mt-10 rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm">
          <div className="border-b border-[#E8DCC4] pb-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
              Family Workspace
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
              Homeschool Families ({familyList.length})
            </h3>
            <p className="mt-1 text-xs text-[#A0522D]/70">
              Select a family or child to jump directly into their profile, assessment, or blueprint.
            </p>
          </div>

          {familyList.length > 0 ? (
            <div className="divide-y divide-[#E8DCC4]">
              {familyList.map((family) => {
                const familyChildren = childList.filter(
                  (child) => child.family_id === family.id
                );

                return (
                  <div key={family.id} className="py-6">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                          <Users size={21} />
                        </div>

                        <div>
                          <Link
                            href={`/admin/families/${family.id}`}
                            className="font-bold text-[#A0522D] hover:underline"
                          >
                            {family.name}
                          </Link>

                          <p className="mt-1 text-xs text-[#A0522D]/70">
                            Joined {new Date(family.created_at).toLocaleDateString()} ·{" "}
                            {familyChildren.length === 0
                              ? "No children added"
                              : `${familyChildren.length} ${
                                  familyChildren.length === 1
                                    ? "child"
                                    : "children"
                                }`}
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/admin/families/${family.id}`}
                        className="flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
                      >
                        View Family
                        <ArrowRight size={16} />
                      </Link>
                    </div>

                    {familyChildren.length > 0 ? (
                      <div className="space-y-3">
                        {familyChildren.map((child) => {
                          const assessment = assessmentList.find(
                            (item) => item.child_id === child.id
                          );

                          const blueprint = blueprintList.find(
                            (item) => item.child_id === child.id
                          );

                          const assessmentComplete =
                            assessment?.status === "submitted" || assessment?.status === "complete";

                          const blueprintComplete =
                            blueprint?.status === "active";

                          let statusLabel = "Needs Assessment";
                          let statusClass = "bg-[#FDF5E6] text-[#A0522D] border border-[#E8DCC4]";

                          if (assessmentComplete && !blueprintComplete) {
                            statusLabel = "Blueprint Needed";
                            statusClass = "bg-[#A7C7E7]/30 text-[#A0522D]";
                          }

                          if (assessmentComplete && blueprintComplete) {
                            statusLabel = "Complete";
                            statusClass = "bg-[#77DD77]/30 text-[#A0522D]";
                          }

                          return (
                            <Link
                              key={child.id}
                              href={`/admin/families/${family.id}`}
                              className="group flex flex-col gap-4 rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-5 py-4 transition hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#A0522D] shadow-sm">
                                  <GraduationCap size={19} />
                                </div>

                                <div>
                                  <p className="font-bold text-[#A0522D]">
                                    {child.first_name}{" "}
                                    {child.last_name || ""}
                                  </p>

                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <span
                                      className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${statusClass}`}
                                    >
                                      {statusLabel}
                                    </span>

                                    {assessmentComplete && (
                                      <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-bold text-[#A0522D]/70">
                                        Assessment complete
                                      </span>
                                    )}

                                    {blueprintComplete && (
                                      <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-bold text-[#A0522D]/70">
                                        Blueprint complete
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-xs font-bold text-[#A0522D]">
                                View Profile
                                <ArrowRight
                                  size={16}
                                  className="transition group-hover:translate-x-0.5"
                                />
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] px-5 py-6 text-xs text-[#A0522D]/70">
                        This family has not added any children yet.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                <Users size={23} />
              </div>

              <h4 className="mt-4 font-bold text-[#A0522D]">
                No families registered yet
              </h4>

              <p className="mx-auto mt-2 max-w-md text-xs text-[#A0522D]/70">
                Families will appear here once parents begin setting up their Beaver Den accounts.
              </p>
            </div>
          )}
        </div>

        {/* Workflow Component */}
        <div className="mt-8 rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
            Beaver Den Workflow
          </p>

          <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
            Family → Child → Assessment → Blueprint
          </h3>

          <p className="mt-2 max-w-3xl text-xs leading-6 text-[#A0522D]/80">
            Work through each family and child from this dashboard. Open a family to manage profiles, evaluate assessments, and build personalized homeschool blueprints.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <WorkflowStep number="1" label="Family" />
            <WorkflowStep number="2" label="Child" />
            <WorkflowStep number="3" label="Assessment" />
            <WorkflowStep number="4" label="Blueprint" />
          </div>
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
    <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
        {icon}
      </div>
      <p className="mt-5 text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-[#A0522D]">{value}</p>
    </div>
  );
}

function WorkflowStep({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#A0522D] text-xs font-bold text-white">
        {number}
      </div>
      <span className="text-xs font-bold text-[#A0522D]">{label}</span>
    </div>
  );
}