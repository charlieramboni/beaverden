import Link from "next/link";
import { CheckCircle2, ClipboardList, FileText, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminChildPage({ params }: PageProps) {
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
    .select("id, status")
    .eq("child_id", child.id)
    .maybeSingle();

  const { data: blueprint } = await supabase
    .from("blueprints")
    .select("id, status")
    .eq("child_id", child.id)
    .maybeSingle();

  const profileData = childProfile?.profile_data ?? {};

  const profileComplete = childProfile?.status === "complete";
  const assessmentComplete = assessment?.status === "submitted";
  const blueprintComplete = blueprint?.status === "active";

  async function saveProfile(formData: FormData) {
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

    const profileData = {
      strengths: String(formData.get("strengths") || ""),
      interests: String(formData.get("interests") || ""),
      learning_preferences: String(
        formData.get("learning_preferences") || ""
      ),
      challenges: String(formData.get("challenges") || ""),
      goals: String(formData.get("goals") || ""),
      notes: String(formData.get("notes") || ""),
    };

    const status = String(formData.get("status") || "draft");

    const { data: existingProfile } = await supabase
      .from("child_profiles")
      .select("id")
      .eq("child_id", id)
      .maybeSingle();

    if (existingProfile) {
      const { error } = await supabase
        .from("child_profiles")
        .update({
          profile_data: profileData,
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingProfile.id);

      if (error) {
        throw new Error(`Profile update failed: ${error.message}`);
      }
    } else {
      const { error } = await supabase.from("child_profiles").insert({
        child_id: id,
        profile_data: profileData,
        status,
      });

      if (error) {
        throw new Error(`Profile creation failed: ${error.message}`);
      }
    }

    revalidatePath(`/admin/children/${id}`);
    revalidatePath("/admin");
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href={`/admin/families/${child.family_id}`}
            className="text-sm font-medium text-[#59655e] hover:text-[#30483b]"
          >
            ← Back to Family
          </Link>

          <div className="mt-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Beaver Den Staff
            </p>

            <h1 className="mt-2 text-4xl font-bold text-[#30483b]">
              {child.first_name} {child.last_name}
            </h1>

            {family && (
              <p className="mt-2 text-[#756d63]">
                Family: {family.name}
              </p>
            )}
          </div>
        </div>

        {/* Progress */}
        <section className="mb-8 rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
              Child Workflow
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#30483b]">
              {child.first_name}&apos;s Homeschool Plan
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#756d63]">
              Work through these three steps to build the child&apos;s
              personalized Beaver Den plan.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <ProgressCard
              number="1"
              icon={<UserRound size={20} />}
              title="Child Profile"
              complete={profileComplete}
              status={
                profileComplete
                  ? "Complete"
                  : childProfile
                    ? "In progress"
                    : "Not started"
              }
              href="#child-profile"
            />

            <ProgressCard
              number="2"
              icon={<ClipboardList size={20} />}
              title="Assessment"
              complete={assessmentComplete}
              status={
                assessmentComplete
                  ? "Complete"
                  : assessment
                    ? "In progress"
                    : "Not started"
              }
              href={`/admin/children/${child.id}/assessment`}
            />

            <ProgressCard
              number="3"
              icon={<FileText size={20} />}
              title="Blueprint"
              complete={blueprintComplete}
              status={
                blueprintComplete
                  ? "Complete"
                  : blueprint
                    ? "In progress"
                    : "Not started"
              }
              href={`/admin/children/${child.id}/blueprint`}
            />
          </div>
        </section>

        {/* Summary */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <StatusCard
            label="Child Profile"
            status={
              profileComplete
                ? "Complete"
                : childProfile
                  ? "In Progress"
                  : "Not Started"
            }
            complete={profileComplete}
          />

          <StatusCard
            label="Assessment"
            status={
              assessmentComplete
                ? "Complete"
                : assessment
                  ? "In Progress"
                  : "Not Started"
            }
            complete={assessmentComplete}
          />

          <StatusCard
            label="Blueprint"
            status={
              blueprintComplete
                ? "Complete"
                : blueprint
                  ? "In Progress"
                  : "Not Started"
            }
            complete={blueprintComplete}
          />
        </div>

        {/* Assessment / Blueprint */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Link
            href={`/admin/children/${child.id}/assessment`}
            className="rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-6 transition hover:border-[#8a6a45] hover:bg-[#e8dcc9]"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
              Assessment
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
              {assessmentComplete
                ? "Review Assessment"
                : assessment
                  ? "Continue Assessment"
                  : "Start Assessment"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#59655e]">
              Capture the child&apos;s learning strengths, challenges,
              motivation, academic needs, family priorities, and staff
              interpretation.
            </p>

            <span className="mt-4 inline-block font-semibold text-[#30483b]">
              {assessmentComplete
                ? "Open Assessment →"
                : "Open Assessment →"}
            </span>
          </Link>

          <Link
            href={`/admin/children/${child.id}/blueprint`}
            className="rounded-2xl border border-[#cdbd9f] bg-[#efe6d7] p-6 transition hover:border-[#8a6a45] hover:bg-[#e8dcc9]"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8a6a45]">
              Homeschool Blueprint
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#30483b]">
              {blueprintComplete
                ? "View Blueprint"
                : blueprint
                  ? "Continue Blueprint"
                  : "Start Blueprint"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#59655e]">
              Turn the child profile, assessment, family priorities, and
              professional judgment into a personalized homeschool plan.
            </p>

            <span className="mt-4 inline-block font-semibold text-[#30483b]">
              {blueprintComplete
                ? "Open Blueprint →"
                : blueprint
                  ? "Continue Blueprint →"
                  : "Start Blueprint →"}
            </span>
          </Link>
        </div>

        {/* Child Profile */}
        <div
          id="child-profile"
          className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
              Step 1
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#30483b]">
              Child Profile
            </h2>

            <p className="mt-2 text-[#756d63]">
              Capture the information Bria will use to understand this child
              and build their personalized homeschool blueprint.
            </p>
          </div>

          <form action={saveProfile} className="space-y-6">
            <div>
              <label
                htmlFor="strengths"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Strengths
              </label>

              <textarea
                id="strengths"
                name="strengths"
                rows={4}
                defaultValue={profileData.strengths || ""}
                placeholder="What does this child do well? What comes naturally to them?"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="interests"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Interests
              </label>

              <textarea
                id="interests"
                name="interests"
                rows={4}
                defaultValue={profileData.interests || ""}
                placeholder="What subjects, activities, hobbies, topics, or experiences excite them?"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="learning_preferences"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Learning Preferences
              </label>

              <textarea
                id="learning_preferences"
                name="learning_preferences"
                rows={4}
                defaultValue={profileData.learning_preferences || ""}
                placeholder="How does this child seem to learn best? Hands-on, visual, independent, discussion, movement, etc."
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="challenges"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Challenges &amp; Struggles
              </label>

              <textarea
                id="challenges"
                name="challenges"
                rows={4}
                defaultValue={profileData.challenges || ""}
                placeholder="Where does this child tend to struggle, shut down, lose interest, or need extra support?"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="goals"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Goals
              </label>

              <textarea
                id="goals"
                name="goals"
                rows={4}
                defaultValue={profileData.goals || ""}
                placeholder="What does the family hope to accomplish for this child?"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Staff Notes
              </label>

              <textarea
                id="notes"
                name="notes"
                rows={5}
                defaultValue={profileData.notes || ""}
                placeholder="Anything else Bria should remember when planning this child's homeschool?"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-[#30483b]"
              >
                Profile Status
              </label>

              <select
                id="status"
                name="status"
                defaultValue={childProfile?.status || "draft"}
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-[#30483b] outline-none focus:border-[#8a6a45]"
              >
                <option value="draft">Draft</option>
                <option value="in_progress">In Progress</option>
                <option value="complete">Complete</option>
              </select>
            </div>

            <div className="flex justify-end border-t border-[#eee8de] pt-6">
              <button
                type="submit"
                className="rounded-xl bg-[#30483b] px-6 py-3 font-semibold text-white transition hover:bg-[#24352d]"
              >
                Save Child Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

function ProgressCard({
  number,
  icon,
  title,
  complete,
  status,
  href,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  complete: boolean;
  status: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-[#e6dfd4] bg-[#fcfaf7] p-5 transition hover:border-[#cdbd9f] hover:bg-white"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#30483b] shadow-sm">
          {icon}
        </div>

        {complete && (
          <CheckCircle2
            size={21}
            className="text-[#30483b]"
          />
        )}
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6a45]">
        Step {number}
      </p>

      <h3 className="mt-1 font-semibold text-[#30483b]">
        {title}
      </h3>

      <p className="mt-2 text-sm text-[#756d63]">{status}</p>
    </Link>
  );
}

function StatusCard({
  label,
  status,
  complete,
}: {
  label: string;
  status: string;
  complete: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#ddd5c8] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#756d63]">{label}</p>

        {complete && (
          <CheckCircle2
            size={20}
            className="text-[#30483b]"
          />
        )}
      </div>

      <p className="mt-2 font-semibold text-[#30483b]">
        {status}
      </p>
    </div>
  );
}
