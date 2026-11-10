
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  ClipboardList,
  UserRound,
  CheckCircle2,
  Clock,
} from "lucide-react";

type AssessmentAnswers = {
  learning_style?: string;
  math_level?: string;
  reading_level?: string;
  challenges?: string;
  notes?: string;
};

export default async function AssessmentsOverviewPage() {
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
    .select("id, first_name, last_name")
    .eq("family_id", membership.family_id)
    .order("first_name", { ascending: true });

  const childrenList = children || [];
  const childIds = childrenList.map((child) => child.id);

  const { data: assessments } =
    childIds.length > 0
      ? await supabase
          .from("assessments")
          .select("id, child_id, status, answers, submitted_at, updated_at")
          .in("child_id", childIds)
      : { data: [] };

  const assessmentList = assessments || [];

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0e7d8] text-[#8a6a45]">
              <ClipboardList className="h-7 w-7" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Evaluation & Strengths
              </p>

              <h1 className="font-display text-3xl font-bold tracking-tight text-[#24352d]">
                Learning Assessments
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-base leading-7 text-[#756d63]">
            Track child learning styles, academic goals, and submitted
            evaluation forms across your family.
          </p>
        </section>

        {/* Assessments List */}
        <section className="mt-8 space-y-6">
          {childrenList.length > 0 ? (
            childrenList.map((child) => {
              const asm = assessmentList.find(
                (assessment) => assessment.child_id === child.id
              );

              const asmData =
                (asm?.answers as AssessmentAnswers | null) ?? {};

              const isSubmitted =
                asm?.status === "submitted" || asm?.status === "complete";

              const isDraft =
                asm?.status === "draft" || asm?.status === "in_progress";

              return (
                <div
                  key={child.id}
                  className="rounded-3xl border border-[#ddd5c8] bg-white p-7 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 border-b border-[#eee8de] pb-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0e7d8] text-[#8a6a45]">
                        <UserRound className="h-6 w-6" />
                      </div>

                      <div>
                        <h2 className="font-display text-xl font-bold text-[#30483b]">
                          {child.first_name} {child.last_name || ""}
                        </h2>

                        <p className="mt-0.5 text-xs text-[#756d63]">
                          Child Assessment Status
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      {isSubmitted ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b8c9bd] bg-[#edf3ee] px-3.5 py-1.5 text-xs font-semibold text-[#30483b]">
                          <CheckCircle2 size={14} />
                          Assessment Complete
                        </span>
                      ) : isDraft ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee7da] px-3.5 py-1.5 text-xs font-semibold text-[#8a6a45]">
                          <Clock size={14} />
                          In Progress
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0eee9] px-3.5 py-1.5 text-xs font-semibold text-[#59655e]">
                          Not Started
                        </span>
                      )}

                      <Link
                        href={`/dashboard/children/${child.id}/assessment`}
                        className="rounded-xl bg-[#30483b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                      >
                        {asm ? "Open Assessment →" : "Start Assessment →"}
                      </Link>
                    </div>
                  </div>

                  {asm ? (
                    <div className="mt-6 grid gap-6 md:grid-cols-3">
                      <div className="rounded-2xl border border-[#e6dfd4] bg-[#fcfaf7] p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                          Learning Style
                        </p>

                        <p className="mt-2 text-sm font-medium text-[#30483b]">
                          {asmData.learning_style || "Not provided"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#e6dfd4] bg-[#fcfaf7] p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                          Math Level
                        </p>

                        <p className="mt-2 text-sm text-[#59655e]">
                          {asmData.math_level || "Not provided"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#e6dfd4] bg-[#fcfaf7] p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                          Reading Level
                        </p>

                        <p className="mt-2 text-sm text-[#59655e]">
                          {asmData.reading_level || "Not provided"}
                        </p>
                      </div>

                      {(asmData.challenges || asmData.notes) && (
                        <div className="md:col-span-3 rounded-2xl border border-[#e6dfd4] bg-[#fcfaf7] p-5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
                            Additional Information
                          </p>

                          {asmData.challenges && (
                            <p className="mt-2 text-sm text-[#59655e]">
                              <span className="font-semibold text-[#30483b]">
                                Challenges:
                              </span>{" "}
                              {asmData.challenges}
                            </p>
                          )}

                          {asmData.notes && (
                            <p className="mt-2 text-sm text-[#59655e]">
                              <span className="font-semibold text-[#30483b]">
                                Notes:
                              </span>{" "}
                              {asmData.notes}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="md:col-span-3">
                        <p className="text-xs text-[#756d63]">
                          Last updated:{" "}
                          {asm.updated_at
                            ? new Date(asm.updated_at).toLocaleDateString()
                            : asm.submitted_at
                              ? new Date(asm.submitted_at).toLocaleDateString()
                              : "Recently"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#ddd5c8] bg-[#fcfaf7] p-6 text-center">
                      <p className="text-sm text-[#756d63]">
                        No assessment data recorded for {child.first_name} yet.
                        Fill out the assessment to identify learning styles,
                        academic levels, and educational needs.
                      </p>

                      <Link
                        href={`/dashboard/children/${child.id}/assessment`}
                        className="mt-4 inline-block text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                      >
                        Begin {child.first_name}&apos;s Assessment →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="rounded-3xl border border-dashed border-[#ddd5c8] bg-white p-12 text-center">
              <p className="font-display font-semibold text-[#30483b]">
                No Children Found
              </p>

              <p className="mt-2 text-sm text-[#756d63]">
                Add your children to your family profile first to begin
                assessments.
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
