import type { BlueprintPackage, CurriculumBlueprint, PlanMapWeek, SchoolDay, WeekOverview } from "./types";
import {
  LESSON_DEPTH,
  MAX_LESSONS_PER_DAY,
  MIN_LESSONS_PER_DAY,
  SUMMER_ACTIVITIES_PER_WEEK,
  SUMMER_WEEKS,
  getMilestoneWeeks,
  getPackageDuration,
} from "./config";

export { getPackageDuration };

export type IntakeAnswer = {
  id: number;
  category: string;
  question: string;
  answer: string[] | string;
};

export type FamilyContext = {
  childName: string;
  childAgeOrGrade: string;
  package: BlueprintPackage;
  parentAnswers: IntakeAnswer[];
  childAssessment: Record<string, unknown> | null;
  briaNotes: string;
  postalCode?: string | null;
  travelRadiusMiles?: number | null;
  libraryCatalog: string; // pre-formatted lines, may be empty
};

type ProgramContext = Pick<
  CurriculumBlueprint,
  "summary" | "educational_priorities" | "teaching_approach" | "curriculum_recommendations" | "weekly_rhythm" | "quarter_milestones"
>;

// ---------------------------------------------------------------------------
// Shared blocks
// ---------------------------------------------------------------------------

function formatIntake(answers: IntakeAnswer[]) {
  if (!answers.length) return "(No answers supplied.)";
  return answers
    .map((item) => {
      const answer = Array.isArray(item.answer) ? item.answer.join(", ") : item.answer;
      return `Q${item.id} [${item.category}] ${item.question}\nAnswer: ${answer || "(not provided)"}`;
    })
    .join("\n\n");
}

function formatAssessment(assessment: Record<string, unknown> | null) {
  if (!assessment || Object.keys(assessment).length === 0) return "(No child assessment supplied.)";
  return JSON.stringify(assessment, null, 2);
}

function familyBlock(ctx: FamilyContext) {
  const duration = getPackageDuration(ctx.package);
  return `PACKAGE: ${ctx.package}
TOTAL PROGRAM LENGTH: ${duration} instructional weeks
CHILD: ${ctx.childName}
AGE / GRADE: ${ctx.childAgeOrGrade || "Not provided"}
FAMILY POSTAL CODE: ${ctx.postalCode || "Not provided"}
FAMILY TRAVEL RADIUS: ${ctx.travelRadiusMiles ? `${ctx.travelRadiusMiles} miles` : "Not provided"}

PARENT'S 20-QUESTION FAMILY INTAKE:
${formatIntake(ctx.parentAnswers)}

CHILD ASSESSMENT SUBMITTED BY THE PARENT (levels, learning needs, challenges):
${formatAssessment(ctx.childAssessment)}

BRIA'S PROFESSIONAL NOTES AND DIRECTIVES (these override defaults; follow them):
${ctx.briaNotes || "(No additional notes supplied.)"}`;
}

const QUALITY_BAR = `QUALITY BAR: This family paid for a premium, done-for-you school year. Every piece must feel generous, expert, and complete, the kind of teacher's guide a parent with no teaching background can pick up and teach from with confidence. When in doubt, include more: more worked examples, more practice, clearer explanations. Never thin, never vague, never "and so on".`;

const GROUND_RULES = `GROUND RULES (apply to everything you write):
- Return valid JSON only. No markdown fences, no commentary before or after the JSON.
- Personalize from the intake, the child assessment and Bria's notes: interests, goals, challenges, schedule, time available, budget, teaching preferences. Do not invent diagnoses, abilities or personal facts. If something was not provided, plan around the gap instead of guessing.
- THIS PROGRAM MUST BE 100% SELF-CONTAINED. The family must never need anything from outside it: no outside curriculum, textbook, company, website, app, video, YouTube channel, or online course. Everything the child reads, solves, or does is written out in full inside the lesson. For example, write the complete reading passage, story, poem, or source text yourself (original writing) instead of telling the parent to find one, and write out every problem, question, and diagram description.
- Never name an outside company, product, website, app, channel, or online course as something to use. The ONE exception is recommended reading: you may and should recommend real books. Apart from books, only affordable household materials may be gathered, and each must be listed.
- Local outings may appear ONLY in the optional "local_learning" list, as a TYPE of place (never a named business, event, hours, or program), and never as part of a lesson the child must complete.
- Teach accurate, age-appropriate content. Double-check every math answer and every fact. Do not fabricate facts, quotes, sources or standards codes.
- No placeholders. Never write "Activity", "worksheet", "discuss the topic", "research this" or "etc." as content. Write the actual activity, questions, problems and prompts.

${QUALITY_BAR}`;

// When a previous attempt failed validation, the exact problem is appended so
// the model can fix it instead of repeating it.
export function withFeedback(prompt: string, feedback: string | null) {
  if (!feedback) return prompt;
  return `${prompt}

YOUR PREVIOUS ATTEMPT WAS REJECTED FOR THIS REASON: ${feedback}
Write the complete corrected JSON again. Fix exactly that problem and keep everything else complete and specific.`;
}

// ---------------------------------------------------------------------------
// Stage 1: the year map
// ---------------------------------------------------------------------------

export function buildScopePrompt(ctx: FamilyContext) {
  const duration = getPackageDuration(ctx.package);
  const milestones = getMilestoneWeeks(ctx.package);
  const annualNote =
    ctx.package === "annual"
      ? `This is the ANNUAL package: ${duration} instructional weeks in four quarters of ${duration / 4} weeks.`
      : `This is the SEMESTER package: ${duration} instructional weeks.`;

  return `You are Beaver Den's expert homeschool curriculum architect. You are designing the complete scope and sequence for one child's whole program. Separate steps will later write every week and every day in full detail, so this map must be coherent, progressive and specific.

${familyBlock(ctx)}

${annualNote}

${GROUND_RULES}

DESIGN REQUIREMENTS:
1. Build a real progression. Skills and topics build week to week and quarter to quarter. Do not repeat the same activities with new labels. Do not assume mastery; schedule review.
2. Weeks ${milestones.join(", ")} are consolidation weeks: set "is_review_week": true, revisit the period's key skills, and end with a cumulative test (written separately). All other weeks are false.
3. "subject_focus" for each week lists ONLY the subjects this child will actually study that week, using subject names consistent across all weeks (for example "Math", "Language Arts", "Science", "History and Social Studies", "Arts and Creativity", "Life Skills"). Add subjects the family said matter (a language, music, coding, faith studies, etc.) and omit any the family said to skip. Each value says concretely what is covered this week, in one specific sentence.
4. Math and Language Arts appear every week. Science and History/Social Studies appear most weeks. Rotate arts, life skills, physical education and nature study sensibly.
5. Match difficulty to the assessment's stated reading and math levels, not just age. Use the child's interests as the connecting thread for themes where it fits naturally.
6. "weekly_rhythm" describes the shape of an ordinary school day for each weekday (4 to 6 short items per day), respecting the family's available time and schedule.
7. "curriculum_recommendations": one entry per subject studied. "recommended_program" is the Beaver Den program for that subject, named like "Beaver Den Math, Grade 9 Core" or "Beaver Den Science Explorations". It must NEVER name an outside company, website, app, video channel, or any other resource the family would have to go get: the Beaver Den plan, which you write in full, provides everything. "style" is a short teaching-approach label. "reasoning" explains in 2 or 3 sentences why it fits THIS child.
8. "quarter_milestones": one entry for each period ending in weeks ${milestones.join(", ")}: what the child should be able to do and how the parent can check it.
9. "how_to_use": 5 to 7 plain steps telling the parent how to run their week with this blueprint (preparing on the weekend, printing worksheets, using the teaching scripts, answer keys, quizzes, keeping evidence, adjusting the pace).
10. "supply_list": the household and basic school supplies for the whole year, grouped into 4 to 7 categories (for example "Writing and paper", "Math tools", "Science kitchen kit", "Art supplies"), each with 4 to 12 specific items. Affordable and common only.
11. "bria_pro_tips": 5 to 8 practical, personalized tips. "parent_guidance": 4 to 6 notes on teaching this particular child well.
12. Every week gets its OWN specific, inviting "theme" that names what makes that week different (for example "Parabolas and the path of a thrown ball", not "Identity & Exploration"). No two weeks may share a theme, and never reuse a quarter-wide label as a week's theme.

Return exactly this JSON shape, with "plan_map" containing exactly ${duration} entries numbered 1 to ${duration}:
{
  "summary": "Three or four sentences: who this child is and what this program focuses on.",
  "educational_priorities": ["..."],
  "teaching_approach": ["..."],
  "how_to_use": ["..."],
  "curriculum_recommendations": [
    {"subject": "Math", "recommended_program": "...", "style": "short label", "reasoning": "..."}
  ],
  "weekly_rhythm": {"Monday": ["..."], "Tuesday": ["..."], "Wednesday": ["..."], "Thursday": ["..."], "Friday": ["..."]},
  "bria_pro_tips": ["..."],
  "parent_guidance": ["..."],
  "quarter_milestones": [
    {"label": "Quarter 1", "weeks": "1-9", "milestone": "...", "how_to_check": "..."}
  ],
  "supply_list": [
    {"category": "...", "items": ["..."]}
  ],
  "local_learning": [
    {"activity": "...", "location_type": "...", "why_it_fits": "...", "estimated_cost": "free"}
  ],
  "plan_map": [
    {
      "week_number": 1,
      "quarter": 1,
      "theme": "...",
      "essential_question": "...",
      "learning_goals": ["...", "..."],
      "subject_focus": {"Math": "...", "Language Arts": "..."},
      "is_review_week": false
    }
  ]
}`;
}

// ---------------------------------------------------------------------------
// Stage 2a: the plan for one week (what each day holds, the quiz, the project)
// ---------------------------------------------------------------------------

export function buildWeekOverviewPrompt(
  ctx: FamilyContext,
  input: {
    week: PlanMapWeek;
    nextWeek: PlanMapWeek | null;
    program: ProgramContext;
    previousWeekRecap: string | null;
    booksSoFar: string[];
  }
) {
  const duration = getPackageDuration(ctx.package);
  const { week } = input;

  return `You are Beaver Den's expert homeschool curriculum writer. Plan WEEK ${week.week_number} of ${duration}. Later steps will write each day's lessons in full from your plan, so the plan must be specific and well balanced.

${familyBlock(ctx)}

PROGRAM CONTEXT (already decided; stay consistent with it):
${JSON.stringify(input.program, null, 2)}

THIS WEEK'S ENTRY IN THE YEAR MAP:
${JSON.stringify(week, null, 2)}

NEXT WEEK PREVIEW (so this week sets it up): ${input.nextWeek ? `${input.nextWeek.theme}: ${input.nextWeek.learning_goals.join("; ")}` : "This is the final week of the program."}

LAST WEEK RECAP (build on it, do not repeat it): ${input.previousWeekRecap || "This is the first week."}

BOOKS ALREADY RECOMMENDED (with the weeks they were used): ${input.booksSoFar.length ? input.booksSoFar.join("; ") : "None yet."}

${GROUND_RULES}

PLAN THE WEEK TO THESE REQUIREMENTS:
1. "overview": a warm, confident 80 to 150 word note to the parent explaining what this week is about, why it matters for this child, and how the days flow.
2. "learning_goals": 3 to 6 specific, checkable goals. "vocabulary": 5 to 10 entries written as "word: kid-friendly definition".
3. "day_plan": Monday to Friday. Each day has a "focus" and ${MIN_LESSONS_PER_DAY} to ${MAX_LESSONS_PER_DAY} lessons, each with "subject", a specific "title", and "covers" (one sentence on exactly what is taught). Math and Language Arts appear EVERY day. Every subject in this week's "subject_focus" appears at least once. Fit the family's stated daily time: if time is short, keep lessons shorter rather than dropping subjects.${week.is_review_week ? " This is a REVIEW week: the lessons revisit and consolidate the period's key skills; a cumulative test is written separately." : ""}
4. "current_book": the book this child is reading this week in Language Arts, as {"title": "...", "author": "...", "why_it_fits": "..."}. Keep the same book for 2 to 3 weeks before moving on (continue the most recent book above if it has been used for fewer than 3 weeks). When choosing a new one, pick a real, well-known book you are certain exists, with the correct author, matched to the child's reading level, interests and dislikes, and never one already used. For a child who cannot read yet, choose a read-aloud picture book.
5. "materials_for_week": one consolidated gathering list for the whole week (household items only), so the parent can prepare on the weekend.
6. "weekly_project": a hands-on project that ties the week together, with 4 or more step-by-step "instructions", its "materials", and 3 or more "success_criteria".
7. "weekly_quiz": a Friday quiz of ${LESSON_DEPTH.weeklyQuizQuestions} to 15 questions covering the week's subjects, each with its correct "answer" (for open questions, a model answer). Real questions, not descriptions of questions.
8. "parent_check_in": 3 to 5 reflection questions for the parent at week's end. "progress_evidence": 3 to 5 pieces of work to keep in the portfolio.

Return exactly this JSON shape ("week_number" must be ${week.week_number}):
{
  "week_number": ${week.week_number},
  "theme": "...",
  "essential_question": "...",
  "overview": "...",
  "learning_goals": ["..."],
  "vocabulary": ["word: definition"],
  "materials_for_week": ["..."],
  "current_book": {"title": "...", "author": "...", "why_it_fits": "..."},
  "day_plan": {
    "Monday": {"focus": "...", "lessons": [{"subject": "Math", "title": "...", "covers": "..."}]},
    "Tuesday": {"focus": "...", "lessons": []},
    "Wednesday": {"focus": "...", "lessons": []},
    "Thursday": {"focus": "...", "lessons": []},
    "Friday": {"focus": "...", "lessons": []}
  },
  "weekly_project": {"title": "...", "instructions": ["..."], "materials": ["..."], "success_criteria": ["..."]},
  "weekly_quiz": {"title": "...", "instructions": "...", "questions": [{"question": "...", "answer": "..."}]},
  "parent_check_in": ["..."],
  "progress_evidence": ["..."]
}`;
}

// ---------------------------------------------------------------------------
// Stage 2b: one school day, every lesson as a complete teacher's guide
// ---------------------------------------------------------------------------

export function buildDayPrompt(
  ctx: FamilyContext,
  input: {
    day: SchoolDay;
    overview: WeekOverview;
    weekEntry: PlanMapWeek;
    program: ProgramContext;
    previousWeekRecap: string | null;
  }
) {
  const duration = getPackageDuration(ctx.package);
  const { overview, day } = input;
  const plan = overview.day_plan[day];
  const weekAtAGlance = (Object.keys(overview.day_plan) as SchoolDay[])
    .map((d) => `${d}: ${overview.day_plan[d].lessons.map((l) => `${l.subject} - ${l.title}`).join("; ")}`)
    .join("\n");
  const d = LESSON_DEPTH;

  const library = ctx.libraryCatalog
    ? `LIBRARY PRINTABLES YOU MAY ATTACH AS AN OPTIONAL BONUS (there are only a few per grade and subject, so most days will have none; the lessons must never depend on them; exact paths only, never invent a path):
${ctx.libraryCatalog}

When a library file genuinely fits a lesson, add it to that lesson's "resources" as
{"title": "...", "kind": "library_pdf", "description": "how to use it in this lesson", "library_file": "<exact path from the list>", "estimated_cost": "free"}.`
    : "";

  return `You are Beaver Den's expert homeschool curriculum writer. Write ${day.toUpperCase()} of WEEK ${overview.week_number} of ${duration} in full. Every lesson must be a complete teacher's guide: a parent who has never taught should be able to read it once and teach it well.

${familyBlock(ctx)}

PROGRAM CONTEXT:
${JSON.stringify(input.program, null, 2)}

THIS WEEK: "${overview.theme}". Essential question: ${overview.essential_question}
Goals: ${overview.learning_goals.join("; ")}
Vocabulary: ${overview.vocabulary.join("; ")}
Book this week: ${overview.current_book ? `${overview.current_book.title} by ${overview.current_book.author}` : "none"}
Year-map entry: ${JSON.stringify(input.weekEntry.subject_focus)}${input.weekEntry.is_review_week ? " (REVIEW WEEK: consolidate the period's key skills)" : ""}

THE WHOLE WEEK AT A GLANCE (so today fits with the other days):
${weekAtAGlance}

LAST WEEK RECAP: ${input.previousWeekRecap || "This is the first week."}

TODAY'S PLAN (${day}, focus: ${plan.focus}). Write these lessons, in this order, with these subjects:
${plan.lessons.map((l, i) => `${i + 1}. ${l.subject}: ${l.title}. Covers: ${l.covers}`).join("\n")}

${GROUND_RULES}

${library}

EVERY LESSON MUST INCLUDE ALL OF THIS (these minimums are checked automatically):
- "subject", "title", "objective" (what the child will be able to do), "duration_minutes" (realistic for this child).
- "why_it_matters": 1 to 2 sentences connecting the lesson to the child's life or interests.
- "parent_background": at least ${d.backgroundWords} words explaining the concept to the PARENT in plain language, including the key facts or method, so they feel confident even if they never learned it.
- "materials" and "parent_prep": exactly what to gather and do beforehand.
- "teaching_script": at least ${d.scriptWords} words (aim for 150 to 250) of what the parent actually says and does, in a warm, natural voice, with pauses for the child to answer and what to listen for.
- "teaching_steps": at least ${d.teachingSteps} steps in order.
- "worked_examples": at least ${d.workedExamples} fully worked examples, each with "problem", step-by-step "steps", and the final "answer". For non-math subjects, a worked example is a modeled response: the prompt, how to think it through step by step, and a model answer.
- "guided_practice": at least ${d.guidedPractice} items done together, each written out in full with its answer at the end after "Answer:".
- "independent_assignment": at least ${d.independentItems} items the child does alone, each written out in full (the actual problems, questions or tasks).
- "independent_answer_key": one answer per independent item, in the same order (for open tasks, what a strong answer includes).
- "quick_check": at least ${d.quickCheck} short exit questions, each {"question": "...", "answer": "..."}.
- "assessment": how the parent judges mastery and what a good answer looks like.
- "common_mistakes": at least ${d.commonMistakes} specific mistakes children make here and how to correct each.
- "discussion_questions": 2 to 4 open questions to talk through.
- "real_world_connection": one sentence tying the lesson to everyday life.
- "differentiation": at least ${d.supportIdeas} "support" ideas and ${d.extensionIdeas} "extension" ideas, each specific to this lesson.
- "printable": REQUIRED on every Math and Language Arts lesson and on at least 2 lessons today: an original student worksheet with "title", "student_instructions", optional "passage" (the full reading text, story, data table or problem setup the tasks rely on), ${d.printableTasks} to 12 "questions_or_tasks" (the real questions), and an "answer_key" with one answer per task in the same order.
- ANSWER KEYS: every answer key has exactly one entry per question, in the same order. For open-ended, opinion, reflection or writing prompts, the entry says what a strong answer includes (for example "Answers vary; look for two specific examples and a reason"). Never skip an entry.
- "resources": only "book" entries (this week's book, when a lesson uses it) and library_pdf entries from the list above; otherwise an empty array.

ALSO FOR THE DAY:
- "focus": one line. "parent_overview": 2 to 4 sentences telling the parent how today flows and what to prepare first.
- "enrichment": all four fields filled with real, specific ideas: physical_education, nature_or_outdoor_learning, life_skill_or_real_world, creative_or_social.
- SELF-CONTAINED: if a lesson needs a reading passage, story, poem, data table or example, write it out in full (in the printable "passage" or the teaching steps). Book lessons use discussion and writing tasks that do not require quoting the book's exact text.

Return exactly this JSON shape and nothing else:
{
  "day": "${day}",
  "focus": "...",
  "parent_overview": "...",
  "lessons": [
    {
      "subject": "Math",
      "title": "...",
      "objective": "...",
      "duration_minutes": 35,
      "why_it_matters": "...",
      "parent_background": "...",
      "materials": ["..."],
      "parent_prep": ["..."],
      "teaching_script": "...",
      "teaching_steps": ["..."],
      "worked_examples": [{"problem": "...", "steps": ["...", "..."], "answer": "..."}],
      "guided_practice": ["... Answer: ..."],
      "independent_assignment": ["..."],
      "independent_answer_key": ["..."],
      "quick_check": [{"question": "...", "answer": "..."}],
      "assessment": ["..."],
      "common_mistakes": ["..."],
      "discussion_questions": ["..."],
      "real_world_connection": "...",
      "differentiation": {"support": ["...", "..."], "extension": ["...", "..."]},
      "printable": {"title": "...", "student_instructions": "...", "passage": "", "questions_or_tasks": ["..."], "answer_key": ["..."]},
      "resources": []
    }
  ],
  "enrichment": {
    "physical_education": "...",
    "nature_or_outdoor_learning": "...",
    "life_skill_or_real_world": "...",
    "creative_or_social": "..."
  }
}`;
}

// ---------------------------------------------------------------------------
// Stage 2b repair: rewrite ONE lesson that fell short, keeping the rest of the day
// ---------------------------------------------------------------------------

export function buildLessonRepairPrompt(
  ctx: FamilyContext,
  input: { day: SchoolDay; weekNumber: number; theme: string; reason: string; lesson: unknown; book: string | null }
) {
  const d = LESSON_DEPTH;
  return `You are Beaver Den's expert homeschool curriculum writer. One lesson in ${ctx.childName}'s Week ${input.weekNumber} ${input.day} (week theme: "${input.theme}") did not meet the quality checks. Rewrite THIS ONE LESSON so it passes, keeping its subject, title, topic and everything that was already good, and expanding what is missing.

CHILD: ${ctx.childName}, ${ctx.childAgeOrGrade || "age not provided"}
${input.book ? `BOOK THIS WEEK: ${input.book}` : ""}

WHAT WAS WRONG: ${input.reason}

THE LESSON AS WRITTEN:
${JSON.stringify(input.lesson, null, 2)}

${GROUND_RULES}

THE LESSON MUST MEET EVERY ONE OF THESE MINIMUMS:
- teaching_script: at least ${d.scriptWords} words. parent_background: at least ${d.backgroundWords} words.
- teaching_steps: at least ${d.teachingSteps}. worked_examples: at least ${d.workedExamples}, each with problem, 2+ steps and answer.
- guided_practice: at least ${d.guidedPractice} (each with "Answer:"). independent_assignment: at least ${d.independentItems} items, and independent_answer_key with one answer per item.
- quick_check: at least ${d.quickCheck} {"question","answer"}. assessment: at least 1. common_mistakes: at least ${d.commonMistakes}.
- differentiation: at least ${d.supportIdeas} support and ${d.extensionIdeas} extension ideas.
- printable (required for Math and Language Arts): ${d.printableTasks} to 12 real questions_or_tasks and an answer_key with one answer per task. For reading lessons, put the full passage in "passage" and write ${d.printableTasks}+ comprehension, vocabulary and short-writing questions about it.

Every answer key needs exactly one entry per question, in order. For open-ended, reflection or writing prompts, write what a strong answer includes ("Answers vary; look for ..."). Never skip one.

Return ONLY the complete corrected lesson as one JSON object with the same fields as the lesson above (subject, title, objective, duration_minutes, why_it_matters, parent_background, materials, parent_prep, teaching_script, teaching_steps, worked_examples, guided_practice, independent_assignment, independent_answer_key, quick_check, assessment, common_mistakes, discussion_questions, real_world_connection, differentiation, printable, resources).`;
}

// ---------------------------------------------------------------------------
// Stage 2c: the cumulative test at the end of each quarter
// ---------------------------------------------------------------------------

export function buildQuarterAssessmentPrompt(
  ctx: FamilyContext,
  input: { label: string; afterWeek: number; weeksCovered: string; weeks: PlanMapWeek[] }
) {
  const covered = input.weeks
    .map((w) => `Week ${w.week_number} "${w.theme}": ${Object.entries(w.subject_focus).map(([s, c]) => `${s}: ${c}`).join(" | ")}`)
    .join("\n");

  return `You are Beaver Den's expert homeschool assessment writer. Write the cumulative ${input.label} test, given after week ${input.afterWeek}, covering weeks ${input.weeksCovered}.

${familyBlock(ctx)}

WHAT WAS TAUGHT IN THESE WEEKS:
${covered}

${GROUND_RULES}

REQUIREMENTS:
1. One "section" per core subject taught in these weeks (at least Math and Language Arts), each with 5 to 10 questions. At least ${LESSON_DEPTH.quarterTestQuestions} questions in total.
2. Mix recall, application and one or two short written responses per section. Match the child's level. Write every question in full; include any passage or data the question needs inside the question text.
3. Every question has its correct "answer" (for written responses, what a strong answer includes).
4. "instructions": how the parent gives the test (calm setting, timing, breaks, what help is allowed).
5. "scoring_guide": 3 to 5 lines on scoring and what the score ranges mean.
6. "next_steps": 3 to 5 lines on what to do if the child struggled with a section and how to celebrate success.

Return exactly this JSON shape:
{
  "label": "${input.label}",
  "after_week": ${input.afterWeek},
  "weeks_covered": "${input.weeksCovered}",
  "instructions": "...",
  "sections": [
    {"subject": "Math", "questions": [{"question": "...", "answer": "..."}]}
  ],
  "scoring_guide": ["..."],
  "next_steps": ["..."]
}`;
}

// ---------------------------------------------------------------------------
// Stage 3: summer refreshers (annual package)
// ---------------------------------------------------------------------------

export function buildSummerPrompt(
  ctx: FamilyContext,
  input: {
    blueprint: Pick<CurriculumBlueprint, "summary" | "educational_priorities" | "curriculum_recommendations">;
    planMap: PlanMapWeek[];
  }
) {
  const yearTopics = input.planMap
    .map((w) => `Week ${w.week_number}: ${w.theme} (${Object.keys(w.subject_focus).join(", ")})`)
    .join("\n");

  return `You are Beaver Den's expert homeschool curriculum writer. Write the SUMMER REFRESHER TRACK for this child. This is NOT hard curriculum. It is light, optional, low-prep activity that keeps the brain moving over the summer months and protects what the child learned during the school year.

${familyBlock(ctx)}

THE SCHOOL YEAR THIS FOLLOWS (refresh these skills, do not introduce a new heavy curriculum):
${yearTopics}

PROGRAM CONTEXT:
${JSON.stringify(input.blueprint, null, 2)}

${GROUND_RULES}

REQUIREMENTS:
1. Exactly ${SUMMER_WEEKS} summer weeks numbered 1 to ${SUMMER_WEEKS}, each with ${SUMMER_ACTIVITIES_PER_WEEK} to 4 activities.
2. Each activity takes 15 to 40 minutes, needs little or no prep, uses household materials, and feels like play, reading, building, cooking, nature or a real-world task, not schoolwork. Connect to the child's interests.
3. Across the summer, quietly refresh reading and writing, math facts and number sense, science curiosity, and history or geography, plus movement and time outdoors.
4. Every activity has 3 or more real, specific instructions the parent can follow, and "skill_refreshed" names the school-year skill it protects.
5. Each week has a short "parent_note" with a friendly, low-pressure tip. Nothing here is homework.
6. "summer_guidance": 3 to 5 tips on keeping summer relaxed, including how to ease back into the school routine.

Return exactly this JSON shape:
{
  "summer_track": [
    {
      "week_number": 1,
      "theme": "...",
      "parent_note": "...",
      "activities": [
        {
          "title": "...",
          "subject": "...",
          "duration_minutes": 25,
          "materials": ["..."],
          "instructions": ["..."],
          "skill_refreshed": "..."
        }
      ]
    }
  ],
  "summer_guidance": ["..."]
}`;
}
