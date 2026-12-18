import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildCurriculumBatchPrompt, getPackageDuration, WEEKS_PER_BATCH } from "@/lib/curriculum/prompts";
import type { BlueprintPackage, CurriculumBlueprint, CurriculumWeek } from "@/lib/curriculum/types";

export const maxDuration = 300;

type IntakeAnswer = {
  id: number;
  category: string;
  question: string;
  answer: string[] | string;
};

function parseJson(content: string): any {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The curriculum service returned invalid JSON.");
  return JSON.parse(content.slice(start, end + 1));
}

function validateWeeks(value: unknown, expectedStart: number, expectedCount: number): CurriculumWeek[] {
  if (!Array.isArray(value) || value.length !== expectedCount) {
    throw new Error("The generated batch did not contain the expected number of weeks.");
  }

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  return value.map((week: any, index: number) => {
    const expectedWeek = expectedStart + index;
    if (week?.week_number !== expectedWeek || !Array.isArray(week.days) || week.days.length !== 5) {
      throw new Error(`Week ${expectedWeek} is incomplete. Please regenerate this batch.`);
    }
    for (const day of days) {
      const dayData = week.days.find((item: any) => item.day === day);
      if (!dayData || !Array.isArray(dayData.lessons) || dayData.lessons.length < 2) {
        throw new Error(`Week ${expectedWeek} needs at least two complete lessons for ${day}.`);
      }
      for (const lesson of dayData.lessons) {
        if (
          typeof lesson.title !== "string" ||
          typeof lesson.objective !== "string" ||
          typeof lesson.teaching_script !== "string" ||
          !Array.isArray(lesson.teaching_steps) ||
          !Array.isArray(lesson.independent_assignment) ||
          !Array.isArray(lesson.assessment)
        ) {
          throw new Error(`Week ${expectedWeek} contains an incomplete ${day} lesson.`);
        }
      }
    }
    return week as CurriculumWeek;
  });
}

async function callGroq(prompt: string): Promise<any> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not configured.");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: "You are Beaver Den's curriculum generation engine. Return valid JSON only and follow the requested schema exactly." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.55,
    }),
    signal: AbortSignal.timeout(240_000),
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Groq curriculum batch error:", response.status, details);
    throw new Error(`Curriculum generation failed with provider status ${response.status}.`);
  }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("The curriculum service returned an empty response.");
  return parseJson(content);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (!profile || !["admin", "staff"].includes(profile.role)) {
      return NextResponse.json({ error: "Staff access required." }, { status: 403 });
    }

    const body = await request.json();
    const childId = typeof body.childId === "string" ? body.childId : "";
    const briaNotes = typeof body.briaNotes === "string" ? body.briaNotes.trim() : "";
    const weekStart = Number(body.weekStart || 1);
    if (!childId || !Number.isInteger(weekStart) || weekStart < 1) {
      return NextResponse.json({ error: "A valid childId and weekStart are required." }, { status: 400 });
    }

    const { data: child, error: childError } = await supabase
      .from("children").select("id, family_id, first_name, last_name, date_of_birth")
      .eq("id", childId).maybeSingle();
    if (childError) throw childError;
    if (!child) return NextResponse.json({ error: "Child not found." }, { status: 404 });

    const { data: paidPackages, error: purchaseError } = await supabase
      .from("purchases").select("id, package, child_id, status")
      .eq("family_id", child.family_id).eq("status", "paid")
      .order("created_at", { ascending: false });
    if (purchaseError) throw purchaseError;

    const purchase = (paidPackages || []).find((item) => item.package === "annual")
      || (paidPackages || []).find((item) => item.package === "semester" && item.child_id === child.id);
    if (!purchase) return NextResponse.json({ error: "A paid package covering this child is required." }, { status: 402 });

    const packageName = purchase.package as BlueprintPackage;
    if (!["semester", "annual"].includes(packageName)) {
      return NextResponse.json({ error: "The family's package type is invalid." }, { status: 409 });
    }
    if (packageName === "semester" && purchase.child_id && purchase.child_id !== child.id) {
      return NextResponse.json({ error: "The semester package is assigned to a different child." }, { status: 403 });
    }

    const duration = getPackageDuration(packageName);
    const weekEnd = Math.min(weekStart + WEEKS_PER_BATCH - 1, duration);
    if (weekStart > duration) return NextResponse.json({ error: "All curriculum weeks have already been generated." }, { status: 409 });

    const { data: intake, error: intakeError } = await supabase
      .from("intake_responses").select("answers, status, child_id")
      .eq("child_id", child.id).eq("status", "submitted")
      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
    if (intakeError) throw intakeError;
    if (!intake || !Array.isArray(intake.answers) || intake.answers.length < 20) {
      return NextResponse.json({ error: "The child's completed 20-question questionnaire is required before generation." }, { status: 400 });
    }

    const { data: family } = await supabase
      .from("families").select("postal_code, travel_radius_miles").eq("id", child.family_id).maybeSingle();

    const { data: existingRow, error: blueprintError } = await supabase
      .from("blueprints").select("id, blueprint_data, blueprint, status, bria_notes")
      .eq("child_id", child.id).maybeSingle();
    if (blueprintError) throw blueprintError;

    const existing = (existingRow?.blueprint_data || existingRow?.blueprint || null) as Partial<CurriculumBlueprint> | null;
    const currentWeeks = Array.isArray(existing?.weeks) ? existing!.weeks! : [];
    if (currentWeeks.some((week) => week.week_number >= weekStart && week.week_number <= weekEnd)) {
      return NextResponse.json({ error: "This week range already exists. Choose the next missing batch or start a new draft." }, { status: 409 });
    }

    const ageOrGrade = child.date_of_birth
      ? `Date of birth ${child.date_of_birth}; calculate age approximately from current date.`
      : "Age/grade not provided";
    const prompt = buildCurriculumBatchPrompt({
      childName: `${child.first_name} ${child.last_name || ""}`.trim(),
      childAgeOrGrade: ageOrGrade,
      package: packageName,
      weekStart,
      weekEnd,
      parentAnswers: intake.answers as IntakeAnswer[],
      briaNotes,
      existingBlueprint: existing,
      postalCode: family?.postal_code || null,
      travelRadiusMiles: family?.travel_radius_miles || null,
    });

    const generated = await callGroq(prompt);
    const weeks = validateWeeks(generated.weeks, weekStart, weekEnd - weekStart + 1);
    const mergedWeeks = [...currentWeeks, ...weeks].sort((a, b) => a.week_number - b.week_number);

    const blueprint: CurriculumBlueprint = {
      schema_version: 1,
      package: packageName,
      duration_weeks: duration,
      child: {
        name: `${child.first_name} ${child.last_name || ""}`.trim(),
        age_or_grade: ageOrGrade,
        interests: [],
        learning_preferences: [],
      },
      family_summary: typeof generated.family_summary === "string" ? generated.family_summary : existing?.family_summary || "",
      summary: typeof generated.family_summary === "string" ? generated.family_summary : (existing as any)?.summary || "",
      educational_priorities: Array.isArray(generated.educational_priorities) ? generated.educational_priorities : existing?.educational_priorities || [],
      teaching_approach: Array.isArray(generated.teaching_approach) ? generated.teaching_approach : existing?.teaching_approach || [],
      curriculum_recommendations: Array.isArray(generated.curriculum_recommendations) ? generated.curriculum_recommendations : existing?.curriculum_recommendations || [],
      weekly_rhythm: generated.weekly_rhythm || existing?.weekly_rhythm || {},
      weeks: mergedWeeks,
      local_learning: Array.isArray(generated.local_learning) ? generated.local_learning : existing?.local_learning || [],
      parent_guidance: Array.isArray(generated.parent_guidance) ? generated.parent_guidance : existing?.parent_guidance || [],
      bria_notes: briaNotes,
    };

    const progress = {
      target_weeks: duration,
      completed_weeks: mergedWeeks.map((week) => week.week_number),
      next_week: mergedWeeks.length + 1,
      updated_at: new Date().toISOString(),
    };

    const update = {
      blueprint: blueprint,
      blueprint_data: blueprint,
      package: packageName,
      blueprint_version: (existingRow as any)?.blueprint_version || 1,
      generation_progress: progress,
      generated_at: new Date().toISOString(),
      status: "draft",
      bria_notes: briaNotes || existingRow?.bria_notes || null,
      updated_at: new Date().toISOString(),
    };

    if (existingRow?.id) {
      const { error } = await supabase.from("blueprints").update(update).eq("id", existingRow.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("blueprints").insert({ child_id: child.id, ...update, created_at: new Date().toISOString() });
      if (error) throw error;
    }

    return NextResponse.json({
      success: true,
      status: "draft",
      package: packageName,
      generatedWeeks: weeks.map((week) => week.week_number),
      completedWeeks: progress.completed_weeks,
      nextWeek: progress.next_week,
      totalWeeks: duration,
      blueprint,
    });
  } catch (error) {
    console.error("Curriculum batch generation error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Curriculum generation failed.",
    }, { status: 500 });
  }
}
