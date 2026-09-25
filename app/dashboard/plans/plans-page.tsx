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
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] transition hover:underline"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A7C7E7] text-[#A0522D]">
              <BookOpen className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                Homeschool Strategy
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#A0522D]">
                Learning Plans & Blueprints
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#A0522D]/80">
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
                  className="rounded-3xl border border-[#E8DCC4] bg-white p-7 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#E8DCC4] pb-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A7C7E7]/30 text-[#A0522D]">
                        <UserRound className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-[#A0522D]">
                          {child.first_name} {child.last_name || ""}
                        </h2>
                        <p className="text-xs text-[#A0522D]/70 mt-0.5">
                          Personalized Learning Plan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#77DD77]/20 border border-[#77DD77] px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                          <CheckCircle2 size={14} /> Blueprint Active
                        </span>
                      ) : isDraft ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A7C7E7]/30 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                          <Clock size={14} /> Blueprint Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF5E6] px-3.5 py-1.5 text-xs font-bold text-[#A0522D]/70 border border-[#E8DCC4]">
                          Not Created Yet
                        </span>
                      )}

                      <Link
                        href={`/dashboard/children/${child.id}/blueprint`}
                        className="rounded-xl bg-[#A0522D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#844223]"
                      >
                        {bp ? "View Blueprint →" : "Create Blueprint →"}
                      </Link>
                    </div>
                  </div>

                  {bp ? (
                    <div className="mt-6 grid gap-6 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
                          Core Summary
                        </p>
                        <p className="mt-2 text-xs leading-6 font-bold text-[#A0522D]">
                          {bpData.summary || "Custom tailored educational blueprint tailored around assessment outcomes and core milestone goals."}
                        </p>

                        {bpData.subjects && bpData.subjects.length > 0 && (
                          <div className="mt-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
                              Curriculum Direction
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {bpData.subjects.map((subj, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg border border-[#E8DCC4] bg-[#FDF5E6] px-3 py-1.5 text-xs font-bold text-[#A0522D]"
                                >
                                  {subj}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#FDF5E6] border border-[#E8DCC4] p-5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
                          Focus & Support
                        </p>
                        <div className="mt-3 space-y-3 text-xs leading-5 text-[#A0522D]/80">
                          <div>
                            <span className="font-bold text-[#A0522D]">Strengths: </span>
                            {bpData.strengths_focus || "Creative problem solving"}
                          </div>
                          <div>
                            <span className="font-bold text-[#A0522D]">Target Support: </span>
                            {bpData.challenges_addressed || "Custom learning support"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] p-6 text-center">
                      <p className="text-xs text-[#A0522D]/70">
                        No learning plan has been generated for {child.first_name} yet. Complete their assessment to create a custom blueprint.
                      </p>
                      <Link
                        href={`/dashboard/children/${child.id}/assessment`}
                        className="mt-3 inline-block text-xs font-bold text-[#A0522D] hover:underline"
                      >
                        Start Assessment for {child.first_name} →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="rounded-3xl border border-dashed border-[#E8DCC4] bg-white p-12 text-center">
              <p className="font-bold text-[#A0522D]">No Children Found</p>
              <p className="mt-2 text-xs text-[#A0522D]/70">
                Add your children to your family profile first to start generating learning plans.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}