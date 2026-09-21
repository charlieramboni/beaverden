import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AssessmentPage({ params }: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) {
    redirect("/homeschool/family-setup");
  }

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("id", id)
    .eq("family_id", membership.family_id)
    .maybeSingle();

  if (!child) {
    notFound();
  }

  const { data: assessment } = await supabase
    .from("assessments")
    .select("id, status, assessment_data")
    .eq("child_id", child.id)
    .maybeSingle();

  const assessmentData =
    (assessment?.assessment_data as Record<string, string>) ?? {};

  async function saveAssessmentAndGenerateBlueprint(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const updatedData = {
      learning_style: String(formData.get("learning_style") || ""),
      math_level: String(formData.get("math_level") || ""),
      reading_level: String(formData.get("reading_level") || ""),
      challenges: String(formData.get("challenges") || ""),
      notes: String(formData.get("notes") || ""),
    };

    if (assessment) {
      await supabase
        .from("assessments")
        .update({
          assessment_data: updatedData,
          status: "submitted",
          updated_at: new Date().toISOString(),
        })
        .eq("id", assessment.id);
    } else {
      await supabase.from("assessments").insert({
        child_id: id,
        assessment_data: updatedData,
        status: "submitted",
      });
    }

    const { data: childProfile } = await supabase
      .from("child_profiles")
      .select("profile_data")
      .eq("child_id", id)
      .maybeSingle();

    const profileData =
      (childProfile?.profile_data as Record<string, string>) || {};

    // Safely extract first_name inside the server action scope
    const firstName = child?.first_name || "Child";

    const generatedBlueprint = {
      summary: `Tailored educational blueprint for ${firstName}, emphasizing ${
        updatedData.learning_style || "visual and practical"
      } learning methodologies.`,
      subjects: [
        `Mathematics: Target level - ${
          updatedData.math_level || "Grade appropriate standard"
        }`,
        `Language Arts & Reading: ${
          updatedData.reading_level || "Independent reading and literacy focus"
        }`,
        `Science & Discovery: Applied concepts through ${
          profileData.interests || "hands-on projects"
        }`,
        `Social Studies: Custom themes aligned with key goals`,
      ],
      strengths_focus:
        profileData.strengths || "Creative problem solving and critical thinking",
      challenges_addressed:
        updatedData.challenges || "Targeted support for identified subject hurdles",
      notes: updatedData.notes || "",
    };

    const { data: existingBlueprint } = await supabase
      .from("blueprints")
      .select("id")
      .eq("child_id", id)
      .maybeSingle();

    if (existingBlueprint) {
      await supabase
        .from("blueprints")
        .update({
          blueprint_data: generatedBlueprint,
          status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingBlueprint.id);
    } else {
      await supabase.from("blueprints").insert({
        child_id: id,
        blueprint_data: generatedBlueprint,
        status: "active",
      });
    }

    revalidatePath(`/dashboard/children/${id}`);
    revalidatePath(`/dashboard/children/${id}/assessment`);
    revalidatePath(`/dashboard/children/${id}/blueprint`);

    redirect(`/dashboard/children/${id}/blueprint`);
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/dashboard/children/${child.id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {child.first_name}&apos;s Profile
        </Link>

        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b]">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Homeschool Assessment
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[#24352d]">
                Assessment for {child.first_name}
              </h1>
            </div>
          </div>
          <p className="mt-3 text-base leading-7 text-[#756d63]">
            Fill out this evaluation to generate a tailored educational blueprint aligned with {child.first_name}&apos;s current capabilities and goals.
          </p>
        </section>

        <form action={saveAssessmentAndGenerateBlueprint} className="mt-8 space-y-6">
          <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm space-y-6">
            <div>
              <label htmlFor="learning_style" className="mb-2 block text-sm font-semibold text-[#24352d]">
                Primary Learning Style
              </label>
              <select
                id="learning_style"
                name="learning_style"
                defaultValue={assessmentData.learning_style || "visual"}
                className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
              >
                <option value="visual">Visual (Learns best with pictures, diagrams, spatial understanding)</option>
                <option value="auditory">Auditory (Learns best by listening and discussion)</option>
                <option value="kinesthetic">Kinesthetic (Learns best through physical hands-on activities)</option>
                <option value="reading_writing">Reading/Writing (Learns best through reading and written words)</option>
              </select>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="math_level" className="mb-2 block text-sm font-semibold text-[#24352d]">
                  Math Proficiency Level
                </label>
                <input
                  id="math_level"
                  type="text"
                  name="math_level"
                  defaultValue={assessmentData.math_level || ""}
                  placeholder="e.g. Grade 3 / Early Multiplication"
                  className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                />
              </div>

              <div>
                <label htmlFor="reading_level" className="mb-2 block text-sm font-semibold text-[#24352d]">
                  Reading/Language Proficiency Level
                </label>
                <input
                  id="reading_level"
                  type="text"
                  name="reading_level"
                  defaultValue={assessmentData.reading_level || ""}
                  placeholder="e.g. Independent Chapter Books"
                  className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="challenges" className="mb-2 block text-sm font-semibold text-[#24352d]">
                Current Educational Challenges
              </label>
              <textarea
                id="challenges"
                name="challenges"
                rows={3}
                defaultValue={assessmentData.challenges || ""}
                placeholder={`Any subjects, topics, or focus areas ${child.first_name} currently struggles with?`}
                className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
              />
            </div>

            <div>
              <label htmlFor="notes" className="mb-2 block text-sm font-semibold text-[#24352d]">
                Additional Notes & Preferences
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                defaultValue={assessmentData.notes || ""}
                placeholder="Include any specific topics, interests, or teaching methodologies you want emphasized."
                className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
              />
            </div>

            <div className="flex items-center justify-between pt-4">
              {assessment?.status === "submitted" ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30483b]">
                  <CheckCircle2 className="h-4 w-4" /> Assessment Saved
                </span>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className="rounded-xl bg-[#30483b] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
              >
                Save & Generate Blueprint →
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}