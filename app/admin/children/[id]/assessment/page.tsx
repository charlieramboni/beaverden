
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

type AssessmentAnswers = {
  learning_style?: string;
  math_level?: string;
  reading_level?: string;
  challenges?: string;
  notes?: string;
};

export default async function AdminChildAssessmentPage({
  params,
}: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin" && profile?.role !== "staff") {
    redirect("/dashboard");
  }

  const { id } = await params;

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name, family_id")
    .eq("id", id)
    .maybeSingle();

  if (!child) {
    notFound();
  }

  const { data: assessment } = await supabase
    .from("assessments")
    .select("id, answers, status, submitted_at")
    .eq("child_id", child.id)
    .maybeSingle();

  const assessmentData = (
    (assessment?.answers ?? {}) as AssessmentAnswers
  );

  return (
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href={`/admin/children/${child.id}`}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to {child.first_name}&apos;s Admin Profile
        </Link>

        <section className="space-y-6 rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A0522D]/10 text-[#A0522D]">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold text-[#A0522D]">
                Assessment Responses for {child.first_name}
              </h1>
              <p className="text-xs text-[#59655e]">
                Submitted assessment data from parents.
              </p>
              {assessment?.status && (
                <p className="mt-1 text-xs capitalize text-[#59655e]">
                  Status: {assessment.status.replaceAll("_", " ")}
                </p>
              )}
            </div>
          </div>

          {assessment ? (
            <div className="space-y-4 text-xs">
              <div className="space-y-2 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-5">
                <p className="font-bold text-[#A0522D]">
                  Primary Learning Style
                </p>
                <p className="capitalize text-[#24352d]">
                  {assessmentData.learning_style || "Not specified"}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-5">
                  <p className="font-bold text-[#A0522D]">
                    Math Proficiency Level
                  </p>
                  <p className="text-[#24352d]">
                    {assessmentData.math_level || "Not specified"}
                  </p>
                </div>

                <div className="space-y-2 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-5">
                  <p className="font-bold text-[#A0522D]">
                    Reading / Language Level
                  </p>
                  <p className="text-[#24352d]">
                    {assessmentData.reading_level || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-5">
                <p className="font-bold text-[#A0522D]">
                  Current Educational Challenges
                </p>
                <p className="leading-relaxed text-[#24352d]">
                  {assessmentData.challenges || "None noted"}
                </p>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-5">
                <p className="font-bold text-[#A0522D]">
                  Additional Parent Notes
                </p>
                <p className="leading-relaxed text-[#24352d]">
                  {assessmentData.notes || "None noted"}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs italic text-[#59655e]">
              No assessment submitted for this child yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
