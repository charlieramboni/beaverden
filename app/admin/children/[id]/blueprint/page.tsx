import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

type BlueprintData = {
  homeschool_approach: string;
  learning_environment: string;
  academic_structure: string;
  curriculum_direction: string;
  daily_rhythm: string;
  weekly_rhythm: string;
  child_strategies: string;
  academic_goals: string;
  family_considerations: string;
  flexibility_adaptation: string;
  staff_recommendations: string;
};

type AssessmentAnswers = {
  academic_needs?: string;
  recommendations?: string;
  staff_interpretation?: string;
  academic_goals?: string;
  family_priorities?: string;
};

export default async function BlueprintPage({ params }: PageProps) {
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
    .select("role")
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

  const { data: assessment } = await supabase
    .from("assessments")
    .select("*")
    .eq("child_id", id)
    .maybeSingle();

  const { data: existingBlueprint, error: blueprintError } =
    await supabase
      .from("blueprints")
      .select("*")
      .eq("child_id", id)
      .maybeSingle();

  if (blueprintError) {
    throw new Error(
      `Unable to load blueprint: ${blueprintError.message}`
    );
  }

  const existingData: Partial<BlueprintData> =
    existingBlueprint?.blueprint ?? {};

  const assessmentAnswers: AssessmentAnswers =
    assessment?.answers ?? {};

  async function saveBlueprint(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login");
    }

    const { data: currentProfile, error: currentProfileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (
      currentProfileError ||
      !currentProfile ||
      !["admin", "staff"].includes(currentProfile.role)
    ) {
      redirect("/dashboard");
    }

    const submittedStatus = String(
      formData.get("status") || "draft"
    );

    const statusMap: Record<string, "draft" | "active" | "archived"> = {
      draft: "draft",
      active: "active",
      archived: "archived",
    };

    const status = statusMap[submittedStatus];

    if (!status) {
      throw new Error(
        `Invalid blueprint status submitted: ${submittedStatus}`
      );
    }

    const blueprintData: BlueprintData = {
      homeschool_approach: String(
        formData.get("homeschool_approach") || ""
      ),
      learning_environment: String(
        formData.get("learning_environment") || ""
      ),
      academic_structure: String(
        formData.get("academic_structure") || ""
      ),
      curriculum_direction: String(
        formData.get("curriculum_direction") || ""
      ),
      daily_rhythm: String(formData.get("daily_rhythm") || ""),
      weekly_rhythm: String(formData.get("weekly_rhythm") || ""),
      child_strategies: String(
        formData.get("child_strategies") || ""
      ),
      academic_goals: String(
        formData.get("academic_goals") || ""
      ),
      family_considerations: String(
        formData.get("family_considerations") || ""
      ),
      flexibility_adaptation: String(
        formData.get("flexibility_adaptation") || ""
      ),
      staff_recommendations: String(
        formData.get("staff_recommendations") || ""
      ),
    };

    const { data: currentAssessment, error: assessmentError } =
      await supabase
        .from("assessments")
        .select("id")
        .eq("child_id", id)
        .maybeSingle();

    if (assessmentError) {
      throw new Error(
        `Unable to load assessment: ${assessmentError.message}`
      );
    }

    const { data: currentBlueprint, error: currentBlueprintError } =
      await supabase
        .from("blueprints")
        .select("id, assessment_id")
        .eq("child_id", id)
        .maybeSingle();

    if (currentBlueprintError) {
      throw new Error(
        `Unable to load existing blueprint: ${currentBlueprintError.message}`
      );
    }

    const now = new Date().toISOString();

    if (currentBlueprint) {
      const { error: updateError } = await supabase
        .from("blueprints")
        .update({
          blueprint: blueprintData,
          assessment_id:
            currentAssessment?.id ??
            currentBlueprint.assessment_id ??
            null,
          status,
          updated_at: now,
        })
        .eq("id", currentBlueprint.id);

      if (updateError) {
        throw new Error(
          `Blueprint update failed: ${updateError.message}`
        );
      }
    } else {
      const { error: insertError } = await supabase
        .from("blueprints")
        .insert({
          child_id: id,
          assessment_id: currentAssessment?.id ?? null,
          blueprint: blueprintData,
          status,
          updated_at: now,
        });

      if (insertError) {
        throw new Error(
          `Blueprint creation failed: ${insertError.message}`
        );
      }
    }

    revalidatePath(`/admin/children/${id}`);
    revalidatePath(`/admin/children/${id}/blueprint`);
    revalidatePath("/admin");

    redirect(`/admin/children/${id}`);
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
              Homeschool Blueprint
            </h1>

            <p className="mt-2 text-[#756d63]">
              {child.first_name} {child.last_name}
              {family ? ` · ${family.name}` : ""}
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
            The Beaver Den Blueprint
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
            Turn the assessment into a homeschool that fits
          </h2>

          <p className="mt-3 max-w-3xl leading-7 text-[#59655e]">
            This is the working plan for the family. Use the child
            assessment, family priorities, professional judgment, and
            practical realities to create a homeschool structure that is
            personalized but still flexible enough to evolve.
          </p>

          {assessment ? (
            <div className="mt-5 rounded-xl border border-[#d6c7ad] bg-white/60 px-4 py-3 text-sm text-[#59655e]">
              Assessment connected ·{" "}
              <span className="font-semibold text-[#30483b]">
                {assessment.status}
              </span>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-[#d6c7ad] bg-white/60 px-4 py-3 text-sm text-[#59655e]">
              No assessment has been completed yet. You can still begin
              the blueprint, but completing the assessment first is
              recommended.
            </div>
          )}
        </div>

        <form action={saveBlueprint} className="space-y-6">
          <BlueprintSection
            number="1"
            title="The Big Picture"
            description="Define the overall homeschool approach before getting into specific resources."
          >
            <BlueprintField
              name="homeschool_approach"
              label="Homeschool Approach"
              defaultValue={existingData.homeschool_approach || ""}
              placeholder="Describe the overall philosophy and approach. For example: structured but flexible, interest-led, project-based, mastery-focused, eclectic, or a combination."
              rows={6}
            />

            <BlueprintField
              name="learning_environment"
              label="Learning Environment"
              defaultValue={existingData.learning_environment || ""}
              placeholder="What kind of environment will help this child thrive? Consider space, noise, movement, independence, routine, parent involvement, and atmosphere."
              rows={6}
            />
          </BlueprintSection>

          <BlueprintSection
            number="2"
            title="Academic Structure"
            description="Build the academic framework around the child rather than forcing the child into a preset system."
          >
            <BlueprintField
              name="academic_structure"
              label="Academic Structure"
              defaultValue={
                existingData.academic_structure ||
                assessmentAnswers.academic_needs ||
                ""
              }
              placeholder="Describe the recommended academic structure, subject balance, pacing, level of structure, and areas that deserve the most attention."
              rows={6}
            />

            <BlueprintField
              name="curriculum_direction"
              label="Curriculum & Resource Direction"
              defaultValue={
                existingData.curriculum_direction ||
                assessmentAnswers.recommendations ||
                ""
              }
              placeholder="Describe the kinds of curriculum, resources, materials, or learning experiences that should be considered. Focus on fit and characteristics, not just product names."
              rows={6}
            />
          </BlueprintSection>

          <BlueprintSection
            number="3"
            title="Rhythm & Routine"
            description="Give the family a realistic rhythm without turning homeschool into a rigid schedule."
          >
            <BlueprintField
              name="daily_rhythm"
              label="Suggested Daily Rhythm"
              defaultValue={existingData.daily_rhythm || ""}
              placeholder="Describe a realistic day. Consider start time, core academics, breaks, movement, independent work, family time, and flexibility."
              rows={7}
            />

            <BlueprintField
              name="weekly_rhythm"
              label="Suggested Weekly Rhythm"
              defaultValue={existingData.weekly_rhythm || ""}
              placeholder="Describe how the week could be organized. Consider subject rotation, projects, outings, lighter days, catch-up time, and family commitments."
              rows={7}
            />
          </BlueprintSection>

          <BlueprintSection
            number="4"
            title="Built Around the Child"
            description="Translate the assessment into specific strategies that make this homeschool feel personal."
          >
            <BlueprintField
              name="child_strategies"
              label="Child-Specific Strategies"
              defaultValue={
                existingData.child_strategies ||
                assessmentAnswers.staff_interpretation ||
                ""
              }
              placeholder="What should the parent know about teaching this child? Include motivation, strengths, challenges, communication, pacing, interests, and strategies that are likely to help."
              rows={8}
            />

            <BlueprintField
              name="academic_goals"
              label="Academic Goals"
              defaultValue={
                existingData.academic_goals ||
                assessmentAnswers.academic_goals ||
                ""
              }
              placeholder="Turn the assessment goals into clear priorities for the homeschool year."
              rows={6}
            />
          </BlueprintSection>

          <BlueprintSection
            number="5"
            title="Make It Work for the Family"
            description="The best plan is one the family can actually live with."
          >
            <BlueprintField
              name="family_considerations"
              label="Family Considerations"
              defaultValue={
                existingData.family_considerations ||
                assessmentAnswers.family_priorities ||
                ""
              }
              placeholder="Describe the family constraints, priorities, schedule realities, budget considerations, parent capacity, and other factors the plan must respect."
              rows={7}
            />

            <BlueprintField
              name="flexibility_adaptation"
              label="Flexibility & Adaptation Plan"
              defaultValue={
                existingData.flexibility_adaptation || ""
              }
              placeholder="Explain what can change when life happens. Include signs that the plan needs adjustment and how the family can simplify, expand, or modify the routine."
              rows={7}
            />
          </BlueprintSection>

          <BlueprintSection
            number="6"
            title="Staff Recommendations"
            description="Capture the professional judgment that should guide the final plan and future conversations with the family."
          >
            <BlueprintField
              name="staff_recommendations"
              label="Recommendations & Next Steps"
              defaultValue={
                existingData.staff_recommendations ||
                assessmentAnswers.recommendations ||
                ""
              }
              placeholder="What should happen next? Include resources to research, decisions to make, follow-up topics, or areas that need additional attention."
              rows={8}
            />
          </BlueprintSection>

          <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#30483b]">
                Blueprint Status
              </h2>

              <p className="mt-2 text-[#756d63]">
                Save as a draft while building the plan. Mark it
                complete when it is ready to become the family's working
                homeschool blueprint.
              </p>
            </div>

            <label
              htmlFor="status"
              className="mb-2 block text-sm font-semibold text-[#30483b]"
            >
              Status
            </label>

            <select
              id="status"
              name="status"
              defaultValue={
                existingBlueprint?.status === "active"
                  ? "active"
                  : existingBlueprint?.status === "archived"
                    ? "archived"
                    : "draft"
              }
              className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
            >
              <option value="draft">Draft</option>
              <option value="active">Complete</option>
              <option value="archived">Archived</option>
            </select>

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
                Save Blueprint
              </button>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}

function BlueprintSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
          Section {number}
        </p>

        <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
          {title}
        </h2>

        <p className="mt-2 text-[#756d63]">{description}</p>
      </div>

      <div className="space-y-6">{children}</div>
    </section>
  );
}

function BlueprintField({
  name,
  label,
  defaultValue,
  placeholder,
  rows,
}: {
  name: string;
  label: string;
  defaultValue: string;
  placeholder: string;
  rows: number;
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
