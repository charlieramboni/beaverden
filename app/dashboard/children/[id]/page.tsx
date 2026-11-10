
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, GraduationCap, UserRound } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

function StatusBadge({ complete, exists }: { complete: boolean; exists: boolean }) {
  if (complete) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dfe9e2] px-3 py-1 text-xs font-semibold text-[#30483b]">
        <CheckCircle2 className="h-3.5 w-3.5" /> Complete
      </span>
    );
  }

  if (exists) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#eee7da] px-3 py-1 text-xs font-semibold text-[#8a6a45]">
        In progress
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-[#f0eee9] px-3 py-1 text-xs font-semibold text-[#59655e]">
      Not started
    </span>
  );
}

export default async function ChildProfilePage({ params }: PageProps) {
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
    .select("id, family_id, first_name, last_name, date_of_birth")
    .eq("id", id)
    .eq("family_id", membership.family_id)
    .maybeSingle();

  if (!child) {
    notFound();
  }

  const [{ data: childProfile }, { data: assessment }, { data: blueprint }] =
    await Promise.all([
      supabase
        .from("child_profiles")
        .select("id, status, profile_data")
        .eq("child_id", child.id)
        .maybeSingle(),

      supabase
        .from("assessments")
        .select("id, status")
        .eq("child_id", child.id)
        .maybeSingle(),

      supabase
        .from("blueprints")
        .select("id, status")
        .eq("child_id", child.id)
        .maybeSingle(),
    ]);

  const profileComplete = childProfile?.status === "complete";
  const assessmentComplete = assessment?.status === "submitted";
  const blueprintComplete = blueprint?.status === "active";

  const profileData =
    (childProfile?.profile_data as Record<string, string>) ?? {};

  const childFullName =
    `${child.first_name} ${child.last_name || ""}`.trim();

  const formattedDateOfBirth = child.date_of_birth
    ? new Date(`${child.date_of_birth}T00:00:00`).toLocaleDateString(
        "en-US",
        {
          month: "long",
          day: "numeric",
          year: "numeric",
        }
      )
    : "Not provided";

  async function saveParentProfile(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      redirect("/login");
    }

    const { data: membership, error: membershipError } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("profile_id", user.id)
      .limit(1)
      .maybeSingle();

    if (membershipError || !membership?.family_id) {
      throw new Error(
        `Could not verify family membership: ${membershipError?.message || "No family membership found."}`
      );
    }

    const { data: childCheck, error: childError } = await supabase
      .from("children")
      .select("id")
      .eq("id", id)
      .eq("family_id", membership.family_id)
      .maybeSingle();

    if (childError || !childCheck) {
      throw new Error(
        `Could not verify child access: ${childError?.message || "Child not found in your family."}`
      );
    }

    const newProfileData = {
      strengths: String(formData.get("strengths") || ""),
      interests: String(formData.get("interests") || ""),
      goals: String(formData.get("goals") || ""),
    };

    const { data: existingProfile, error: lookupError } = await supabase
      .from("child_profiles")
      .select("id")
      .eq("child_id", id)
      .maybeSingle();

    if (lookupError) {
      throw new Error(
        `Could not check existing child profile: ${lookupError.message}`
      );
    }

    const { error: saveError } = existingProfile
      ? await supabase
          .from("child_profiles")
          .update({
            profile_data: newProfileData,
            status: "complete",
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingProfile.id)
      : await supabase.from("child_profiles").insert({
          child_id: id,
          profile_data: newProfileData,
          status: "complete",
        });

    if (saveError) {
      throw new Error(
        `Could not save child profile: ${saveError.message}`
      );
    }

    revalidatePath(`/dashboard/children/${id}`);
    redirect(`/dashboard/children/${id}`);
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10 font-sans text-[#24352d]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard/children"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#59655e] transition hover:text-[#30483b]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Children
        </Link>

        <section className="rounded-3xl border border-[#d9c7a9]/60 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#dfe9e2] text-[#30483b]">
                <UserRound className="h-7 w-7" />
              </div>

              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
                Child Profile
              </p>

              <h1 className="font-display text-4xl font-bold tracking-tight text-[#30483b]">
                {childFullName}
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-7 text-[#59655e]">
                This is your child&apos;s homeschool profile and personalized planning progress.
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8f4ec] px-5 py-4">
              <div className="flex items-center gap-3">
                <CalendarDays className="h-5 w-5 text-[#8a6a45]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#59655e]">
                    Date of Birth
                  </p>
                  <p className="mt-1 font-semibold text-[#30483b]">
                    {formattedDateOfBirth}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Homeschool Planning
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#30483b]">
              {child.first_name}&apos;s progress
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#d9c7a9]/60 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dfe9e2] text-[#30483b]">
                  <UserRound className="h-5 w-5" />
                </div>

                <StatusBadge complete={profileComplete} exists={!!childProfile} />
              </div>

              <h3 className="font-bold text-[#30483b]">Child Profile</h3>

              <p className="mt-2 text-sm leading-6 text-[#59655e]">
                Information about {child.first_name}&apos;s learning style, needs, strengths, and preferences.
              </p>
            </div>

            <Link
              href={`/dashboard/children/${child.id}/assessment`}
              className="group rounded-2xl border border-[#d9c7a9]/60 bg-white p-5 shadow-sm transition hover:border-[#8a6a45]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e7d8] text-[#8a6a45]">
                  <GraduationCap className="h-5 w-5" />
                </div>

                <StatusBadge complete={assessmentComplete} exists={!!assessment} />
              </div>

              <h3 className="font-bold text-[#30483b] group-hover:text-[#8a6a45]">
                Assessment →
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#59655e]">
                Your child&apos;s homeschool assessment and planning information.
              </p>
            </Link>

            <Link
              href={`/dashboard/children/${child.id}/blueprint`}
              className="group rounded-2xl border border-[#d9c7a9]/60 bg-white p-5 shadow-sm transition hover:border-[#8a6a45]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7e1d5] text-[#30483b]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>

                <StatusBadge complete={blueprintComplete} exists={!!blueprint} />
              </div>

              <h3 className="font-bold text-[#30483b] group-hover:text-[#8a6a45]">
                Blueprint →
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#59655e]">
                {blueprintComplete
                  ? `${child.first_name}'s personalized homeschool blueprint is complete.`
                  : blueprint
                    ? `${child.first_name}'s personalized homeschool blueprint is being prepared.`
                    : `${child.first_name}'s personalized homeschool blueprint has not been created yet.`}
              </p>
            </Link>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Child Information
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#30483b]">
              About {child.first_name}
            </h2>
          </div>

          <form
            action={saveParentProfile}
            className="rounded-3xl border border-[#d9c7a9]/60 bg-white p-8 shadow-sm space-y-6"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                Strengths &amp; Learning Style
              </label>
              <textarea
                name="strengths"
                rows={3}
                defaultValue={profileData.strengths || ""}
                placeholder={`What comes naturally to ${child.first_name}? How do they best absorb information?`}
                className="w-full rounded-2xl border border-[#d9c7a9]/60 bg-[#f8f4ec]/50 p-4 text-sm text-[#30483b] outline-none transition focus:border-[#8a6a45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                Interests &amp; Hobbies
              </label>
              <textarea
                name="interests"
                rows={3}
                defaultValue={profileData.interests || ""}
                placeholder={`What topics, activities, or subjects fire ${child.first_name} up?`}
                className="w-full rounded-2xl border border-[#d9c7a9]/60 bg-[#f8f4ec]/50 p-4 text-sm text-[#30483b] outline-none transition focus:border-[#8a6a45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                Learning Goals
              </label>
              <textarea
                name="goals"
                rows={3}
                defaultValue={profileData.goals || ""}
                placeholder={`What are your main learning goals for ${child.first_name}?`}
                className="w-full rounded-2xl border border-[#d9c7a9]/60 bg-[#f8f4ec]/50 p-4 text-sm text-[#30483b] outline-none transition focus:border-[#8a6a45] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#30483b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24352d]"
            >
              Save Profile Details
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
