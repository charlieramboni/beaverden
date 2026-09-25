import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, CheckCircle2, ClipboardList, GraduationCap, Save } from "lucide-react";

export default async function AdminAssessmentDetailPage({
  params,
}: {
  params: { childId: string };
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: child } = await supabase
    .from("children")
    .select("*, families(id, name)")
    .eq("id", params.childId)
    .single();

  if (!child) {
    redirect("/admin");
  }

  const { data: assessment } = await supabase
    .from("assessments")
    .select("*")
    .eq("child_id", child.id)
    .maybeSingle();

  const asmData = (assessment?.assessment_data || assessment?.answers || {}) as Record<
    string,
    any
  >;

  async function updateAssessmentStatus(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const status = String(formData.get("status"));
    const staffNotes = String(formData.get("staff_notes") || "");

    const { data: existing } = await supabase
      .from("assessments")
      .select("id")
      .eq("child_id", params.childId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("assessments")
        .update({
          status,
          assessment_data: {
            ...asmData,
            staff_notes: staffNotes,
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("assessments").insert({
        child_id: params.childId,
        status,
        assessment_data: {
          staff_notes: staffNotes,
        },
      });
    }

    revalidatePath(`/admin/assessments/${params.childId}`);
    revalidatePath(`/admin/families/${child.family_id}`);
    revalidatePath("/admin");
    redirect(`/admin/families/${child.family_id}`);
  }

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
      <header className="border-b border-[#E8DCC4] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href={`/admin/families/${child.family_id}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#A0522D] hover:underline"
          >
            <ArrowLeft size={16} /> Back to Family Profile
          </Link>
          <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-xs font-bold text-[#A0522D]">
            Family: {child.families?.name}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
              <GraduationCap size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                Student Evaluation Review
              </p>
              <h1 className="text-3xl font-extrabold text-[#A0522D]">
                {child.first_name} {child.last_name || ""}
              </h1>
            </div>
          </div>

          {/* Assessment Answers Grid */}
          <div className="mt-8 space-y-6 border-t border-[#E8DCC4] pt-6">
            <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                Learning Style Preference
              </p>
              <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                {asmData.learning_style || "Not recorded yet"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                Favorite Subjects & Interests
              </p>
              <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                {asmData.favorite_subjects || "Not recorded yet"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                Academic Strengths
              </p>
              <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                {asmData.strengths || "Not recorded yet"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                Challenges or Overwhelm Areas
              </p>
              <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                {asmData.challenges || "None noted"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                Daily Rhythm
              </p>
              <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                {asmData.daily_rhythm || "Flexible"}
              </p>
            </div>

            {asmData.notes && (
              <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]">
                  Parent Notes
                </p>
                <p className="mt-2 text-sm font-semibold text-[#A0522D]">
                  {asmData.notes}
                </p>
              </div>
            )}
          </div>

          {/* Staff Actions & Status Update */}
          <form action={updateAssessmentStatus} className="mt-10 border-t border-[#E8DCC4] pt-8">
            <h3 className="text-lg font-bold text-[#A0522D]">
              Staff Evaluation & Review
            </h3>

            <div className="mt-4">
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Evaluation Status
              </label>
              <select
                name="status"
                defaultValue={assessment?.status || "complete"}
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs font-bold text-[#A0522D] outline-none"
              >
                <option value="complete">Complete (Ready for Blueprint)</option>
                <option value="submitted">Submitted (Under Review)</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Bria / Staff Internal Notes
              </label>
              <textarea
                name="staff_notes"
                rows={3}
                defaultValue={asmData.staff_notes || ""}
                placeholder="Internal curriculum notes or blueprint ideas..."
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#A0522D] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#844223]"
              >
                <Save size={16} /> Save Evaluation & Return
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
