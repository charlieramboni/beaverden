"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Compass,
  FileText,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import Header from "@/components/site/Header";
import { createClient } from "@/lib/supabase/client";
import BlueprintView from "@/components/blueprint/BlueprintView";

type IntakeItem = {
  id: number;
  category: string;
  question: string;
  answer: string[] | string;
};

type CurriculumRecommendation = {
  subject: string;
  recommended_program: string;
  style: string;
  reasoning: string;
};

const ASSESSMENT_FIELDS: [string, string][] = [
  ["learning_style", "Primary learning style"],
  ["math_level", "Math level"],
  ["reading_level", "Reading level"],
  ["challenges", "Educational challenges"],
  ["notes", "Additional parent notes"],
];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function AdminChildBlueprintPage() {
  const params = useParams();
  const childId = params?.id as string;
  const supabase = useMemo(() => createClient(), []);

  const [child, setChild] = useState<any>(null);
  const [assessment, setAssessment] = useState<any>(null);
  const [intake, setIntake] = useState<IntakeItem[]>([]);
  const [blueprint, setBlueprint] = useState<any>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [briaNotes, setBriaNotes] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!childId) return;

      try {
        setLoading(true);
        setError(null);

        // 1. Fetch child and family info
        const { data: childData, error: childErr } = await supabase
          .from("children")
          .select("*, families(name)")
          .eq("id", childId)
          .single();

        if (childErr) throw childErr;
        setChild(childData);

        // 2. Fetch submitted assessment for this child
        const { data: asmData, error: asmErr } = await supabase
          .from("assessments")
          .select("*")
          .eq("child_id", childId)
          .eq("status", "submitted")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (asmErr) throw asmErr;
        setAssessment(asmData);

        // 3. Fetch blueprint for this child
        const { data: bpData, error: bpErr } = await supabase
          .from("blueprints")
          .select("status, blueprint_data, blueprint, bria_notes")
          .eq("child_id", childId)
          .maybeSingle();

        if (bpErr) throw bpErr;

        if (bpData) {
          setBlueprint(bpData.blueprint_data || bpData.blueprint);
          setStatus(bpData.status);
          if (bpData.bria_notes) {
            setBriaNotes(bpData.bria_notes);
          }
        }

        // 4. Fetch per-child intake questionnaire
        const { data: childIntake, error: intakeErr } = await supabase
          .from("intake_responses")
          .select("answers")
          .eq("child_id", childId)
          .eq("status", "submitted")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (intakeErr) throw intakeErr;

        if (childIntake && Array.isArray(childIntake.answers)) {
          setIntake(childIntake.answers as IntakeItem[]);
        } else {
          // Fallback check for legacy family-level intake
          const { data: members } = await supabase
            .from("family_members")
            .select("profile_id")
            .eq("family_id", childData.family_id);

          const parentIds = [
            ...new Set(
              (members || [])
                .map((m: { profile_id: string }) => m.profile_id)
                .filter(Boolean)
            ),
          ];

          if (parentIds.length > 0) {
            const { data: legacyIntake } = await supabase
              .from("intake_responses")
              .select("answers")
              .in("user_id", parentIds)
              .eq("status", "submitted")
              .order("updated_at", { ascending: false })
              .limit(1)
              .maybeSingle();

            if (Array.isArray(legacyIntake?.answers)) {
              setIntake(legacyIntake.answers as IntakeItem[]);
            }
          }
        }
      } catch (err: any) {
        console.error("Error fetching blueprint data:", err);
        setError("Failed to load child, assessment, or family intake data.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [childId, supabase]);

  const parentAnswers: Record<string, string> = assessment?.answers || {};

  function updateBlueprint(updates: Record<string, any>) {
    setBlueprint((previous: any) => ({
      ...previous,
      ...updates,
    }));
  }

  function updateRecommendation(index: number, field: string, value: string) {
    const recommendations: CurriculumRecommendation[] = [
      ...(blueprint?.curriculum_recommendations || []),
    ];
    recommendations[index] = {
      ...recommendations[index],
      [field]: value,
    };
    updateBlueprint({ curriculum_recommendations: recommendations });
  }

  function addRecommendation() {
    const recommendations = [
      ...(blueprint?.curriculum_recommendations || []),
      {
        subject: "",
        recommended_program: "",
        style: "",
        reasoning: "",
      },
    ];
    updateBlueprint({ curriculum_recommendations: recommendations });
  }

  function removeRecommendation(index: number) {
    const recommendations = [
      ...(blueprint?.curriculum_recommendations || []),
    ];
    recommendations.splice(index, 1);
    updateBlueprint({ curriculum_recommendations: recommendations });
  }

  function updateWeeklyDay(day: string, value: string) {
    const weeklyRhythm = {
      ...(blueprint?.weekly_rhythm || {}),
    };
    weeklyRhythm[day] = value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    updateBlueprint({ weekly_rhythm: weeklyRhythm });
  }

  function updateTip(index: number, value: string) {
    const tips = [...(blueprint?.bria_pro_tips || [])];
    tips[index] = value;
    updateBlueprint({ bria_pro_tips: tips });
  }

  function addTip() {
    updateBlueprint({
      bria_pro_tips: [...(blueprint?.bria_pro_tips || []), ""],
    });
  }

  function removeTip(index: number) {
    const tips = [...(blueprint?.bria_pro_tips || [])];
    tips.splice(index, 1);
    updateBlueprint({ bria_pro_tips: tips });
  }

  async function handleGenerate() {
    if (intake.length < 20) {
      setError("A submitted intake questionnaire is required before preparing a blueprint.");
      return;
    }

    if (
      status === "active" &&
      !confirm(
        "This child already has a PUBLISHED blueprint. Preparing a new draft will replace it and hide the current blueprint from the family until you publish again. Continue?"
      )
    ) {
      return;
    }

    setGenerating(true);
    setError(null);
    setNotice(null);

    try {
      const nextWeek = Array.isArray(blueprint?.weeks) && blueprint.weeks.length
        ? Math.max(...blueprint.weeks.map((week: any) => Number(week.week_number) || 0)) + 1
        : 1;

      const res = await fetch("/api/curriculum/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, briaNotes, weekStart: nextWeek }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to prepare the blueprint.");
      }

      setBlueprint(result.blueprint);
      setStatus("draft");
      setNotice(
        `Weeks ${result.generatedWeeks.join(", ")} have been generated and saved as a private draft. ${result.completedWeeks.length} of ${result.totalWeeks} weeks are complete.`
      );
    } catch (err: any) {
      console.error("Blueprint generation error:", err);
      setError(err.message || "Something went wrong while preparing the blueprint.");
    } finally {
      setGenerating(false);
    }
  }

  async function handlePublish() {
    if (!blueprint) {
      setError("There is no blueprint available to publish.");
      return;
    }

    if (!blueprint.summary?.trim()) {
      setError("Please add an executive summary before publishing.");
      return;
    }

    setPublishing(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/blueprint/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, blueprint }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to publish.");
      }

      setStatus("active");
      setNotice(
        "Blueprint published successfully. The family can now view the finalized version in their dashboard."
      );
    } catch (err: any) {
      console.error("Blueprint publishing error:", err);
      setError(err.message || "Something went wrong while publishing.");
    } finally {
      setPublishing(false);
    }
  }

  const familyName = child?.families?.name;
  const recommendations: CurriculumRecommendation[] = Array.isArray(
    blueprint?.curriculum_recommendations
  )
    ? blueprint.curriculum_recommendations
    : [];

  const weeklyRhythm: Record<string, string[]> =
    blueprint?.weekly_rhythm && typeof blueprint.weekly_rhythm === "object"
      ? blueprint.weekly_rhythm
      : {};

  const tips: string[] = Array.isArray(blueprint?.bria_pro_tips)
    ? blueprint.bria_pro_tips
    : [];

  const isDraft = status === "draft";

  if (loading) {
    return (
      <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
        <div className="mx-auto flex max-w-5xl items-center justify-center py-20 text-sm font-semibold text-den-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-den-forest" />
          Loading blueprint builder...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-den-forest hover:underline"
        >
          <ArrowLeft size={16} /> Back to Admin Dashboard
        </Link>

        {/* Header Badge & Action */}
        <div className="flex flex-col gap-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-terracotta/10 px-3 py-1 text-xs font-bold text-den-terracotta">
              <Sparkles size={14} /> Blueprint Builder
            </span>
            <h1 className="mt-3 font-display text-xl font-bold text-den-forest sm:text-2xl">
              {child?.first_name} {child?.last_name || ""}
            </h1>
            <p className="mt-1 text-sm text-den-muted">
              {familyName ? `The ${familyName} Family` : "Homeschool family"} ·{" "}
              {status === "active"
                ? "Published"
                : status === "draft"
                ? "Draft (not visible to family)"
                : "No blueprint yet"}
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating || publishing || (Array.isArray(blueprint?.weeks) && blueprint.weeks.length >= (blueprint?.duration_weeks || 18))}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-den-forest px-6 py-3.5 text-sm font-bold text-white transition hover:bg-den-dark disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Generating lesson batch...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                {blueprint?.weeks?.length ? "Generate Next 3 Weeks" : "Generate Curriculum"}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
            <CheckCircle2 size={18} />
            <span>{notice}</span>
          </div>
        )}

        {blueprint?.weeks && (
          <section className="rounded-2xl border border-den-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-den-gold">Curriculum Generation Progress</h2>
                <p className="mt-2 text-sm text-den-muted">
                  {blueprint.weeks.length} of {blueprint.duration_weeks || 18} weeks generated.
                  {blueprint.weeks.length < (blueprint.duration_weeks || 18)
                    ? " Generate the next batch when ready."
                    : " Full program generated. Review all lessons before publishing."}
                </p>
              </div>
              <span className="text-lg font-bold text-den-forest">
                {Math.round((blueprint.weeks.length / (blueprint.duration_weeks || 18)) * 100)}%
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-den-paper">
              <div className="h-full rounded-full bg-den-forest" style={{ width: `${Math.min(100, (blueprint.weeks.length / (blueprint.duration_weeks || 18)) * 100)}%` }} />
            </div>
          </section>
        )}

        {/* Parent Assessment Section */}
        <section className="space-y-4 rounded-2xl border border-den-border bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-den-gold">
            <User size={16} /> Parent Assessment
          </h2>
          {assessment ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {ASSESSMENT_FIELDS.map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-den-border bg-den-paper p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-den-gold">
                    {label}
                  </p>
                  <p className="mt-1 text-sm text-den-dark">
                    {parentAnswers[key] ? String(parentAnswers[key]) : "Not provided"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm italic text-den-muted">
              No submitted assessment found.
            </p>
          )}
        </section>

        {/* Family Intake Questionnaire Section */}
        <section className="space-y-3 rounded-2xl border border-den-border bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Intake Questionnaire Answers ({intake.length})
          </h2>
          {intake.length > 0 ? (
            <details className="group">
              <summary className="cursor-pointer text-sm font-semibold text-den-forest">
                Show {intake.length} answers
              </summary>
              <div className="mt-4 space-y-3">
                {intake.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-den-border bg-den-paper p-4"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-den-gold">
                      {item.category}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-den-forest">
                      {item.question}
                    </p>
                    <p className="mt-1 text-sm text-den-muted">
                      {Array.isArray(item.answer) && item.answer.length
                        ? item.answer.join(", ")
                        : item.answer || "Not answered"}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          ) : (
            <p className="text-sm italic text-den-muted">
              No submitted intake questionnaire found for this child.
            </p>
          )}
        </section>

        {/* Bria's Directives */}
        <section className="space-y-3 rounded-2xl border border-den-border bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Bria&apos;s Directives (Optional)
          </h2>
          <p className="text-sm text-den-muted">
            Add your professional recommendations, budget considerations, learning priorities,
            or specific areas you want addressed. These directives guide the preparation of the
            draft and remain private to the admin team.
          </p>
          <textarea
            value={briaNotes}
            onChange={(e) => setBriaNotes(e.target.value)}
            placeholder="e.g. Focus on hands-on math, keep reading under 30 minutes, add outdoor nature study on Fridays."
            className="h-28 w-full rounded-xl border border-den-border bg-den-paper p-4 text-sm outline-none focus:border-den-forest"
          />
        </section>

        {/* Interactive Blueprint Editor / View */}
        {blueprint && (
          <section className="space-y-6 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
            <div className="flex flex-col gap-3 border-b border-den-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-den-forest">
                <CheckCircle2
                  size={20}
                  className={status === "active" ? "text-green-600" : "text-den-gold"}
                />
                {status === "active"
                  ? "Published Blueprint"
                  : "Blueprint Draft — Review Required"}
              </h2>

              {isDraft && (
                <button
                  onClick={handlePublish}
                  disabled={publishing || generating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-den-terracotta px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {publishing ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  Publish to Family
                </button>
              )}
            </div>

            {isDraft ? (
              <div className="space-y-8">
                {/* Executive Summary */}
                <section className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
                    Executive Summary
                  </h3>
                  <textarea
                    value={blueprint.summary || ""}
                    onChange={(e) => updateBlueprint({ summary: e.target.value })}
                    rows={5}
                    placeholder="Write the personalized overview for this family..."
                    className="w-full rounded-xl border border-den-border bg-den-paper p-4 text-sm leading-7 outline-none focus:border-den-forest"
                  />
                </section>

                {/* Curriculum Recommendations */}
                <section className="space-y-4 border-t border-den-border pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
                      Curriculum Recommendations
                    </h3>
                    <button
                      type="button"
                      onClick={addRecommendation}
                      className="inline-flex items-center gap-2 rounded-lg border border-den-border px-3 py-2 text-xs font-bold text-den-forest hover:bg-den-paper"
                    >
                      <Plus size={14} /> Add Subject
                    </button>
                  </div>

                  {recommendations.map((item, index) => (
                    <div
                      key={index}
                      className="space-y-3 rounded-2xl border border-den-border bg-den-paper p-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-den-gold">
                          Recommendation {index + 1}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeRecommendation(index)}
                          aria-label={`Remove recommendation ${index + 1}`}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-xs font-semibold text-den-forest">
                          Subject
                          <input
                            value={item.subject || ""}
                            onChange={(e) =>
                              updateRecommendation(index, "subject", e.target.value)
                            }
                            placeholder="e.g. Mathematics"
                            className="mt-1 w-full rounded-lg border border-den-border bg-white p-3 text-sm font-normal outline-none focus:border-den-forest"
                          />
                        </label>
                        <label className="block text-xs font-semibold text-den-forest">
                          Recommended program
                          <input
                            value={item.recommended_program || ""}
                            onChange={(e) =>
                              updateRecommendation(
                                index,
                                "recommended_program",
                                e.target.value
                              )
                            }
                            placeholder="Curriculum or resource"
                            className="mt-1 w-full rounded-lg border border-den-border bg-white p-3 text-sm font-normal outline-none focus:border-den-forest"
                          />
                        </label>
                      </div>

                      <label className="block text-xs font-semibold text-den-forest">
                        Learning style / approach
                        <input
                          value={item.style || ""}
                          onChange={(e) =>
                            updateRecommendation(index, "style", e.target.value)
                          }
                          placeholder="e.g. Hands-on, visual, self-paced"
                          className="mt-1 w-full rounded-lg border border-den-border bg-white p-3 text-sm font-normal outline-none focus:border-den-forest"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-den-forest">
                        Why this is recommended
                        <textarea
                          value={item.reasoning || ""}
                          onChange={(e) =>
                            updateRecommendation(index, "reasoning", e.target.value)
                          }
                          rows={3}
                          placeholder="Explain why this recommendation fits the child and family..."
                          className="mt-1 w-full rounded-lg border border-den-border bg-white p-3 text-sm font-normal leading-6 outline-none focus:border-den-forest"
                        />
                      </label>
                    </div>
                  ))}

                  {recommendations.length === 0 && (
                    <p className="rounded-xl bg-den-paper p-4 text-sm text-den-muted">
                      No curriculum recommendations yet. Add a subject to begin.
                    </p>
                  )}
                </section>

                {/* Weekly Rhythm */}
                <section className="space-y-4 border-t border-den-border pt-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
                    Weekly Rhythm
                  </h3>
                  <p className="text-xs leading-6 text-den-muted">
                    Add one activity or learning block per line. Leave a day blank if the family
                    does not follow a school schedule that day.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {DAYS.map((day) => (
                      <label
                        key={day}
                        className="block text-xs font-bold uppercase tracking-wider text-den-forest"
                      >
                        {day}
                        <textarea
                          value={(
                            Array.isArray(weeklyRhythm[day]) ? weeklyRhythm[day] : []
                          ).join("\n")}
                          onChange={(e) => updateWeeklyDay(day, e.target.value)}
                          rows={4}
                          placeholder={"Reading\nMath\nOutdoor learning"}
                          className="mt-2 w-full rounded-lg border border-den-border bg-den-paper p-3 text-sm font-normal leading-6 normal-case tracking-normal outline-none focus:border-den-forest"
                        />
                      </label>
                    ))}
                  </div>
                </section>

                {/* Bria's Professional Tips */}
                <section className="space-y-4 border-t border-den-border pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
                      Bria&apos;s Professional Tips
                    </h3>
                    <button
                      type="button"
                      onClick={addTip}
                      className="inline-flex items-center gap-2 rounded-lg border border-den-border px-3 py-2 text-xs font-bold text-den-forest hover:bg-den-paper"
                    >
                      <Plus size={14} /> Add Tip
                    </button>
                  </div>

                  {tips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <textarea
                        value={tip || ""}
                        onChange={(e) => updateTip(index, e.target.value)}
                        rows={2}
                        placeholder="Write a practical, personalized tip for this family..."
                        className="w-full rounded-lg border border-den-border bg-den-paper p-3 text-sm leading-6 outline-none focus:border-den-forest"
                      />
                      <button
                        type="button"
                        onClick={() => removeTip(index)}
                        aria-label={`Remove tip ${index + 1}`}
                        className="rounded-lg p-3 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  {tips.length === 0 && (
                    <p className="rounded-xl bg-den-paper p-4 text-sm text-den-muted">
                      No professional tips yet. Add one when you're ready.
                    </p>
                  )}
                </section>

                <div className="rounded-xl border border-den-border bg-den-paper p-4 text-sm leading-6 text-den-muted">
                  Review every section carefully. Your changes remain in this draft until you
                  publish. Publishing makes this finalized version available to the family.
                </div>

                <div className="flex justify-end border-t border-den-border pt-6">
                  <button
                    onClick={handlePublish}
                    disabled={publishing || generating}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-den-terracotta px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {publishing ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    Publish Final Blueprint
                  </button>
                </div>
              </div>
            ) : (
              <BlueprintView data={blueprint} />
            )}
          </section>
        )}
      </div>
    </main>
  );
}