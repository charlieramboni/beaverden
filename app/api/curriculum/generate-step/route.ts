import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listLibrary } from "@/lib/pdf-library";
import { SCHOOL_DAYS, getMilestoneWeeks, getPackageDuration, includesSummerTrack } from "@/lib/curriculum/config";
import { CurriculumGenerationError, generateValidated, stepBudgetMs } from "@/lib/curriculum/generator";
import {
  buildDayPrompt,
  buildLessonRepairPrompt,
  buildQuarterAssessmentPrompt,
  buildScopePrompt,
  buildSummerPrompt,
  buildWeekOverviewPrompt,
  withFeedback,
  type FamilyContext,
  type IntakeAnswer,
} from "@/lib/curriculum/prompts";
import {
  assembleWeek,
  assessmentLabel,
  pendingAssessmentWeek,
  finishDraft,
  validateDayDraft,
  validateRepairedLesson,
  validateQuarterAssessment,
  validateScope,
  validateSummer,
  validateWeekOverview,
} from "@/lib/curriculum/validate";
import type {
  BlueprintPackage,
  CurriculumBlueprint,
  CurriculumWeek,
  DayDraft,
  GenerationProgress,
  SchoolDay,
  WeekInProgress,
} from "@/lib/curriculum/types";

// One call = ONE step of the program: the year map, one week's plan, the five
// days of that week (written in parallel), a quarter test, or the summer track.
// The admin page calls this in a loop until it says "done".
// Every step is saved before it returns, so a closed tab or an error never
// loses finished work, and the next call picks up exactly where it stopped.

export const runtime = "nodejs";
export const maxDuration = 300;

class HttpError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// Generating one step can take a minute or more. We start the response
// immediately and send a space every 15 seconds so browsers and hosts
// never decide the connection is dead. The real answer (or error) arrives as
// JSON at the end; leading spaces are ignored by JSON.parse.
function streamResult(run: () => Promise<Record<string, unknown>>) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(" "));
      const ping = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(" "));
        } catch {
          /* stream already closed */
        }
      }, 15_000);
      try {
        const payload = await run();
        controller.enqueue(encoder.encode(JSON.stringify(payload)));
      } catch (error) {
        const status = error instanceof HttpError ? error.status : 500;
        if (!(error instanceof HttpError)) console.error("Curriculum generation error:", error);
        const message = error instanceof Error ? error.message : "Curriculum generation failed.";
        controller.enqueue(encoder.encode(JSON.stringify({ error: message, status })));
      } finally {
        clearInterval(ping);
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

function ageInYears(dateOfBirth: string | null | undefined): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 && age < 25 ? age : null;
}

function describeAgeOrGrade(age: number | null) {
  if (age === null) return "Age/grade not provided. Rely on the levels stated in the child assessment.";
  const grade = age - 5;
  const gradeText =
    grade < 0 ? "preschool age" : grade === 0 ? "about kindergarten" : grade > 12 ? "high-school age or older" : `about grade ${grade} in the US system`;
  return `Age ${age} (${gradeText}). The child assessment's stated reading and math levels take priority over age.`;
}

function estimatedGradeNumber(age: number | null): number | null {
  return age === null ? null : Math.max(0, age - 5);
}

// A short list of library PDFs near the child's level so the model can attach real files.
async function loadLibrary(age: number | null) {
  const items = await listLibrary().catch(() => []);
  if (items.length === 0) return { catalog: "", allowed: null as Set<string> | null };

  const grade = estimatedGradeNumber(age);
  const relevant = items.filter((item) => {
    if (grade === null) return true;
    const match = item.grade.match(/\d+/);
    if (!match) return true; // general items (resets, planners) suit everyone
    return Math.abs(Number(match[0]) - grade) <= 1;
  });

  const chosen = (relevant.length ? relevant : items).slice(0, 160);
  return {
    catalog: chosen.map((item) => `${item.file} | ${item.subject} | ${item.title}`).join("\n"),
    allowed: new Set(chosen.map((item) => item.file)),
  };
}

function recapOfWeek(week: CurriculumWeek | undefined): string | null {
  if (!week) return null;
  const lessons = week.days
    .map((day) => `${day.day}: ${day.lessons.map((lesson) => `${lesson.subject} - ${lesson.title}`).join("; ")}`)
    .join("\n");
  return `Week ${week.week_number} "${week.theme}". Goals: ${week.learning_goals.join("; ")}\n${lessons}`;
}

function booksSoFar(weeks: CurriculumWeek[]): string[] {
  const byTitle = new Map<string, number[]>();
  for (const week of weeks) {
    const book = week.current_book;
    if (!book?.title) continue;
    const key = `${book.title} by ${book.author}`;
    byTitle.set(key, [...(byTitle.get(key) || []), week.week_number]);
  }
  return [...byTitle.entries()].map(([book, list]) => `${book} (weeks ${list.join(", ")})`);
}

function buildProgress(bp: CurriculumBlueprint | null, pkg: BlueprintPackage, label: string): GenerationProgress {
  const totalWeeks = getPackageDuration(pkg);
  const summerRequired = includesSummerTrack(pkg);
  const milestones = getMilestoneWeeks(pkg);
  const completedWeeks = bp?.weeks?.length ?? 0;
  const hasScope = Boolean(bp?.plan_map?.length);
  const summerDone = summerRequired ? Boolean(bp?.summer_track?.length) : true;
  const testsDone = bp?.quarter_assessments?.length ?? 0;
  const pendingTest = bp ? pendingAssessmentWeek(pkg, bp.weeks, bp.quarter_assessments) : null;

  // A week in progress counts in sixths: its plan, then each of its five days.
  const wip = bp?.week_in_progress;
  const wipFraction = wip ? (1 + Object.keys(wip.days || {}).length) / 6 : 0;

  const units = 1 + totalWeeks + milestones.length + (summerRequired ? 1 : 0);
  const finished = (hasScope ? 1 : 0) + completedWeeks + wipFraction + testsDone + (summerRequired && summerDone ? 1 : 0);

  let step: GenerationProgress["step"] = "complete";
  if (!hasScope) step = "scope";
  else if (pendingTest !== null) step = "assessment";
  else if (completedWeeks < totalWeeks) step = "week";
  else if (!summerDone) step = "summer";

  return {
    step,
    completedWeeks,
    totalWeeks,
    summerDone,
    summerRequired,
    percent: Math.min(100, Math.round((finished / units) * 100)),
    label,
  };
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // ---- Who is asking? Staff only. ----
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) throw new HttpError("Unauthorized", 401);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (!profile || !["admin", "staff"].includes(profile.role)) throw new HttpError("Staff access required.", 403);

    // ---- Request ----
    const body = await request.json().catch(() => ({}));
    const childId = typeof body.childId === "string" ? body.childId : "";
    const briaNotesInput = typeof body.briaNotes === "string" ? body.briaNotes.trim() : "";
    const restart = body.restart === true;
    if (!childId) throw new HttpError("A valid childId is required.", 400);

    // ---- Child and what the family paid for ----
    const { data: child, error: childError } = await supabase
      .from("children")
      .select("id, family_id, first_name, last_name, date_of_birth")
      .eq("id", childId)
      .maybeSingle();
    if (childError) throw childError;
    if (!child) throw new HttpError("Child not found.", 404);

    const { data: paid, error: purchaseError } = await supabase
      .from("purchases")
      .select("package, child_id")
      .eq("family_id", child.family_id)
      .eq("status", "paid")
      .order("created_at", { ascending: false });
    if (purchaseError) throw purchaseError;

    // Annual covers every child in the family. Semester covers only the child it was bought for.
    const purchases = (paid || []) as Array<{ package: string; child_id?: string | null }>;
    const purchase =
      purchases.find((item) => item.package === "annual") ||
      purchases.find((item) => item.package === "semester" && item.child_id === child.id);
    if (!purchase) throw new HttpError("A paid package covering this child is required before generating a curriculum.", 402);

    const pkg = purchase.package as BlueprintPackage;
    if (pkg !== "annual" && pkg !== "semester") throw new HttpError("The family's package type is invalid.", 409);
    const duration = getPackageDuration(pkg);

    // ---- The child's assessment ----
    const { data: assessment, error: assessmentError } = await supabase
      .from("assessments")
      .select("id, answers")
      .eq("child_id", child.id)
      .eq("status", "submitted")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (assessmentError) throw assessmentError;
    if (!assessment) throw new HttpError("This child does not have a submitted assessment yet.", 400);

    // ---- The family's 20-question intake (child-specific first, then any parent's) ----
    let intakeAnswers: IntakeAnswer[] | null = null;

    const { data: childIntake, error: childIntakeError } = await supabase
      .from("intake_responses")
      .select("answers")
      .eq("child_id", child.id)
      .eq("status", "submitted")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (childIntakeError) throw childIntakeError;
    if (childIntake && Array.isArray(childIntake.answers)) intakeAnswers = childIntake.answers as IntakeAnswer[];

    if (!intakeAnswers) {
      const { data: members, error: membersError } = await supabase
        .from("family_members")
        .select("profile_id")
        .eq("family_id", child.family_id);
      if (membersError) throw membersError;
      const parentIds = [...new Set((members || []).map((m) => m.profile_id).filter(Boolean))];

      if (parentIds.length) {
        const { data: familyIntake, error: familyIntakeError } = await supabase
          .from("intake_responses")
          .select("answers")
          .in("user_id", parentIds)
          .eq("status", "submitted")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (familyIntakeError) throw familyIntakeError;
        if (familyIntake && Array.isArray(familyIntake.answers)) intakeAnswers = familyIntake.answers as IntakeAnswer[];
      }
    }

    if (!intakeAnswers || intakeAnswers.length < 20) {
      throw new HttpError("The family's completed 20-question intake is required before generating a curriculum.", 400);
    }

    // ---- Optional family details (columns may not exist yet; that is fine) ----
    const { data: family } = await supabase
      .from("families")
      .select("postal_code, travel_radius_miles")
      .eq("id", child.family_id)
      .maybeSingle();

    // ---- Where did we leave off? ----
    const { data: row, error: rowError } = await supabase
      .from("blueprints")
      .select("id, status, blueprint_data, blueprint, bria_notes, updated_at")
      .eq("child_id", child.id)
      .maybeSingle();
    if (rowError) throw rowError;

    const stored = (row?.blueprint_data || row?.blueprint || null) as Partial<CurriculumBlueprint> | null;
    // Only continue a draft built by this engine for this package. Anything else
    // (the old summary-only blueprint, a different package) starts fresh.
    const continuing =
      !restart && stored && stored.schema_version === 3 && stored.package === pkg && Array.isArray(stored.plan_map) && stored.plan_map.length === duration;
    const existingBp: CurriculumBlueprint | null = continuing
      ? { ...(stored as CurriculumBlueprint), quarter_assessments: (stored as CurriculumBlueprint).quarter_assessments || [] }
      : null;

    const briaNotes = briaNotesInput || existingBp?.bria_notes || row?.bria_notes || "";
    const age = ageInYears(child.date_of_birth);
    const childName = `${child.first_name} ${child.last_name || ""}`.trim();
    const library = await loadLibrary(age);

    const ctx: FamilyContext = {
      childName,
      childAgeOrGrade: describeAgeOrGrade(age),
      package: pkg,
      parentAnswers: intakeAnswers,
      childAssessment: (assessment.answers as Record<string, unknown>) || null,
      briaNotes,
      postalCode: family?.postal_code ?? null,
      travelRadiusMiles: family?.travel_radius_miles ?? null,
      libraryCatalog: library.catalog,
    };

    // ---- Run exactly one step (streamed so the connection stays alive) ----
    const run = async () => {
      let bp: CurriculumBlueprint | null = existingBp;
      let label = "";
      const progressNow = buildProgress(bp, pkg, "");

      const programContext = (b: CurriculumBlueprint) => ({
        summary: b.summary,
        educational_priorities: b.educational_priorities,
        teaching_approach: b.teaching_approach,
        curriculum_recommendations: b.curriculum_recommendations,
        weekly_rhythm: b.weekly_rhythm,
        quarter_milestones: b.quarter_milestones,
      });

      if (!bp) {
        // STEP 1: the whole-year map.
        const scope = await generateValidated({
          label: "The year plan",
          temperature: 0.5,
          buildPrompt: (feedback) => withFeedback(buildScopePrompt(ctx), feedback),
          validate: (raw) => validateScope(raw, pkg),
        });

        bp = {
          schema_version: 3,
          package: pkg,
          duration_weeks: duration,
          generated_at: new Date().toISOString(),
          child: { name: childName, age_or_grade: ctx.childAgeOrGrade },
          summary: scope.summary,
          family_summary: scope.summary,
          educational_priorities: scope.educational_priorities,
          teaching_approach: scope.teaching_approach,
          how_to_use: scope.how_to_use,
          curriculum_recommendations: scope.curriculum_recommendations,
          weekly_rhythm: scope.weekly_rhythm,
          bria_pro_tips: scope.bria_pro_tips,
          parent_guidance: scope.parent_guidance,
          quarter_milestones: scope.quarter_milestones,
          supply_list: scope.supply_list,
          local_learning: scope.local_learning,
          plan_map: scope.plan_map,
          weeks: [],
          week_in_progress: null,
          quarter_assessments: [],
          bria_notes: briaNotes,
        };
        label = `Planned all ${duration} weeks. Planning Week 1 next.`;
      } else if (progressNow.step === "assessment") {
        // STEP: the cumulative test that closes a quarter (or a third of the semester).
        const current = bp;
        const afterWeek = pendingAssessmentWeek(pkg, current.weeks, current.quarter_assessments)!;
        const { label: testLabel, weeksCovered, start } = assessmentLabel(pkg, afterWeek);
        const test = await generateValidated({
          label: `The ${testLabel} test`,
          temperature: 0.4,
          buildPrompt: (feedback) =>
            withFeedback(
              buildQuarterAssessmentPrompt(ctx, {
                label: testLabel,
                afterWeek,
                weeksCovered,
                weeks: current.plan_map.filter((w) => w.week_number >= start && w.week_number <= afterWeek),
              }),
              feedback
            ),
          validate: (raw) => validateQuarterAssessment(raw, testLabel, afterWeek, weeksCovered),
        });
        current.quarter_assessments = [...current.quarter_assessments.filter((a) => a.after_week !== afterWeek), test].sort(
          (a, b) => a.after_week - b.after_week
        );
        label = `${testLabel} test written (weeks ${weeksCovered}).`;
      } else if (progressNow.step === "week") {
        const current = bp;
        const have = new Set(current.weeks.map((w) => w.week_number));
        let weekNumber = 1;
        while (have.has(weekNumber)) weekNumber += 1;

        const planWeek = current.plan_map[weekNumber - 1];
        const nextWeek = current.plan_map[weekNumber] ?? null;
        const previousWeekRecap = recapOfWeek(current.weeks.find((w) => w.week_number === weekNumber - 1));
        const program = programContext(current);
        const existingWip = current.week_in_progress?.week_number === weekNumber ? current.week_in_progress : null;

        if (!existingWip) {
          // STEP 2a: plan the week (what each day holds, the quiz, the project, the book).
          const overview = await generateValidated({
            label: `Week ${weekNumber} plan`,
            temperature: 0.55,
            buildPrompt: (feedback) =>
              withFeedback(
                buildWeekOverviewPrompt(ctx, {
                  week: planWeek,
                  nextWeek,
                  program,
                  previousWeekRecap,
                  booksSoFar: booksSoFar(current.weeks),
                }),
                feedback
              ),
            validate: (raw) => validateWeekOverview(raw, weekNumber),
          });
          current.week_in_progress = { week_number: weekNumber, overview, days: {} };
          label = `Week ${weekNumber} planned: ${overview.theme}. Writing its five days next.`;
        } else {
          // STEP 2b: write every missing day of this week at the same time. Good
          // lessons are kept; only lessons that fall short are rewritten, one by one.
          const wip: WeekInProgress = existingWip;
          const drafts = (wip.drafts = wip.drafts || {});
          const stepDeadline = Date.now() + stepBudgetMs();
          const timeLeft = () => Math.max(0, stepDeadline - Date.now());
          const book = wip.overview.current_book ? `${wip.overview.current_book.title} by ${wip.overview.current_book.author}` : null;
          const missing = SCHOOL_DAYS.filter((day) => !wip.days[day]) as SchoolDay[];
          let progressed = false;
          let fixedLessons = 0;

          const writeDay = async (day: SchoolDay) => {
            let draft = drafts[day];
            if (!draft) {
              draft = await generateValidated<DayDraft>({
                label: `Week ${weekNumber} ${day}`,
                temperature: 0.55,
                budgetMs: timeLeft(),
                buildPrompt: (feedback) =>
                  withFeedback(buildDayPrompt(ctx, { day, overview: wip.overview, weekEntry: planWeek, program, previousWeekRecap }), feedback),
                validate: (raw) => validateDayDraft(raw, day, wip.overview.day_plan[day].lessons, weekNumber, library.allowed),
              });
              drafts[day] = draft;
              progressed = true;
            }
            const current: DayDraft = draft;

            const fixes = await Promise.allSettled(
              current.pending.map((item) => {
                const where = `Week ${weekNumber} ${day} lesson ${item.index + 1}`;
                return generateValidated({
                  label: where,
                  temperature: 0.5,
                  budgetMs: timeLeft(),
                  maxAttempts: 2,
                  buildPrompt: (feedback) =>
                    withFeedback(
                      buildLessonRepairPrompt(ctx, { day, weekNumber, theme: wip.overview.theme, reason: item.reason, lesson: item.raw, book }),
                      feedback
                    ),
                  validate: (raw) => validateRepairedLesson(raw, where, library.allowed),
                });
              })
            );
            let dayError: unknown = null;
            fixes.forEach((result, i) => {
              const item = current.pending[i];
              if (result.status === "fulfilled") {
                current.lessons[item.index] = result.value;
                progressed = true;
                fixedLessons += 1;
              } else {
                item.attempts += 1;
                if (!dayError) dayError = result.reason;
              }
            });
            current.pending = current.pending.filter((item) => !current.lessons[item.index]);

            const finished = finishDraft(current);
            if (finished) {
              wip.days[day] = finished;
              delete drafts[day];
              return;
            }
            throw dayError ?? new CurriculumGenerationError(`Week ${weekNumber} ${day} is not finished yet.`);
          };

          const results = await Promise.allSettled(missing.map(writeDay));
          const firstError = results.find((r): r is PromiseRejectedResult => r.status === "rejected")?.reason;
          // Nothing moved forward at all: report the problem instead of looping forever.
          if (!progressed) throw firstError ?? new CurriculumGenerationError(`Week ${weekNumber} could not be written.`);

          const stillMissing = SCHOOL_DAYS.filter((day) => !wip.days[day]);
          if (stillMissing.length === 0) {
            const week = assembleWeek({ ...wip, drafts: undefined });
            current.weeks = [...current.weeks.filter((w) => w.week_number !== weekNumber), week].sort((a, b) => a.week_number - b.week_number);
            current.week_in_progress = null;
            label = `Week ${weekNumber} of ${duration} finished: ${week.theme}`;
          } else {
            current.week_in_progress = wip;
            const done = SCHOOL_DAYS.filter((day) => wip.days[day]);
            const repairing = Object.values(drafts).reduce((n, d) => n + (d?.pending.length || 0), 0);
            label = `Week ${weekNumber}: ${done.length} of 5 days finished${fixedLessons ? `, ${fixedLessons} lesson${fixedLessons > 1 ? "s" : ""} strengthened` : ""}${repairing ? `, ${repairing} still being strengthened` : ""}.`;
          }
        }
        current.bria_notes = briaNotes;
      } else if (progressNow.step === "summer") {
        // STEP 3: the light summer refresher track (annual only).
        const current = bp;
        const summer = await generateValidated({
          label: "The summer track",
          temperature: 0.6,
          buildPrompt: (feedback) =>
            withFeedback(
              buildSummerPrompt(ctx, {
                blueprint: {
                  summary: current.summary,
                  educational_priorities: current.educational_priorities,
                  curriculum_recommendations: current.curriculum_recommendations,
                },
                planMap: current.plan_map,
              }),
              feedback
            ),
          validate: validateSummer,
        });
        current.summer_track = summer.summer_track;
        current.summer_guidance = summer.summer_guidance;
        label = "Summer refresher track written.";
      } else {
        // Nothing left to do.
        return {
          success: true,
          done: true,
          status: row?.status ?? "draft",
          progress: buildProgress(bp, pkg, "The full curriculum is already generated."),
        };
      }

      bp.generated_at = new Date().toISOString();
      const progress = buildProgress(bp, pkg, label);
      const done = progress.step === "complete";

      // ---- Save (with a guard so two runs cannot overwrite each other) ----
      const save: Record<string, unknown> = {
        blueprint_data: bp,
        status: "draft",
        bria_notes: briaNotes || null,
        assessment_id: assessment.id,
        updated_at: new Date().toISOString(),
      };
      // Keep the older "blueprint" column in step once the program is whole.
      if (done) save.blueprint = bp;

      if (row?.id) {
        let query = supabase.from("blueprints").update(save).eq("id", row.id);
        if (row.updated_at) query = query.eq("updated_at", row.updated_at);
        const { data: saved, error: saveError } = await query.select("id");
        if (saveError) throw saveError;
        if (!saved || saved.length === 0) {
          throw new HttpError("Another generation is already running for this child. Wait for it to finish, then reload the page.", 409);
        }
      } else {
        const { error: insertError } = await supabase.from("blueprints").insert({
          child_id: child.id,
          ...save,
          blueprint: bp,
          created_at: new Date().toISOString(),
        });
        if (insertError) throw insertError;
      }

      return { success: true, done, status: "draft", progress };
    };

    return streamResult(run);
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Curriculum generation error:", error);
    const message =
      error instanceof CurriculumGenerationError || error instanceof Error ? error.message : "Curriculum generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
