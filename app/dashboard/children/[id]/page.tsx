import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Sparkles,
} from "lucide-react";

export default async function ChildDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch child profile
  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name, date_of_birth, family_id")
    .eq("id", params.id)
    .single();

  if (!child) {
    redirect("/dashboard");
  }

  // Fetch assessment & blueprint status for this child
  const [{ data: assessment }, { data: blueprint }] = await Promise.all([
    supabase
      .from("assessments")
      .select("*")
      .eq("child_id", child.id)
      .maybeSingle(),
    supabase
      .from("blueprints")
      .select("*")
      .eq("child_id", child.id)
      .maybeSingle(),
  ]);

  const asmData = (assessment?.assessment_data || assessment?.answers || {}) as Record<
    string,
    any
  >;
  const bpData = (blueprint?.blueprint_data || blueprint?.blueprint || {}) as Record<
    string,
    any
  >;

  const isAssessmentComplete =
    assessment?.status === "submitted" || assessment?.status === "complete";
  const isBlueprintActive = blueprint?.status === "active";

  return (
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Child Header Card */}
        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E8DCC4] pb-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A7C7E7] text-[#A0522D]">
                <GraduationCap size={28} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                  Student Profile
                </p>
                <h1 className="text-3xl font-extrabold text-[#A0522D]">
                  {child.first_name} {child.last_name || ""}
                </h1>
                {child.date_of_birth && (
                  <p className="mt-1 text-xs text-[#A0522D]/70">
                    Born: {new Date(child.date_of_birth).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAssessmentComplete ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#77DD77] bg-[#77DD77]/20 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                  <CheckCircle2 size={14} /> Assessment Complete
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF5E6] border border-[#E8DCC4] px-3.5 py-1.5 text-xs font-bold text-[#A0522D]/70">
                  <Clock size={14} /> Assessment Needed
                </span>
              )}

              {isBlueprintActive && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A7C7E7]/30 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                  <CheckCircle2 size={14} /> Blueprint Active
                </span>
              )}
            </div>
          </div>

          {/* Quick Nav Links for Child */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Link
              href={`/dashboard/children/${child.id}/assessment`}
              className="group flex items-center justify-between rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5 transition hover:bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#A0522D] shadow-sm">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#A0522D]">
                    Learning Assessment
                  </h3>
                  <p className="text-[11px] text-[#A0522D]/70">
                    {isAssessmentComplete ? "View or edit responses" : "Start evaluation form"}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#A0522D] group-hover:underline">
                →
              </span>
            </Link>

            <Link
              href={`/dashboard/children/${child.id}/blueprint`}
              className="group flex items-center justify-between rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5 transition hover:bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#A0522D] shadow-sm">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#A0522D]">
                    Educational Blueprint
                  </h3>
                  <p className="text-[11px] text-[#A0522D]/70">
                    {isBlueprintActive ? "View active plan" : "Check blueprint status"}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#A0522D] group-hover:underline">
                →
              </span>
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="mt-8 space-y-6">
            {/* Assessment Highlights */}
            {assessment ? (
              <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                  Assessment Highlights
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#A0522D]/70 uppercase">
                      Learning Style
                    </span>
                    <p className="mt-1 text-xs font-bold text-[#A0522D]">
                      {asmData.learning_style || "Visual"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#A0522D]/70 uppercase">
                      Strengths
                    </span>
                    <p className="mt-1 text-xs font-bold text-[#A0522D]">
                      {asmData.strengths || "Creative thinking"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#A0522D]/70 uppercase">
                      Best Time
                    </span>
                    <p className="mt-1 text-xs font-bold text-[#A0522D]">
                      {asmData.daily_rhythm || "Morning Focused"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] p-6 text-center">
                <p className="text-xs text-[#A0522D]/70">
                  No assessment has been completed for {child.first_name} yet.
                </p>
                <Link
                  href={`/dashboard/children/${child.id}/assessment`}
                  className="mt-3 inline-block text-xs font-bold text-[#A0522D] hover:underline"
                >
                  Start Assessment Now →
                </Link>
              </div>
            )}

            {/* Blueprint Highlights */}
            {blueprint && isBlueprintActive ? (
              <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                  Active Blueprint Summary
                </p>
                <p className="mt-2 text-xs leading-6 font-bold text-[#A0522D]">
                  {bpData.summary || "Custom learning plan active."}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] p-6 text-center">
                <Sparkles className="mx-auto h-6 w-6 text-[#FFD700]" />
                <p className="mt-2 text-xs font-bold text-[#A0522D]">
                  Blueprint Preparation
                </p>
                <p className="mt-1 text-[11px] text-[#A0522D]/70">
                  Complete the assessment to help Bria craft {child.first_name}'s custom blueprint.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
