import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPaidPurchase } from "@/lib/purchases";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AssessmentPage({ params }: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { id } = await params;

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) redirect("/homeschool/family-setup");
  const familyId = membership.family_id;

  // Paywall: Bria's service starts once a package is purchased.
  if (!(await getPaidPurchase(supabase, familyId))) {
    redirect("/pricing?needs=package");
  }

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("id", id)
    .eq("family_id", membership.family_id)
    .maybeSingle();

  if (!child) notFound();

  const { data: assessment } = await supabase
    .from("assessments")
    .select("id, status, assessment_data")
    .eq("child_id", child.id)
    .maybeSingle();

  const assessmentData = (assessment?.assessment_data as Record<string, string>) ?? {};

  // Saves the assessment and marks it submitted. It does NOT create a blueprint:
  // only Bria builds and publishes those from the admin area.
  async function submitAssessment(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    if (!(await getPaidPurchase(supabase, familyId))) {
      redirect("/pricing?needs=package");
    }

    const updatedData = {
      learning_style: String(formData.get("learning_style") || ""),
      math_level: String(formData.get("math_level") || ""),
      reading_level: String(formData.get("reading_level") || ""),
      challenges: String(formData.get("challenges") || ""),
      notes: String(formData.get("notes") || ""),
    };

    const { data: existing } = await supabase
      .from("assessments")
      .select("id")
      .eq("child_id", id)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("assessments")
        .update({
          assessment_data: updatedData,
          status: "submitted",
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("assessments").insert({
        child_id: id,
        assessment_data: updatedData,
        status: "submitted",
      });
    }

    revalidatePath(`/dashboard/children/${id}`);
    revalidatePath("/dashboard/plans");
    revalidatePath("/dashboard/assessments");

    redirect("/dashboard/plans");
  }

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/dashboard/children/${child.id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-den-gold transition hover:text-den-forest"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {child.first_name}&apos;s Profile
        </Link>

        <section className="rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-den-sand text-den-forest">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-den-gold">
                Homeschool Assessment
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-den-dark sm:text-3xl">
                Assessment for {child.first_name}
              </h1>
            </div>
          </div>
          <p className="mt-4 text-base leading-7 text-den-muted">
            Tell Bria about {child.first_name}&apos;s current level and needs. She will review your
            answers personally and build a custom blueprint for your family.
          </p>
        </section>

        <form action={submitAssessment} className="mt-8">
          <div className="space-y-6 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
            <div>
              <label htmlFor="learning_style" className="mb-2 block text-sm font-semibold">
                Primary Learning Style
              </label>
              <select
                id="learning_style"
                name="learning_style"
                defaultValue={assessmentData.learning_style || "visual"}
                className="w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm outline-none transition focus:border-den-gold focus:ring-2 focus:ring-den-gold/10"
              >
                <option value="visual">Visual (pictures, diagrams, spatial understanding)</option>
                <option value="auditory">Auditory (listening and discussion)</option>
                <option value="kinesthetic">Kinesthetic (physical, hands-on activities)</option>
                <option value="reading_writing">Reading/Writing (reading and written words)</option>
              </select>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="math_level" className="mb-2 block text-sm font-semibold">
                  Math Proficiency Level
                </label>
                <input
                  id="math_level"
                  type="text"
                  name="math_level"
                  defaultValue={assessmentData.math_level || ""}
                  placeholder="e.g. Grade 3 / Early Multiplication"
                  className="w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm outline-none transition focus:border-den-gold focus:ring-2 focus:ring-den-gold/10"
                />
              </div>

              <div>
                <label htmlFor="reading_level" className="mb-2 block text-sm font-semibold">
                  Reading/Language Proficiency Level
                </label>
                <input
                  id="reading_level"
                  type="text"
                  name="reading_level"
                  defaultValue={assessmentData.reading_level || ""}
                  placeholder="e.g. Independent Chapter Books"
                  className="w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm outline-none transition focus:border-den-gold focus:ring-2 focus:ring-den-gold/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="challenges" className="mb-2 block text-sm font-semibold">
                Current Educational Challenges
              </label>
              <textarea
                id="challenges"
                name="challenges"
                rows={3}
                defaultValue={assessmentData.challenges || ""}
                placeholder={`Any subjects, topics, or focus areas ${child.first_name} currently struggles with?`}
                className="w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm outline-none transition focus:border-den-gold focus:ring-2 focus:ring-den-gold/10"
              />
            </div>

            <div>
              <label htmlFor="notes" className="mb-2 block text-sm font-semibold">
                Additional Notes &amp; Preferences
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                defaultValue={assessmentData.notes || ""}
                placeholder="Include any specific topics, interests, or teaching methods you want emphasized."
                className="w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm outline-none transition focus:border-den-gold focus:ring-2 focus:ring-den-gold/10"
              />
            </div>

            <div className="flex items-center justify-between pt-4">
              {assessment?.status === "submitted" ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-den-forest">
                  <CheckCircle2 className="h-4 w-4" /> Submitted. You can update and resubmit.
                </span>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className="rounded-xl bg-den-forest px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-den-dark"
              >
                Submit to Bria →
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}