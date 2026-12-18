export type BlueprintPackage = "semester" | "annual";
export type CurriculumStatus = "draft" | "review" | "active";

export type SchoolDay = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export type CurriculumResource = {
  title: string;
  kind: "library_pdf" | "household_material" | "local_place" | "book" | "website";
  description: string;
  library_file?: string;
  estimated_cost?: "free" | "low" | "moderate" | "unknown";
};

export type QuestionAnswer = { question: string; answer: string };

export type WorkedExample = {
  problem: string;
  steps: string[];
  answer: string;
};

export type Printable = {
  title: string;
  student_instructions: string;
  // Optional reading passage, story, data table or word-problem setup printed above the tasks.
  passage?: string;
  questions_or_tasks: string[];
  answer_key: string[];
};

export type CurriculumLesson = {
  subject: string;
  title: string;
  objective: string;
  duration_minutes: number;
  why_it_matters?: string;
  // Plain-language explanation of the concept for a parent who is not a teacher.
  parent_background?: string;
  materials: string[];
  parent_prep: string[];
  teaching_script: string;
  teaching_steps: string[];
  worked_examples?: WorkedExample[];
  guided_practice: string[];
  independent_assignment: string[];
  independent_answer_key?: string[];
  quick_check?: QuestionAnswer[];
  assessment: string[];
  common_mistakes?: string[];
  discussion_questions?: string[];
  real_world_connection?: string;
  differentiation: {
    support: string[];
    extension: string[];
  };
  printable?: Printable;
  resources: CurriculumResource[];
};

export type DayEnrichment = {
  physical_education: string;
  nature_or_outdoor_learning: string;
  life_skill_or_real_world: string;
  creative_or_social: string;
};

export type CurriculumDay = {
  day: SchoolDay;
  focus: string;
  parent_overview?: string;
  lessons: CurriculumLesson[];
  enrichment: DayEnrichment;
};

export type WeeklyQuiz = {
  title: string;
  instructions: string;
  questions: QuestionAnswer[];
};

export type BookPick = {
  title: string;
  author: string;
  why_it_fits: string;
};

export type WeekProject = {
  title: string;
  instructions: string[];
  materials: string[];
  success_criteria: string[];
};

export type CurriculumWeek = {
  week_number: number;
  theme: string;
  essential_question: string;
  // A short note to the parent about what this week is about and how it flows.
  overview?: string;
  learning_goals: string[];
  vocabulary: string[];
  materials_for_week: string[];
  current_book?: BookPick | null;
  days: CurriculumDay[];
  weekly_project: WeekProject;
  weekly_quiz?: WeeklyQuiz;
  parent_check_in: string[];
  progress_evidence: string[];
};

// ---- A week is written in pieces: first its plan, then each day in full ----

export type DayPlanLesson = { subject: string; title: string; covers: string };

export type WeekOverview = {
  week_number: number;
  theme: string;
  essential_question: string;
  overview: string;
  learning_goals: string[];
  vocabulary: string[];
  materials_for_week: string[];
  current_book: BookPick | null;
  day_plan: Record<SchoolDay, { focus: string; lessons: DayPlanLesson[] }>;
  weekly_project: WeekProject;
  weekly_quiz: WeeklyQuiz;
  parent_check_in: string[];
  progress_evidence: string[];
};

// A written day whose good lessons are kept while thin ones are rewritten.
export type DayDraft = {
  day: SchoolDay;
  focus: string;
  parent_overview: string;
  enrichment: DayEnrichment;
  lessons: Array<CurriculumLesson | null>;
  pending: Array<{ index: number; raw: unknown; reason: string; attempts: number }>;
};

export type WeekInProgress = {
  week_number: number;
  overview: WeekOverview;
  days: Partial<Record<SchoolDay, CurriculumDay>>;
  drafts?: Partial<Record<SchoolDay, DayDraft>>;
};

// ---- Cumulative tests at the end of each quarter (or third of a semester) ----

export type QuarterAssessment = {
  label: string;
  after_week: number;
  weeks_covered: string;
  instructions: string;
  sections: Array<{ subject: string; questions: QuestionAnswer[] }>;
  scoring_guide: string[];
  next_steps: string[];
};

// ---- Stage 1 output: the whole-year map every week is written against ----

export type PlanMapWeek = {
  week_number: number;
  quarter: number;
  theme: string;
  essential_question: string;
  learning_goals: string[];
  // Keys are the subjects this child actually studies, values say what that
  // subject covers this week, e.g. { "Math": "Multiplication as equal groups" }.
  subject_focus: Record<string, string>;
  is_review_week: boolean;
};

export type QuarterMilestone = {
  label: string;
  weeks: string;
  milestone: string;
  how_to_check: string;
};

export type CurriculumRecommendation = {
  subject: string;
  recommended_program: string;
  style: string;
  reasoning: string;
};

export type SupplyGroup = { category: string; items: string[] };

// ---- Stage 3 output: optional summer refreshers (annual package only) ----

export type SummerActivity = {
  title: string;
  subject: string;
  duration_minutes: number;
  materials: string[];
  instructions: string[];
  skill_refreshed: string;
};

export type SummerWeek = {
  week_number: number;
  theme: string;
  parent_note: string;
  activities: SummerActivity[];
};

export type CurriculumBlueprint = {
  schema_version: 3;
  package: BlueprintPackage;
  duration_weeks: number;
  generated_at: string;
  child: {
    name: string;
    age_or_grade: string;
  };
  // "summary" is what the parent dashboard and the admin editor show.
  // "family_summary" is kept equal to it for older code paths.
  summary: string;
  family_summary: string;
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
  weeks: CurriculumWeek[];
  week_in_progress?: WeekInProgress | null;
  quarter_assessments: QuarterAssessment[];
  summer_track?: SummerWeek[];
  summer_guidance?: string[];
  bria_notes: string;
};

export type GenerationStep = "scope" | "week" | "assessment" | "summer" | "complete";

export type GenerationProgress = {
  step: GenerationStep;
  completedWeeks: number;
  totalWeeks: number;
  summerDone: boolean;
  summerRequired: boolean;
  percent: number;
  label: string;
};
