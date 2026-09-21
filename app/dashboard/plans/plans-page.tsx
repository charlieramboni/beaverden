import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  BookOpen,
  UserRound,
  CheckCircle2,
  Clock,
} from "lucide-react";

type BlueprintData = {
  summary?: string;
  subjects?: string[];
  strengths_focus?: string;
  challenges_addressed?: string;
  notes?: string;
};

export default async function LearningPlansPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) {
    redirect("/homeschool/family-setup");
  }

  const { data: children } = await supabase
    .from("children")
    .select("id, first_name, last_name, date_of_birth")
    .eq("family_id", membership.family_id)
    .order("first_name", { ascending: true });

  const childrenList = children || [];
  const childIds = childrenList.map((c) => c.id);

  const { data: blueprints } = childIds.length > 0
    ? await supabase
        .from("blueprints")
        .select("id, child_id, status, blueprint_data, blueprint, updated_at")
        .in("child_id", childIds)
    : { data: [] };

  const blueprintList = blueprints || [];

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b]">
              <BookOpen className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Homeschool Strategy
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[#24352d]">
                Learning Plans & Blueprints
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#756d63]">
            Review, update, and track personalized educational blueprints for all children in your family.
          </p>
        </section>

        {/* Cards Grid */}
        <section className="mt-8 space-y-6">
          {childrenList.length > 0 ? (
            childrenList.map((child) => {
              const bp = blueprintList.find((b) => b.child_id === child.id);
              const bpData = (bp?.blueprint_data || bp?.blueprint || {}) as BlueprintData;
              const isActive = bp?.status === "active";
              const isDraft = bp?.status === "draft";

              return (
                <div
                  key={child.id}
                  className="rounded-3xl border border-[#ddd5c8] bg-white p-7 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#eee8de] pb-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dfe9e2] text-[#30483b]">
                        <UserRound className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-[#30483b]">
                          {child.first_name} {child.last_name || ""}
                        </h2>
                        <p className="text-xs text-[#756d63] mt-0.5">
                          Personalized Learning Plan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3ee] px-3.5 py-1.5 text-xs font-semibold text-[#30483b] border border-[#b8c9bd]">
                          <CheckCircle2 size={14} /> Blueprint Active
                        </span>
                      ) : isDraft ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee7da] px-3.5 py-1.5 text-xs font-semibold text-[#8a6a45]">
                          <Clock size={14} /> Blueprint Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0eee9] px-3.5 py-1.5 text-xs font-semibold text-[#59655e]">
                          Not Created Yet
                        </span>
                      )}

                      <Link
                        href={`/dashboard/children/${child.id}/blueprint`}
                        className="rounded-xl bg-[#30483b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                      >
                        {bp ? "View Blueprint →" : "Create Blueprint →"}
                      </Link>
                    </div>
                  </div>

                  {bp ? (
                    <div className="mt-6 grid gap-6 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                          Core Summary
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#59655e]">
                          {bpData.summary || "Custom tailored educational blueprint tailored around assessment outcomes and core milestone goals."}
                        </p>

                        {bpData.subjects && bpData.subjects.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                              Curriculum Direction
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {bpData.subjects.map((subj, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg border border-[#e6dfd4] bg-[#fcfaf7] px-3 py-1.5 text-xs font-medium text-[#24352d]"
                                >
                                  {subj}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#fcfaf7] border border-[#e6dfd4] p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                          Focus & Support
                        </p>
                        <div className="mt-3 space-y-3 text-xs leading-5 text-[#59655e]">
                          <div>
                            <span className="font-semibold text-[#30483b]">Strengths: </span>
                            {bpData.strengths_focus || "Creative problem solving"}
                          </div>
                          <div>
                            <span className="font-semibold text-[#30483b]">Target Support: </span>
                            {bpData.challenges_addressed || "Custom learning support"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#ddd5c8] bg-[#fcfaf7] p-6 text-center">
                      <p className="text-sm text-[#756d63]">
                        No learning plan has been generated for {child.first_name} yet. Complete their assessment to create a custom blueprint.
                      </p>
                      <Link
                        href={`/dashboard/children/${child.id}/assessment`}
                        className="mt-4 inline-block text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                      >
                        Start Assessment for {child.first_name} →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="rounded-3xl border border-dashed border-[#ddd5c8] bg-white p-12 text-center">
              <p className="font-semibold text-[#30483b]">No Children Found</p>
              <p className="mt-2 text-sm text-[#756d63]">
                Add your children to your family profile first to start generating learning plans.
              </p>
              <Link
                href="/dashboard/children"
                className="mt-6 inline-block rounded-xl bg-[#30483b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24352d]"
              >
                Go to Children Management →
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
