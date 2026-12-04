import type {
  BlueprintPackage,
  CurriculumBlueprint,
  CurriculumWeek,
} from "./types";

export const WEEKS_PER_BATCH = 3;

export function getPackageDuration(pkg: BlueprintPackage): 18 | 36 {
  return pkg === "annual" ? 36 : 18;
}

export function buildCurriculumBatchPrompt(input: {
  childName: string;
  childAgeOrGrade: string;
  package: BlueprintPackage;
  weekStart: number;
  weekEnd: number;
  parentAnswers: Array<{ id: number; category: string; question: string; answer: string[] | string }>;
  briaNotes: string;
  existingBlueprint?: Partial<CurriculumBlueprint> | null;
  postalCode?: string | null;
  travelRadiusMiles?: number | null;
}) {
  const duration = getPackageDuration(input.package);
  const answers = input.parentAnswers
    .map((item) => {
      const answer = Array.isArray(item.answer) ? item.answer.join(", ") : item.answer;
      return `Q${item.id} [${item.category}] ${item.question}\nAnswer: ${answer || "(not provided)"}`;
    })
    .join("\n\n");

  return `You are Beaver Den's expert homeschool curriculum design engine. Create practical, genuinely teachable curriculum, not generic advice.

PACKAGE: ${input.package}
TOTAL PROGRAM LENGTH: ${duration} weeks
GENERATE ONLY WEEKS ${input.weekStart} THROUGH ${input.weekEnd}, inclusive.
CHILD: ${input.childName}
AGE / GRADE: ${input.childAgeOrGrade || "Not provided"}
FAMILY POSTAL CODE: ${input.postalCode || "Not provided"}
FAMILY TRAVEL RADIUS: ${input.travelRadiusMiles ? `${input.travelRadiusMiles} miles` : "Not provided"}

PARENT QUESTIONNAIRE:
${answers || "(No answers supplied.)"}

BRIA'S PROFESSIONAL NOTES AND DIRECTIVES:
${input.briaNotes || "(No additional notes supplied.)"}

PREVIOUS BLUEPRINT CONTEXT:
${input.existingBlueprint ? JSON.stringify({
    family_summary: input.existingBlueprint.family_summary,
    educational_priorities: input.existingBlueprint.educational_priorities,
    teaching_approach: input.existingBlueprint.teaching_approach,
    curriculum_recommendations: input.existingBlueprint.curriculum_recommendations,
    weeks: input.existingBlueprint.weeks?.map((week) => ({
      week_number: week.week_number,
      theme: week.theme,
      learning_goals: week.learning_goals,
    })),
  }, null, 2) : "(This is the first batch.)"}

NON-NEGOTIABLE DESIGN RULES:
1. Return valid JSON only, with a top-level "weeks" array containing exactly ${input.weekEnd - input.weekStart + 1} weeks. Do not include markdown fences.
2. Every requested week must have five school days, Monday through Friday.
3. Each day should normally contain 2–4 meaningful core lessons, with a realistic balance of math, language arts, science, history/social studies, or another stated priority. Each core lesson must contain step-by-step teaching instructions: objective, realistic duration, materials, parent preparation, a plain-language teaching script, numbered teaching steps, guided practice, independent work, assessment, support and extension options.
4. Make assignments specific enough that a parent can hand them to the child. Include original printable task content and answer keys where appropriate; do not merely say "complete a worksheet".
5. Integrate math, reading, writing, science, history/social studies, arts, physical education, movement, nature/outdoor learning, life skills, practical problem-solving, critical thinking, creativity, and social/community learning across the week. Do not force every domain into every day.
6. Connect learning to the child's stated interests, age/grade, goals, preferences, challenges, available time, budget, and family schedule. Do not invent diagnoses, abilities, or personal facts.
7. Use affordable household materials and free options by default. Do not require paid subscriptions or purchases. Do not invent specific local businesses, events, opening hours, or programs. If postal-code-specific places cannot be verified, suggest a type of local venue and label it as a suggestion to research.
8. Build a coherent progression from earlier weeks. Avoid repeating the same activities with superficial changes. Do not assume mastery; include review and evidence of learning.
9. Give the parent enough information to teach the lesson confidently. Explain what to say, demonstrate, ask, watch for, and do if the child struggles.
10. Keep daily workloads realistic for the family's stated homeschool time. Include flexibility and meaningful breaks.
11. Use accurate, age-appropriate content. Do not fabricate facts, sources, or curriculum standards.
12. Do not output placeholders such as "Activity", "worksheet", "discuss topic", or "research this". Provide the actual activity and prompts.

JSON SHAPE:
{
  "family_summary": "Short, personalized summary.",
  "educational_priorities": ["..."],
  "teaching_approach": ["..."],
  "curriculum_recommendations": [
    {"subject":"Math","recommendation":"...","rationale":"..."}
  ],
  "weekly_rhythm": {"Monday":["..."],"Tuesday":["..."],"Wednesday":["..."],"Thursday":["..."],"Friday":["..."]},
  "weeks": [
    {
      "week_number": ${input.weekStart},
      "theme": "...",
      "essential_question": "...",
      "learning_goals": ["..."],
      "vocabulary": ["..."],
      "days": [
        {
          "day": "Monday",
          "focus": "...",
          "lessons": [
            {
              "subject": "Math",
              "title": "...",
              "objective": "...",
              "duration_minutes": 30,
              "materials": ["..."],
              "parent_prep": ["..."],
              "teaching_script": "...",
              "teaching_steps": ["..."],
              "guided_practice": ["..."],
              "independent_assignment": ["..."],
              "assessment": ["..."],
              "differentiation": {"support":["..."],"extension":["..."]},
              "printable": {
                "title": "...",
                "student_instructions": "...",
                "questions_or_tasks": ["..."],
                "answer_key": ["..."]
              },
              "resources": []
            }
          ],
          "enrichment": {
            "physical_education": "...",
            "nature_or_outdoor_learning": "...",
            "life_skill_or_real_world": "...",
            "creative_or_social": "..."
          }
        }
      ],
      "weekly_project": {
        "title": "...",
        "instructions": ["..."],
        "materials": ["..."],
        "success_criteria": ["..."]
      },
      "parent_check_in": ["..."],
      "progress_evidence": ["..."]
    }
  ],
  "local_learning": [
    {"activity":"...","location_type":"...","why_it_fits":"...","estimated_cost":"free"}
  ],
  "parent_guidance": ["..."]
}

IMPORTANT: Week numbers must be exactly ${input.weekStart}, ${input.weekStart + 1}, ... ${input.weekEnd}. Return no weeks outside that range.