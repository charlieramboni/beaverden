import type {
  BlueprintPackage,
  BookPick,
  CurriculumDay,
  CurriculumLesson,
  CurriculumRecommendation,
  CurriculumResource,
  CurriculumWeek,
  DayDraft,
  DayPlanLesson,
  PlanMapWeek,
  Printable,
  QuarterAssessment,
  QuarterMilestone,
  QuestionAnswer,
  SchoolDay,
  SummerWeek,
  SupplyGroup,
  WeekInProgress,
  WeekOverview,
  WorkedExample,
} from "./types";
import {
  LESSON_DEPTH,
  MAX_LESSONS_PER_DAY,
  MIN_LESSONS_PER_DAY,
  SCHOOL_DAYS,
  SUMMER_ACTIVITIES_PER_WEEK,
  SUMMER_WEEKS,
  getMilestoneWeeks,
  getPackageDuration,
  quarterForWeek,
} from "./config";

// Validators throw a short, specific message. The generator feeds that message
// back into the next attempt so the model knows exactly what to fix.

export class CurriculumValidationError extends Error {}

function fail(message: string): never {
  throw new CurriculumValidationError(message);
}

function text(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asLine(item: unknown): string {
  if (typeof item === "string") return item.trim();
  if (item == null) return "";
  if (typeof item === "object") {
    // A model sometimes returns {"problem": "...", "answer": "..."} instead of a string.
    return Object.values(item as Record<string, unknown>)
      .map((v) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v)))
      .filter(Boolean)
      .join(" ");
  }
  return String(item).trim();
}

function strings(value: unknown): string[] {
  // A model sometimes returns one string with line breaks instead of a list.
  // Accept it and split it into items, rather than rejecting a good week.
  if (typeof value === "string") {
    return value
      .split(/\r?\n+/)
      .map((line) => line.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  }
  if (!Array.isArray(value)) return [];
  return value.map(asLine).filter(Boolean);
}

function words(value: string): number {
  return value.split(/\s+/).filter(Boolean).length;
}

// Accepts [{question, answer}], [{q, a}] or ["Question? Answer: ..."].
function qaList(value: unknown): QuestionAnswer[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item: any) => {
      if (typeof item === "string") {
        const [question, ...rest] = item.split(/\banswer\s*:/i);
        return { question: question.trim(), answer: rest.join("Answer:").trim() };
      }
      if (item && typeof item === "object") {
        return {
          question: text(item.question ?? item.q ?? item.prompt),
          answer: asLine(item.answer ?? item.a ?? item.correct_answer ?? item.model_answer),
        };
      }
      return { question: "", answer: "" };
    })
    .filter((item) => item.question && item.answer);
}

// ---------------------------------------------------------------------------
// The program must be self-contained: nothing the family has to go get elsewhere
// (recommended books are the one allowed exception).
// ---------------------------------------------------------------------------

const OUTSIDE_PATTERNS: RegExp[] = [
  /https?:\/\/\S+/i,
  /\bwww\.\S+/i,
  /\b[a-z0-9][a-z0-9-]{1,}\.(?:com|org|net|edu|gov|io|tv|ai)\b/i,
  /\b(?:khan academy|you ?tube|crash ?course|project gutenberg|gutenberg|ixl|duolingo|wikipedia|pinterest|netflix|pbs|ted-?ed|ted talk|pearson|mcgraw|houghton|saxon math|singapore math|beast academy|math-u-see|teachers pay teachers|time4learning|outschool|coursera|codecademy|quizlet|kahoot|desmos|geogebra|mystery science|generation genius|brainpop|abcmouse|starfall|audible|overdrive|spotify|canva|powerpoint|library of congress)\b/i,
  /\bgoogle (?:slides|docs|classroom|earth|maps|search|sheets)\b/i,
  /\b(?:watch|view|stream)\b[^.]{0,30}\b(?:video|videos|documentary|clip|film|movie)\b/i,
  /\b(?:online|internet)\s+(?:video|videos|course|class|game|games|quiz|tool|tools|simulation|simulator|resource|resources|tutorial|tutorials)\b/i,
  /\bvirtual (?:tour|tours|field trip)\b/i,
  /\b(?:search|research|look (?:it |them |this |that )?up) (?:online|on the internet|on the web)\b/i,
  /\buse the (?:internet|web)\b/i,
  /\b(?:visit|go to|search|use|find|check|open)\b[^.]{0,25}\b(?:website|web site|webpage|web page)s?\b/i,
  /\b(?:free|educational|learning|math|drawing|music)\s+apps?\b/i,
  /\bdownload\s+(?:an?|the)\s+app\b/i,
];

export function findOutsideReference(value: unknown): string | null {
  const content = typeof value === "string" ? value : JSON.stringify(value ?? "");
  for (const pattern of OUTSIDE_PATTERNS) {
    const match = content.match(pattern);
    if (match) return match[0].slice(0, 60);
  }
  return null;
}

function rejectOutside(where: string, value: unknown) {
  const found = findOutsideReference(value);
  if (found) {
    fail(
      `${where} points the family to something outside this program ("${found}"). The program must be 100% self-contained: no websites, videos, apps, channels, online courses, or companies (recommending a real book is fine). Remove it and write the full content (the reading passage, problems, steps, or activity) directly in the lesson.`
    );
  }
}

const PLACEHOLDER = /^(activity|worksheet|discuss( the)? topic|research this|lesson|task|tbd|n\/a)\.?$/i;

function isPlaceholder(value: string) {
  return !value || PLACEHOLDER.test(value.trim());
}

const COSTS = ["free", "low", "moderate", "unknown"] as const;
const MATH = /math|arithmetic|algebra|geometry|number/i;
const LANGUAGE = /language|reading|writing|english|literacy|phonics|spelling|grammar|literature|ela\b/i;

// ---------------------------------------------------------------------------
// Stage 1: the year map
// ---------------------------------------------------------------------------

export type ValidatedScope = {
  summary: string;
  educational_priorities: string[];
  teaching_approach: string[];
  how_to_use: string[];
  curriculum_recommendations: CurriculumRecommendation[];
  weekly_rhythm: Record<string, string[]>;
  bria_pro_tips: string[];
  parent_guidance: string[];
  quarter_milestones: QuarterMilestone[];
  supply_list: SupplyGroup[];
  local_learning: Array<{
    activity: string;
    location_type: string;
    why_it_fits: string;
    estimated_cost: "free" | "low" | "moderate" | "unknown";
  }>;
  plan_map: PlanMapWeek[];
};

export function validateScope(raw: any, pkg: BlueprintPackage): ValidatedScope {
  if (!raw || typeof raw !== "object") fail("The response was not a JSON object.");

  // Optional local outings are a separate bonus list; everything else must be self-contained.
  const { local_learning: _ignored, ...scopeCore } = raw;
  rejectOutside("The program plan", scopeCore);

  const duration = getPackageDuration(pkg);
  const summary = text(raw.summary) || text(raw.family_summary);
  if (summary.length < 40) fail('"summary" is missing or too short.');

  const recs: CurriculumRecommendation[] = (Array.isArray(raw.curriculum_recommendations) ? raw.curriculum_recommendations : [])
    .map((item: any) => ({
      subject: text(item?.subject),
      recommended_program: text(item?.recommended_program) || text(item?.recommendation),
      style: text(item?.style),
      reasoning: text(item?.reasoning) || text(item?.rationale),
    }))
    .filter((item: CurriculumRecommendation) => item.subject && item.recommended_program && item.reasoning);
  if (recs.length < 3) fail('"curriculum_recommendations" needs at least 3 complete entries (subject, recommended_program, reasoning).');

  const rhythmRaw = raw.weekly_rhythm && typeof raw.weekly_rhythm === "object" ? raw.weekly_rhythm : {};
  const weekly_rhythm: Record<string, string[]> = {};
  for (const day of SCHOOL_DAYS) {
    const key = Object.keys(rhythmRaw).find((k) => k.toLowerCase() === day.toLowerCase());
    const items = key ? strings(rhythmRaw[key]) : [];
    if (items.length < 2) fail(`"weekly_rhythm" needs at least 2 items for ${day}.`);
    weekly_rhythm[day] = items;
  }

  const how_to_use = strings(raw.how_to_use);
  if (how_to_use.length < 3) fail('"how_to_use" needs at least 3 plain steps for the parent.');

  const supply_list: SupplyGroup[] = (Array.isArray(raw.supply_list) ? raw.supply_list : [])
    .map((group: any) => ({ category: text(group?.category), items: strings(group?.items) }))
    .filter((group: SupplyGroup) => group.category && group.items.length > 0);
  if (supply_list.length < 2) fail('"supply_list" needs at least 2 categories of supplies, each with items.');

  const planRaw = Array.isArray(raw.plan_map) ? raw.plan_map : [];
  if (planRaw.length !== duration) {
    fail(`"plan_map" must contain exactly ${duration} weeks but contained ${planRaw.length}.`);
  }

  const plan_map: PlanMapWeek[] = planRaw.map((item: any, index: number) => {
    const expected = index + 1;
    if (Number(item?.week_number) !== expected) fail(`"plan_map" entry ${index + 1} must have week_number ${expected}.`);
    const theme = text(item?.theme);
    const goals = strings(item?.learning_goals);
    if (isPlaceholder(theme) || goals.length < 1) fail(`Week ${expected} in "plan_map" needs a theme and at least one learning goal.`);

    const focusRaw = item?.subject_focus && typeof item.subject_focus === "object" ? item.subject_focus : {};
    const subject_focus: Record<string, string> = {};
    for (const [subject, value] of Object.entries(focusRaw)) {
      const detail = text(value);
      if (subject.trim() && detail) subject_focus[subject.trim()] = detail;
    }
    if (Object.keys(subject_focus).length < 3) fail(`Week ${expected} in "plan_map" needs "subject_focus" for at least 3 subjects.`);

    return {
      week_number: expected,
      quarter: quarterForWeek(pkg, expected),
      theme,
      essential_question: text(item?.essential_question),
      learning_goals: goals,
      subject_focus,
      is_review_week: Boolean(item?.is_review_week),
    };
  });

  // Each week needs its own theme; a handful of labels reused all year reads as thin.
  const seen = new Map<string, number[]>();
  for (const week of plan_map) {
    const key = week.theme.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    seen.set(key, [...(seen.get(key) || []), week.week_number]);
  }
  const repeats = [...seen.entries()].filter(([, list]) => list.length > 1);
  if (repeats.length) {
    const sample = repeats
      .slice(0, 3)
      .map(([, list]) => `weeks ${list.join(", ")} share "${plan_map[list[0] - 1].theme}"`)
      .join("; ");
    fail(`Every week in "plan_map" needs its own specific theme, but ${sample}. Give each week a distinct theme that names what it covers.`);
  }

  const quarter_milestones: QuarterMilestone[] = (Array.isArray(raw.quarter_milestones) ? raw.quarter_milestones : [])
    .map((item: any) => ({
      label: text(item?.label),
      weeks: text(item?.weeks) || String(item?.weeks ?? ""),
      milestone: text(item?.milestone),
      how_to_check: text(item?.how_to_check),
    }))
    .filter((item: QuarterMilestone) => item.label && item.milestone);

  const local_learning = (Array.isArray(raw.local_learning) ? raw.local_learning : [])
    .map((item: any) => ({
      activity: text(item?.activity),
      location_type: text(item?.location_type),
      why_it_fits: text(item?.why_it_fits),
      estimated_cost: (COSTS as readonly string[]).includes(item?.estimated_cost) ? item.estimated_cost : "unknown",
    }))
    .filter((item: { activity: string }) => item.activity);

  return {
    summary,
    educational_priorities: strings(raw.educational_priorities),
    teaching_approach: strings(raw.teaching_approach),
    how_to_use,
    curriculum_recommendations: recs,
    weekly_rhythm,
    bria_pro_tips: strings(raw.bria_pro_tips),
    parent_guidance: strings(raw.parent_guidance),
    quarter_milestones,
    supply_list,
    local_learning,
    plan_map,
  };
}

// ---------------------------------------------------------------------------
// Stage 2a: the plan for one week
// ---------------------------------------------------------------------------

function findKey(obj: Record<string, unknown>, name: string) {
  return Object.keys(obj).find((key) => key.toLowerCase() === name.toLowerCase());
}

function normalizeBook(value: any): BookPick | null {
  if (!value || typeof value !== "object") return null;
  const title = text(value.title);
  const author = text(value.author);
  if (!title || !author) return null;
  return { title, author, why_it_fits: text(value.why_it_fits) || text(value.why) };
}

export function validateWeekOverview(raw: any, expectedWeek: number): WeekOverview {
  const src = raw?.week && typeof raw.week === "object" && !raw.day_plan ? raw.week : raw;
  if (!src || typeof src !== "object") fail("The response was not a JSON object.");
  rejectOutside(`The plan for week ${expectedWeek}`, src);

  const where = `Week ${expectedWeek} plan`;
  const theme = text(src.theme);
  if (isPlaceholder(theme)) fail(`${where} needs a theme.`);
  const overview = text(src.overview);
  if (words(overview) < 50) fail(`${where} needs an "overview" note to the parent of at least 60 words.`);
  const learning_goals = strings(src.learning_goals);
  if (learning_goals.length < 3) fail(`${where} needs at least 3 learning_goals.`);
  const vocabulary = strings(src.vocabulary);
  if (vocabulary.length < 4) fail(`${where} needs at least 5 vocabulary entries ("word: definition").`);
  const materials_for_week = strings(src.materials_for_week);

  const planRaw = src.day_plan && typeof src.day_plan === "object" ? src.day_plan : {};
  const day_plan = {} as WeekOverview["day_plan"];
  for (const day of SCHOOL_DAYS) {
    const key = findKey(planRaw, day);
    const entry = key ? planRaw[key] : null;
    const lessons: DayPlanLesson[] = (Array.isArray(entry?.lessons) ? entry.lessons : [])
      .map((lesson: any) => ({ subject: text(lesson?.subject), title: text(lesson?.title), covers: text(lesson?.covers) }))
      .filter((lesson: DayPlanLesson) => lesson.subject && !isPlaceholder(lesson.title));
    if (lessons.length < MIN_LESSONS_PER_DAY) {
      fail(`${where}: ${day} needs at least ${MIN_LESSONS_PER_DAY} planned lessons (subject, title, covers) but had ${lessons.length}.`);
    }
    day_plan[day] = { focus: text(entry?.focus), lessons: lessons.slice(0, MAX_LESSONS_PER_DAY) };
  }
  const daysWith = (pattern: RegExp) => SCHOOL_DAYS.filter((day) => day_plan[day].lessons.some((l) => pattern.test(l.subject))).length;
  if (daysWith(MATH) < 4) fail(`${where} must plan Math every day (it is on only ${daysWith(MATH)} days).`);
  if (daysWith(LANGUAGE) < 4) fail(`${where} must plan Language Arts every day (it is on only ${daysWith(LANGUAGE)} days).`);

  const projectRaw = src.weekly_project ?? {};
  const weekly_project = {
    title: text(projectRaw.title),
    instructions: strings(projectRaw.instructions),
    materials: strings(projectRaw.materials),
    success_criteria: strings(projectRaw.success_criteria),
  };
  if (!weekly_project.title || weekly_project.instructions.length < 3) {
    fail(`${where} needs a weekly_project with a title and at least 4 step-by-step instructions.`);
  }

  const quizRaw = src.weekly_quiz ?? {};
  const weekly_quiz = {
    title: text(quizRaw.title) || `Week ${expectedWeek} quiz`,
    instructions: text(quizRaw.instructions),
    questions: qaList(quizRaw.questions),
  };
  if (weekly_quiz.questions.length < LESSON_DEPTH.weeklyQuizQuestions) {
    fail(`${where} needs a weekly_quiz with at least ${LESSON_DEPTH.weeklyQuizQuestions} questions, each with its answer (it had ${weekly_quiz.questions.length}).`);
  }

  return {
    week_number: expectedWeek,
    theme,
    essential_question: text(src.essential_question),
    overview,
    learning_goals,
    vocabulary,
    materials_for_week,
    current_book: normalizeBook(src.current_book),
    day_plan,
    weekly_project,
    weekly_quiz,
    parent_check_in: strings(src.parent_check_in),
    progress_evidence: strings(src.progress_evidence),
  };
}

// ---------------------------------------------------------------------------
// Stage 2b: one school day
// ---------------------------------------------------------------------------

const RESOURCE_KINDS = ["library_pdf", "household_material", "local_place", "book", "website"] as const;

function normalizeResources(value: unknown, allowedFiles: Set<string> | null): CurriculumResource[] {
  if (!Array.isArray(value)) return [];
  const out: CurriculumResource[] = [];
  for (const item of value as any[]) {
    const title = text(item?.title);
    const kind = item?.kind;
    if (!title || !(RESOURCE_KINDS as readonly string[]).includes(kind)) continue;
    // Only books and our own library files are allowed; anything else is dropped.
    if (kind !== "book" && kind !== "library_pdf") continue;
    const resource: CurriculumResource = {
      title,
      kind,
      description: text(item?.description),
      estimated_cost: (COSTS as readonly string[]).includes(item?.estimated_cost) ? item.estimated_cost : "unknown",
    };
    if (kind === "library_pdf") {
      const file = text(item?.library_file);
      // Drop any library link the model made up, so parents never hit a dead link.
      if (!file || !allowedFiles || !allowedFiles.has(file)) continue;
      resource.library_file = file;
    }
    out.push(resource);
  }
  return out;
}

function normalizeWorkedExamples(value: unknown): WorkedExample[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item: any) => ({
      problem: text(item?.problem) || text(item?.prompt),
      steps: strings(item?.steps),
      answer: asLine(item?.answer ?? item?.model_answer),
    }))
    .filter((item) => item.problem && item.steps.length >= 2 && item.answer);
}

// Returns the worksheet, or problems describing what is missing from it.
function normalizePrintable(raw: any, problems: string[]): Printable | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const tasks = strings(raw.questions_or_tasks);
  if (tasks.length === 0) return undefined;
  const answers = strings(raw.answer_key);
  if (tasks.length < LESSON_DEPTH.printableTasks) {
    problems.push(`the printable worksheet needs at least ${LESSON_DEPTH.printableTasks} real questions_or_tasks (it had ${tasks.length})`);
  }
  if (answers.length < tasks.length) {
    problems.push(`the printable's answer_key needs one answer per task (${tasks.length} tasks, ${answers.length} answers)`);
  }
  const passage = text(raw.passage);
  return {
    title: text(raw.title) || "Practice worksheet",
    student_instructions: text(raw.student_instructions),
    ...(passage ? { passage } : {}),
    questions_or_tasks: tasks,
    answer_key: answers,
  };
}

// Checks one lesson against every depth rule and reports ALL of its problems at
// once, so a single repair request can fix them together.
function normalizeLesson(raw: any, where: string, allowedFiles: Set<string> | null): CurriculumLesson {
  const d = LESSON_DEPTH;
  const subject = text(raw?.subject);
  const title = text(raw?.title);
  if (!subject || isPlaceholder(title)) fail(`${where} needs a subject and a real title.`);
  const label = `${where} ("${title}")`;
  const problems: string[] = [];

  const outside = findOutsideReference(raw);
  if (outside) problems.push(`it points to something outside the program ("${outside}"); remove it and write that content into the lesson (recommending a real book is fine)`);

  const objective = text(raw?.objective);
  if (!objective) problems.push("it needs an objective");

  const script = text(raw?.teaching_script);
  if (words(script) < d.scriptWords) problems.push(`teaching_script needs at least ${d.scriptWords} words (it had ${words(script)})`);

  const background = text(raw?.parent_background);
  if (words(background) < d.backgroundWords) problems.push(`parent_background needs at least ${d.backgroundWords} words explaining the concept to the parent`);

  const steps = strings(raw?.teaching_steps);
  if (steps.length < d.teachingSteps) problems.push(`it needs at least ${d.teachingSteps} teaching_steps (it had ${steps.length})`);

  const worked = normalizeWorkedExamples(raw?.worked_examples);
  if (worked.length < d.workedExamples) problems.push(`it needs at least ${d.workedExamples} worked_examples, each with a problem, at least 2 steps, and an answer`);

  const guided = strings(raw?.guided_practice);
  if (guided.length < d.guidedPractice) problems.push(`it needs at least ${d.guidedPractice} guided_practice items, each with its answer`);

  const independent = strings(raw?.independent_assignment);
  if (independent.length < d.independentItems) problems.push(`it needs at least ${d.independentItems} independent_assignment items written out in full (it had ${independent.length})`);
  const independentKey = strings(raw?.independent_answer_key);
  if (independentKey.length < independent.length) {
    problems.push(`independent_answer_key needs one answer per independent item (${independent.length} items, ${independentKey.length} answers)`);
  }

  const quick = qaList(raw?.quick_check);
  if (quick.length < d.quickCheck) problems.push(`it needs at least ${d.quickCheck} quick_check questions, each with an answer`);

  const assessment = strings(raw?.assessment);
  if (assessment.length < 1) problems.push("it needs an assessment");

  const mistakes = strings(raw?.common_mistakes);
  if (mistakes.length < d.commonMistakes) problems.push(`it needs at least ${d.commonMistakes} common_mistakes with how to fix each`);

  const support = strings(raw?.differentiation?.support);
  const extension = strings(raw?.differentiation?.extension);
  if (support.length < d.supportIdeas || extension.length < d.extensionIdeas) {
    problems.push(`differentiation needs at least ${d.supportIdeas} support and ${d.extensionIdeas} extension ideas`);
  }

  // Worksheets are required for Math and Language Arts. In other subjects a
  // worksheet is a bonus: a flawed one is dropped instead of blocking the day.
  const core = MATH.test(subject) || LANGUAGE.test(subject);
  const printableProblems: string[] = [];
  let printable = normalizePrintable(raw?.printable, printableProblems);
  if (printableProblems.length) {
    if (core) problems.push(...printableProblems);
    else printable = undefined;
  }
  if (!printable && core) {
    problems.push(`as a ${subject} lesson it needs a printable worksheet with at least ${d.printableTasks} tasks and an answer key`);
  }

  if (problems.length) fail(`${label}: ${problems.join("; ")}.`);

  const minutes = Number(raw?.duration_minutes);

  return {
    subject,
    title,
    objective,
    duration_minutes: Number.isFinite(minutes) ? Math.min(120, Math.max(10, Math.round(minutes))) : 30,
    why_it_matters: text(raw?.why_it_matters),
    parent_background: background,
    materials: strings(raw?.materials),
    parent_prep: strings(raw?.parent_prep),
    teaching_script: script,
    teaching_steps: steps,
    worked_examples: worked,
    guided_practice: guided,
    independent_assignment: independent,
    independent_answer_key: independentKey,
    quick_check: quick,
    assessment,
    common_mistakes: mistakes,
    discussion_questions: strings(raw?.discussion_questions),
    real_world_connection: text(raw?.real_world_connection),
    differentiation: { support, extension },
    ...(printable ? { printable } : {}),
    resources: normalizeResources(raw?.resources, allowedFiles),
  };
}

function sameSubject(a: string, b: string) {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x.includes(y) || y.includes(x)) return true;
  if (MATH.test(x) && MATH.test(y)) return true;
  if (LANGUAGE.test(x) && LANGUAGE.test(y)) return true;
  return false;
}

// Checks a written day. Structural problems (missing lessons or subjects, empty
// enrichment) reject the whole day. Lessons that are merely too thin are kept
// as "pending" so only those lessons get rewritten, not the whole day.
export function validateDayDraft(
  raw: any,
  day: SchoolDay,
  planned: DayPlanLesson[],
  weekNumber: number,
  allowedFiles: Set<string> | null
): DayDraft {
  const src = Array.isArray(raw?.lessons) ? raw : raw?.day && typeof raw.day === "object" ? raw.day : raw;
  if (!src || typeof src !== "object") fail("The response was not a JSON object.");
  const where = `Week ${weekNumber} ${day}`;

  const lessonsRaw = Array.isArray(src.lessons) ? src.lessons : [];
  const needed = Math.max(MIN_LESSONS_PER_DAY, planned.length);
  if (lessonsRaw.length < needed) fail(`${where} needs ${needed} complete lessons (the planned ones) but had ${lessonsRaw.length}.`);

  for (const plan of planned) {
    if (!lessonsRaw.some((lesson: any) => sameSubject(text(lesson?.subject), plan.subject))) {
      fail(`${where} is missing the planned ${plan.subject} lesson ("${plan.title}").`);
    }
  }

  const enrichmentRaw = src.enrichment ?? {};
  const enrichment = {
    physical_education: text(enrichmentRaw.physical_education),
    nature_or_outdoor_learning: text(enrichmentRaw.nature_or_outdoor_learning),
    life_skill_or_real_world: text(enrichmentRaw.life_skill_or_real_world),
    creative_or_social: text(enrichmentRaw.creative_or_social),
  };
  if (Object.values(enrichment).some((value) => !value)) fail(`${where} needs all four enrichment fields filled in.`);
  rejectOutside(`${where} enrichment`, enrichment);

  const lessons: Array<CurriculumLesson | null> = [];
  const pending: DayDraft["pending"] = [];
  lessonsRaw.slice(0, MAX_LESSONS_PER_DAY).forEach((lesson: any, i: number) => {
    try {
      lessons.push(normalizeLesson(lesson, `${where} lesson ${i + 1}`, allowedFiles));
    } catch (error) {
      if (!(error instanceof CurriculumValidationError)) throw error;
      lessons.push(null);
      pending.push({ index: i, raw: lesson, reason: error.message, attempts: 0 });
    }
  });

  return { day, focus: text(src.focus), parent_overview: text(src.parent_overview), enrichment, lessons, pending };
}

// Checks a single rewritten lesson.
export function validateRepairedLesson(raw: any, where: string, allowedFiles: Set<string> | null): CurriculumLesson {
  const src = raw?.lesson && typeof raw.lesson === "object" ? raw.lesson : raw;
  if (!src || typeof src !== "object") fail("The response was not a JSON object.");
  return normalizeLesson(src, where, allowedFiles);
}

// A day is finished once every lesson in its draft has passed.
export function finishDraft(draft: DayDraft): CurriculumDay | null {
  if (draft.pending.length || draft.lessons.some((lesson) => !lesson)) return null;
  return {
    day: draft.day,
    focus: draft.focus,
    parent_overview: draft.parent_overview,
    lessons: draft.lessons as CurriculumLesson[],
    enrichment: draft.enrichment,
  };
}

// Strict, all-or-nothing check of a day (used by tests and simple callers).
export function validateDay(
  raw: any,
  day: SchoolDay,
  planned: DayPlanLesson[],
  weekNumber: number,
  allowedFiles: Set<string> | null
): CurriculumDay {
  const draft = validateDayDraft(raw, day, planned, weekNumber, allowedFiles);
  if (draft.pending.length) fail(draft.pending[0].reason);
  return finishDraft(draft)!;
}

// Puts a fully written week together once its plan and all five days exist.
export function assembleWeek(wip: WeekInProgress): CurriculumWeek {
  const { overview } = wip;
  const days = SCHOOL_DAYS.map((day) => {
    const written = wip.days[day];
    if (!written) throw new Error(`Week ${wip.week_number} ${day} has not been written yet.`);
    return written;
  });
  return {
    week_number: wip.week_number,
    theme: overview.theme,
    essential_question: overview.essential_question,
    overview: overview.overview,
    learning_goals: overview.learning_goals,
    vocabulary: overview.vocabulary,
    materials_for_week: overview.materials_for_week,
    current_book: overview.current_book,
    days,
    weekly_project: overview.weekly_project,
    weekly_quiz: overview.weekly_quiz,
    parent_check_in: overview.parent_check_in,
    progress_evidence: overview.progress_evidence,
  };
}

// ---------------------------------------------------------------------------
// Stage 2c: cumulative tests
// ---------------------------------------------------------------------------

export function validateQuarterAssessment(raw: any, label: string, afterWeek: number, weeksCovered: string): QuarterAssessment {
  if (!raw || typeof raw !== "object") fail("The response was not a JSON object.");
  rejectOutside(`The ${label} test`, raw);

  const sections = (Array.isArray(raw.sections) ? raw.sections : [])
    .map((section: any) => ({ subject: text(section?.subject), questions: qaList(section?.questions) }))
    .filter((section: { subject: string; questions: QuestionAnswer[] }) => section.subject && section.questions.length > 0);
  if (sections.length < 2) fail(`The ${label} test needs at least 2 subject sections (Math and Language Arts at minimum).`);
  const total = sections.reduce((sum: number, section: { questions: QuestionAnswer[] }) => sum + section.questions.length, 0);
  if (total < LESSON_DEPTH.quarterTestQuestions) {
    fail(`The ${label} test needs at least ${LESSON_DEPTH.quarterTestQuestions} questions with answers in total (it had ${total}).`);
  }

  return {
    label,
    after_week: afterWeek,
    weeks_covered: weeksCovered,
    instructions: text(raw.instructions),
    sections,
    scoring_guide: strings(raw.scoring_guide),
    next_steps: strings(raw.next_steps),
  };
}

export function assessmentLabel(pkg: BlueprintPackage, afterWeek: number) {
  const milestones = getMilestoneWeeks(pkg);
  const index = milestones.indexOf(afterWeek);
  const start = index <= 0 ? 1 : milestones[index - 1] + 1;
  const label = pkg === "annual" ? `Quarter ${index + 1}` : `Term ${index + 1}`;
  return { label, weeksCovered: `${start}-${afterWeek}`, start };
}

// The first finished milestone week that still has no cumulative test, if any.
export function pendingAssessmentWeek(pkg: BlueprintPackage, weeks: Array<{ week_number: number }>, assessments: QuarterAssessment[] | undefined) {
  const done = new Set(weeks.map((w) => w.week_number));
  const have = new Set((assessments || []).map((a) => a.after_week));
  return getMilestoneWeeks(pkg).find((week) => done.has(week) && !have.has(week)) ?? null;
}

// ---------------------------------------------------------------------------
// Stage 3: summer
// ---------------------------------------------------------------------------

export function validateSummer(raw: any): { summer_track: SummerWeek[]; summer_guidance: string[] } {
  const weeksRaw = Array.isArray(raw?.summer_track) ? raw.summer_track : [];
  rejectOutside("The summer track", raw);
  if (weeksRaw.length !== SUMMER_WEEKS) fail(`"summer_track" must contain exactly ${SUMMER_WEEKS} weeks but contained ${weeksRaw.length}.`);

  const summer_track: SummerWeek[] = weeksRaw.map((item: any, index: number) => {
    const expected = index + 1;
    const theme = text(item?.theme);
    if (isPlaceholder(theme)) fail(`Summer week ${expected} needs a theme.`);
    const activitiesRaw = Array.isArray(item?.activities) ? item.activities : [];
    if (activitiesRaw.length < SUMMER_ACTIVITIES_PER_WEEK) {
      fail(`Summer week ${expected} needs at least ${SUMMER_ACTIVITIES_PER_WEEK} activities.`);
    }
    const activities = activitiesRaw.map((activity: any, i: number) => {
      const title = text(activity?.title);
      const instructions = strings(activity?.instructions);
      if (isPlaceholder(title) || instructions.length < 2) fail(`Summer week ${expected} activity ${i + 1} needs a real title and at least 3 instructions.`);
      const minutes = Number(activity?.duration_minutes);
      return {
        title,
        subject: text(activity?.subject) || "Enrichment",
        duration_minutes: Number.isFinite(minutes) ? Math.min(90, Math.max(5, Math.round(minutes))) : 25,
        materials: strings(activity?.materials),
        instructions,
        skill_refreshed: text(activity?.skill_refreshed),
      };
    });
    return { week_number: expected, theme, parent_note: text(item?.parent_note), activities };
  });

  return { summer_track, summer_guidance: strings(raw?.summer_guidance) };
}

// ---------------------------------------------------------------------------
// Used by the publish route: is this blueprint actually complete?
// ---------------------------------------------------------------------------

export function checkBlueprintComplete(blueprint: any): string | null {
  if (!blueprint || typeof blueprint !== "object") return "There is no blueprint to publish.";
  const pkg: BlueprintPackage = blueprint.package === "annual" ? "annual" : "semester";
  const required = getPackageDuration(pkg);

  if (!text(blueprint.summary)) return "Please add an executive summary before publishing.";

  const weeks = Array.isArray(blueprint.weeks) ? blueprint.weeks : [];
  if (weeks.length !== required) return `The curriculum must contain all ${required} weeks before it can be published (it has ${weeks.length}).`;

  const numbers = weeks.map((w: any) => w?.week_number).sort((a: number, b: number) => a - b);
  if (numbers.some((n: number, i: number) => n !== i + 1)) return "The curriculum contains missing or duplicate week numbers.";

  for (const week of weeks) {
    const days = Array.isArray(week?.days) ? week.days : [];
    if (days.length !== 5 || days.some((d: any) => !Array.isArray(d?.lessons) || d.lessons.length < 2)) {
      return `Week ${week?.week_number} is incomplete. Regenerate the curriculum or fix that week before publishing.`;
    }
  }

  const missingTest = pendingAssessmentWeek(pkg, weeks, blueprint.quarter_assessments);
  if (missingTest !== null) return `The cumulative test after week ${missingTest} has not been written yet. Click Resume to finish it.`;

  if (pkg === "annual") {
    const summer = Array.isArray(blueprint.summer_track) ? blueprint.summer_track : [];
    if (summer.length !== SUMMER_WEEKS) return `The annual package needs the ${SUMMER_WEEKS}-week summer refresher track before it can be published.`;
  }

  // The program must be 100% self-contained. Block anything that sends the family elsewhere.
  const checks: Array<[string, unknown]> = [
    ["The curriculum recommendations", blueprint.curriculum_recommendations],
    ...weeks.map((week: any): [string, unknown] => [`Week ${week?.week_number}`, week]),
    ["The quarter tests", blueprint.quarter_assessments],
    ["The summer track", blueprint.summer_track],
  ];
  for (const [label, value] of checks) {
    const found = findOutsideReference(value);
    if (found) {
      return `${label} sends the family to something outside the program ("${found}"). Edit it out or regenerate the curriculum before publishing.`;
    }
  }

  return null;
}
