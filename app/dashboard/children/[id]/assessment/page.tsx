"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Save, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function StudentAssessmentPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [child, setChild] = useState<any>(null);

  const [learningStyle, setLearningStyle] = useState("Visual");
  const [favoriteSubjects, setFavoriteSubjects] = useState("");
  const [strengths, setStrengths] = useState("");
  const [challenges, setChallenges] = useState("");
  const [dailyRhythm, setDailyRhythm] = useState("Morning Focused");
  const [additionalNotes, setAdditionalNotes] = useState("");

  useEffect(() => {
    async function loadAssessment() {
      try {
        const supabase = createClient();

        // Get child profile
        const { data: childData } = await supabase
          .from("children")
          .select("id, first_name, last_name")
          .eq("id", params.id)
          .single();

        if (childData) setChild(childData);

        // Get existing assessment
        const { data: asm } = await supabase
          .from("assessments")
          .select("*")
          .eq("child_id", params.id)
          .maybeSingle();

        if (asm) {
          const data = asm.assessment_data || asm.answers || {};
          if (data.learning_style) setLearningStyle(data.learning_style);
          if (data.favorite_subjects) setFavoriteSubjects(data.favorite_subjects);
          if (data.strengths) setStrengths(data.strengths);
          if (data.challenges) setChallenges(data.challenges);
          if (data.daily_rhythm) setDailyRhythm(data.daily_rhythm);
          if (data.notes) setAdditionalNotes(data.notes);
        }
      } catch (err) {
        console.error("Error loading assessment:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAssessment();
  }, [params.id]);

  const handleSave = async (status: "draft" | "submitted") => {
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const supabase = createClient();

      const assessmentData = {
        learning_style: learningStyle,
        favorite_subjects: favoriteSubjects,
        strengths,
        challenges,
        daily_rhythm: dailyRhythm,
        notes: additionalNotes,
      };

      // Check if row exists
      const { data: existing } = await supabase
        .from("assessments")
        .select("id")
        .eq("child_id", params.id)
        .maybeSingle();

      if (existing) {
        await supabase
          .from("assessments")
          .update({
            status,
            assessment_data: assessmentData,
            updated_at: new Date().toISOString(),
            ...(status === "submitted" ? { submitted_at: new Date().toISOString() } : {}),
          })
          .eq("id", existing.id);
      } else {
        await supabase.from("assessments").insert({
          child_id: params.id,
          status,
          assessment_data: assessmentData,
          submitted_at: status === "submitted" ? new Date().toISOString() : null,
        });
      }

      // Show success message
      setSuccessMsg(
        status === "submitted"
          ? "Assessment submitted successfully! Redirecting to student profile..."
          : "Draft saved successfully! Redirecting to student profile..."
      );

      // Redirect after 1.5s delay back to student profile
      setTimeout(() => {
        router.push(`/dashboard/children/${params.id}`);
        router.refresh();
      }, 1500);
    } catch (err: any) {
      console.error("Failed to save assessment:", err);
      setErrorMsg("Failed to save assessment. Please try again.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FDF5E6] p-10 text-[#A0522D]">
        <div className="mx-auto max-w-3xl text-center">Loading student profile...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/dashboard/children/${params.id}`}
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Student Profile
        </Link>

        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
            Student Evaluation
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#A0522D]">
            Assessment for {child?.first_name || "Student"}
          </h1>
          <p className="mt-2 text-xs text-[#A0522D]/80">
            Tell us how {child?.first_name || "your child"} learns best so Bria can craft their custom blueprint.
          </p>

          {/* Success Banner */}
          {successMsg && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#77DD77] bg-[#77DD77]/20 p-4 text-xs font-bold text-[#A0522D]">
              <CheckCircle2 size={18} className="shrink-0 text-[#A0522D]" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave("submitted");
            }}
            className="mt-8 space-y-6"
          >
            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Primary Learning Preference
              </label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs font-bold text-[#A0522D] outline-none"
              >
                <option value="Visual">Visual (Pictures, diagrams, reading)</option>
                <option value="Auditory">Auditory (Read-alouds, discussions, audiobooks)</option>
                <option value="Kinesthetic">Kinesthetic / Hands-on (Building, experiments)</option>
                <option value="Reading/Writing">Reading & Writing Focused</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Favorite Subjects & Interests
              </label>
              <input
                type="text"
                required
                value={favoriteSubjects}
                onChange={(e) => setFavoriteSubjects(e.target.value)}
                placeholder="e.g. Science experiments, nature, drawing, history stories"
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Academic Strengths
              </label>
              <textarea
                rows={3}
                required
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                placeholder="What comes naturally to them? Where do they excel?"
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Challenge Areas or Frustrations
              </label>
              <textarea
                rows={3}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                placeholder="Where do they get stuck or feel overwhelmed?"
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Best Time of Day for Learning
              </label>
              <select
                value={dailyRhythm}
                onChange={(e) => setDailyRhythm(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs font-bold text-[#A0522D] outline-none"
              >
                <option value="Morning Focused">Early Morning (Before noon)</option>
                <option value="Mid-Day">Mid-Day / After Lunch</option>
                <option value="Afternoon/Evening">Late Afternoon / Evening</option>
                <option value="Flexible">Flexible / Short Bursts Throughout Day</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#A0522D]">
                Additional Notes for Bria (Optional)
              </label>
              <textarea
                rows={3}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Anything else you want Bria to know when building the blueprint..."
                className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-5 py-3 text-xs font-bold text-[#A0522D] transition hover:bg-white disabled:opacity-50"
              >
                <Save size={15} /> Save Draft
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#844223] disabled:opacity-50"
              >
                <Send size={15} /> Submit Assessment
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}