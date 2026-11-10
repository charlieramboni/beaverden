
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Blueprint = {
  summary: string;
  curriculum_recommendations: Array<{
    subject: string;
    recommended_program: string;
    style: string;
    reasoning: string;
  }>;
  weekly_rhythm: Record<string, string[]>;
  bria_pro_tips: string[];
};

function parseBlueprint(text: string): Blueprint | null {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end <= start) return null;

    const parsed = JSON.parse(text.slice(start, end + 1));

    if (
      typeof parsed?.summary !== "string" ||
      !Array.isArray(parsed?.curriculum_recommendations) ||
      !Array.isArray(parsed?.bria_pro_tips) ||
      !parsed?.weekly_rhythm ||
      typeof parsed.weekly_rhythm !== "object"
    ) {
      return null;
    }

    return parsed as Blueprint;
  } catch {
    return null;
  }
}

async function callGroq(prompt: string): Promise<Blueprint> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content:
              "You are an expert homeschool educational consultant. Follow the user's instructions carefully and return valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: {
          type: "json_object",
        },
        temperature: 0.7,
      }),
    }
  );

  if (!response.ok) {
    const details = await response.text();
    console.error("Groq API error:", response.status, details);
    throw new Error(`Groq returned an error (${response.status}).`);
  }

  const data = await response.json();
  const generatedText = data.choices?.[0]?.message?.content || "";

  const blueprint = parseBlueprint(generatedText);

  if (!blueprint) {
    console.error("Groq returned invalid blueprint JSON:", generatedText);
    throw new Error("Groq did not return a valid blueprint.");
  }

  return blueprint;
}

function buildPrompt(
  childName: string,
  assessment: Record<string, unknown>,
  intake: Array<Record<string, unknown>>,
  briaNotes: string
) {
  const intakeText = intake
    .map((item) => {
      const answer = Array.isArray(item.answer)
        ? item.answer.join(", ")
        : String(item.answer ?? "(No answer)");

      return `- ${item.question}: ${answer}`;
    })
    .join("\n");

  return `You are an expert homeschool educational consultant creating a detailed, personalized homeschool blueprint.

CHILD:
${childName}

CHILD ASSESSMENT (submitted by parent):
${JSON.stringify(assessment, null, 2)}

FAMILY INTAKE QUESTIONNAIRE (20 questions submitted by parent):
${intakeText || "(No family intake answers found.)"}

BRIA'S CONSULTANT DIRECTIVES:
${briaNotes || "Create a balanced, interest-led homeschool plan and rhythm."}

INSTRUCTIONS:
1. Use the child's actual assessment and family intake to personalize every recommendation.
2. Respect the family's goals, schedule, budget, experience, and preferences wherever provided.
3. Incorporate Bria's consultant directives.
4. Explain why each curriculum recommendation fits this particular child.
5. Do not invent information that the family did not provide.
6. If information is missing, acknowledge the uncertainty rather than making assumptions.
7. Create a practical Monday-through-Friday weekly rhythm.
8. Make the plan realistic for the family's circumstances, not a generic school schedule.

Respond with JSON ONLY, with this structure:
{
  "summary": "A personalized two-sentence family summary and core educational focus.",
  "curriculum_recommendations": [
    {
      "subject": "Math",
      "recommended_program": "Program Name",
      "style": "Short learning style label",
      "reasoning": "Why this recommendation fits this child and family."
    },
    {
      "subject": "Language Arts & Reading",
      "recommended_program": "Program Name",
      "style": "Short learning style label",
      "reasoning": "Why this recommendation fits this child and family."
    },
    {
      "subject": "History & Social Studies",
      "recommended_program": "Program Name",
      "style": "Short learning style label",
      "reasoning": "Why this recommendation fits this child and family."
    },
    {
      "subject": "Science & Nature Study",
      "recommended_program": "Program Name",
      "style": "Short learning style label",
      "reasoning": "Why this recommendation fits this child and family."
    }
  ],
  "weekly_rhythm": {
    "monday": ["Activity", "Activity", "Activity"],
    "tuesday": ["Activity", "Activity", "Activity"],
    "wednesday": ["Activity", "Activity", "Activity"],
    "thursday": ["Activity", "Activity", "Activity"],
    "friday": ["Activity", "Activity", "Activity"]
  },
  "bria_pro_tips": [
    "Practical personalized tip for the parent.",
    "Practical personalized tip for handling challenges."
  ]
}`;
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // 1. Authenticate the user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Verify staff/admin permissions.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    if (!profile || !["admin", "staff"].includes(profile.role)) {
      return NextResponse.json(
        { error: "Staff access required." },
        { status: 403 }
      );
    }

    // 3. Read the child ID and Bria's directives.
    const body = await req.json();
    const childId = body.childId;
    const briaNotes =
      typeof body.briaNotes === "string"
        ? body.briaNotes.trim()
        : "";

    if (!childId || typeof childId !== "string") {
      return NextResponse.json(
        { error: "A valid childId is required." },
        { status: 400 }
      );
    }

    // 4. Retrieve the child.
    const { data: child, error: childError } = await supabase
      .from("children")
      .select("id, family_id, first_name, last_name")
      .eq("id", childId)
      .maybeSingle();

    if (childError) throw childError;

    if (!child) {
      return NextResponse.json(
        { error: "Child not found." },
        { status: 404 }
      );
    }

    // 5. Require a Stripe-confirmed paid purchase for this family.
    const { data: paidPurchase, error: purchaseError } = await supabase
      .from("purchases")
      .select("id, package, status")
      .eq("family_id", child.family_id)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (purchaseError) throw purchaseError;

    if (!paidPurchase) {
      return NextResponse.json(
        {
          error:
            "This family has not purchased a homeschool plan yet. Blueprint generation is available after payment is confirmed.",
        },
        { status: 402 }
      );
    }

    const childName = `${child.first_name} ${child.last_name}`.trim();

    // 6. Retrieve the child's submitted assessment.
    const { data: assessment, error: assessmentError } =
      await supabase
        .from("assessments")
        .select("id, answers, status, submitted_at")
        .eq("child_id", child.id)
        .eq("status", "submitted")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (assessmentError) throw assessmentError;

    if (!assessment) {
      return NextResponse.json(
        {
          error:
            "This child does not have a submitted assessment yet.",
        },
        { status: 400 }
      );
    }

    // 7. Find the parent accounts belonging to this family.
    const { data: familyMembers, error: membersError } =
      await supabase
        .from("family_members")
        .select("profile_id")
        .eq("family_id", child.family_id);

    if (membersError) throw membersError;

    const parentIds = [
      ...new Set(
        (familyMembers || [])
          .map((member) => member.profile_id)
          .filter(Boolean)
      ),
    ];

    if (parentIds.length === 0) {
      return NextResponse.json(
        { error: "No parent accounts were found for this family." },
        { status: 400 }
      );
    }

    // 8. Retrieve the latest submitted family intake.
    const { data: intakeResponse, error: intakeError } =
      await supabase
        .from("intake_responses")
        .select("answers, status, updated_at")
        .in("user_id", parentIds)
        .eq("status", "submitted")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (intakeError) throw intakeError;

    if (
      !intakeResponse ||
      !Array.isArray(intakeResponse.answers)
    ) {
      return NextResponse.json(
        {
          error:
            "The family has no submitted 20-question intake on file. Complete the family intake before generating a blueprint.",
        },
        { status: 400 }
      );
    }

    // 9. Build the prompt from saved database records.
    const prompt = buildPrompt(
      childName,
      assessment.answers as Record<string, unknown>,
      intakeResponse.answers as Array<Record<string, unknown>>,
      briaNotes
    );

    // 10. Generate the blueprint with Groq.
    const blueprint = await callGroq(prompt);

    // 11. Save the result as a draft for Bria to review.
    const row = {
      assessment_id: assessment.id,
      blueprint: blueprint,
      blueprint_data: blueprint,
      status: "draft",
      bria_notes: briaNotes || null,
      updated_at: new Date().toISOString(),
    };

    const { data: existing, error: existingError } =
      await supabase
        .from("blueprints")
        .select("id")
        .eq("child_id", child.id)
        .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
      const { error: updateError } = await supabase
        .from("blueprints")
        .update(row)
        .eq("id", existing.id);

      if (updateError) throw updateError;
    } else {
      const { error: insertError } = await supabase
        .from("blueprints")
        .insert({
          child_id: child.id,
          ...row,
          created_at: new Date().toISOString(),
        });

      if (insertError) throw insertError;
    }

    return NextResponse.json({
      success: true,
      source: "groq",
      status: "draft",
      childName,
      blueprint,
    });
  } catch (err: unknown) {
    console.error("Error generating blueprint:", err);

    const message =
      err instanceof Error
        ? err.message
        : "Failed to generate blueprint.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
