import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

type AssessmentAnswers = {
  strengths?: string;
  interests?: string;
  learning_style?: string;
  motivation?: string;
  challenges?: string;
  academic_needs?: string;
  family_priorities?: string;
  academic_goals?: string;
  personal_goals?: string;
  staff_interpretation?: string;
  recommendations?: string;
  notes?: string;
};

export default async function AssessmentPage({ params }: PageProps) {
  const { id } = await params;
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

  if (!profile || !["admin", "staff"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: child, error: childError } = await supabase
    .from("children")
    .select("*")
    .eq("id", id)
    .single();

  if (childError || !child) {
    redirect("/admin");
  }

  const { data: family } = await supabase
    .from("families")
    .select("id, name")
    .eq("id", child.family_id)
    .single();

  const { data: childProfile } = await supabase
    .from("child_profiles")
    .select("*")
    .eq("child_id", child.id)
    .maybeSingle();

  const { data: assessment } = await supabase
    .from("assessments")
    .select("*")
    .eq("child_id", child.id)
    .maybeSingle();

  const answers: AssessmentAnswers = assessment?.answers ?? {};
  const profileData = childProfile?.profile_data ?? {};

  async function saveAssessment(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login");
    }

    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      !currentProfile ||
      !["admin", "staff"].includes(currentProfile.role)
    ) {
      redirect("/dashboard");
    }

    const status = String(formData.get("status") || "draft");

    const assessmentAnswers: AssessmentAnswers = {
      strengths: String(formData.get("strengths") || ""),
      interests: String(formData.get("interests") || ""),
      learning_style: String(formData.get("learning_style") || ""),
      motivation: String(formData.get("motivation") || ""),
      challenges: String(formData.get("challenges") || ""),
      academic_needs: String(formData.get("academic_needs") || ""),
      family_priorities: String(formData.get("family_priorities") || ""),
      academic_goals: String(formData.get("academic_goals") || ""),
      personal_goals: String(formData.get("personal_goals") || ""),
      staff_interpretation: String(
        formData.get("staff_interpretation") || ""
      ),
      recommendations: String(formData.get("recommendations") || ""),
      notes: String(formData.get("notes") || ""),
    };

    const now = new Date().toISOString();

    if (assessment) {
      await supabase
        .from("assessments")
        .update({
          answers: assessmentAnswers,
          status,
          submitted_at: status === "complete" ? now : null,
          updated_at: now,
        })
        .eq("id", assessment.id);
    } else {
      await supabase.from("assessments").insert({
        child_id: id,
        answers: assessmentAnswers,
        status,
        submitted_at: status === "complete" ? now : null,
        updated_at: now,
      });
    }

    revalidatePath(`/admin/children/${id}/assessment`);
    revalidatePath(`/admin/children/${id}`);
    revalidatePath("/admin");
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href={`/admin/children/${child.id}`}
            className="text-sm font-medium text-[#59655e] hover:text-[#30483b]"
          >
            ← Back to Child
          </Link>

          <div className="mt-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Beaver Den Staff
            </p>

            <h1 className="mt-2 text-4xl font-bold text-[#30483b]">
              Child Assessment
            </h1>

            <p className="mt-2 text-[#756d63]">
              {child.first_name} {child.last_name}
              {family ? ` · ${family.name}` : ""}
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
            Purpose
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
            Understand the child before building the homeschool
          </h2>

          <p className="mt-3 max-w-3xl leading-7 text-[#59655e]">
            This assessment is where Bria turns the child profile,
            conversations, family priorities, and professional judgment into
            a clear picture of what this child needs from their homeschool.
          </p>
        </div>

        <form action={saveAssessment} className="space-y-6">
          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
                Section 1
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
                The Child
              </h2>

              <p className="mt-2 text-[#756d63]">
                Start with what we know about this child.
              </p>
            </div>

            <div className="space-y-6">
              <AssessmentField
                name="strengths"
                label="Strengths"
                defaultValue={answers.strengths || profileData.strengths || ""}
                placeholder="What does this child do well? What comes naturally to them?"
              />

              <AssessmentField
                name="interests"
                label="Interests"
                defaultValue={
                  answers.interests || profileData.interests || ""
                }
                placeholder="What subjects, activities, hobbies, topics, or experiences genuinely interest them?"
              />

              <AssessmentField
                name="learning_style"
                label="How This Child Learns Best"
                defaultValue={
                  answers.learning_style ||
                  profileData.learning_preferences ||
                  ""
                }
                placeholder="Describe the environments, approaches, activities, or teaching methods that seem to work best."
              />

              <AssessmentField
                name="motivation"
                label="Motivation"
                defaultValue={answers.motivation || ""}
                placeholder="What gets this child interested, engaged, curious, or willing to keep going?"
              />

              <AssessmentField
                name="challenges"
                label="Challenges & Resistance"
                defaultValue={
                  answers.challenges || profileData.challenges || ""
                }
                placeholder="Where does this child struggle, shut down, become frustrated, avoid work, or need additional support?"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
                Section 2
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
                Academic Picture
              </h2>

              <p className="mt-2 text-[#756d63]">
                Capture where the child is now and where support may be needed.
              </p>
            </div>

            <div className="space-y-6">
              <AssessmentField
                name="academic_needs"
                label="Academic Needs"
                defaultValue={answers.academic_needs || ""}
                placeholder="What academic areas need attention? Include strengths, gaps, priorities, or concerns."
              />

              <AssessmentField
                name="academic_goals"
                label="Academic Goals"
                defaultValue={
                  answers.academic_goals || profileData.goals || ""
                }
                placeholder="What should this child ideally accomplish or make progress toward this year?"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
                Section 3
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
                Family Priorities
              </h2>

              <p className="mt-2 text-[#756d63]">
                The homeschool has to work for the entire family, not just the
                student.
              </p>
            </div>

            <div className="space-y-6">
              <AssessmentField
                name="family_priorities"
                label="Family Priorities"
                defaultValue={answers.family_priorities || ""}
                placeholder="What matters most to this family? Consider schedule, structure, flexibility, workload, confidence, resources, and family life."
              />

              <AssessmentField
                name="personal_goals"
                label="Personal & Family Goals"
                defaultValue={answers.personal_goals || ""}
                placeholder="What does the family want homeschooling to make possible beyond academics?"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
                Section 4
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
                Staff Interpretation
              </h2>

              <p className="mt-2 text-[#756d63]">
                This is the most important part of the assessment. Turn the
                information into professional judgment that can guide the
                blueprint.
              </p>
            </div>

            <div className="space-y-6">
              <AssessmentField
                name="staff_interpretation"
                label="What We Believe This Child Needs"
                defaultValue={answers.staff_interpretation || ""}
                placeholder="Based on the profile, conversations, and assessment, what kind of homeschool environment is likely to serve this child best?"
                rows={6}
              />

              <AssessmentField
                name="recommendations"
                label="Initial Recommendations"
                defaultValue={answers.recommendations || ""}
                placeholder="What approaches, structures, curriculum characteristics, routines, or learning opportunities should the blueprint consider?"
                rows={6}
              />

              <AssessmentField
                name="notes"
                label="Additional Staff Notes"
                defaultValue={answers.notes || ""}
                placeholder="Anything important that does not fit elsewhere in the assessment."
                rows={5}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#30483b]">
                Assessment Status
              </h2>

              <p className="mt-2 text-[#756d63]">
                Save as a draft while you're working. Mark complete when the
                assessment is ready to feed into the homeschool blueprint.
              </p>
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Status
              </label>

              <select
                id="status"
                name="status"
                defaultValue={assessment?.status || "draft"}
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              >
                <option value="draft">Draft</option>
                <option value="in_progress">In Progress</option>
                <option value="complete">Complete</option>
              </select>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[#eee8de] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={`/admin/children/${child.id}`}
                className="text-sm font-semibold text-[#59655e] hover:text-[#30483b]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="rounded-xl bg-[#30483b] px-6 py-3 font-semibold text-white transition hover:bg-[#24352d]"
              >
                Save Assessment
              </button>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}

function AssessmentField({
  name,
  label,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  name: string;
  label: string;
  defaultValue: string;
  placeholder: string;
  rows?: number;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-[#30483b]"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
      />
    </div>
  );
}
