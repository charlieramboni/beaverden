export type BlueprintPackage = "semester" | "annual";
export type CurriculumStatus = "draft" | "review" | "active";

export type CurriculumResource = {
  title: string;
  kind: "library_pdf" | "household_material" | "local_place" | "book" | "website";
  description: string;
  library_file?: string;
  estimated_cost?: "free" | "low" | "moderate" | "unknown";
};

export type CurriculumLesson = {
  subject: string;
  title: string;
  objective: string;
  duration_minutes: number;
  materials: string[];
  parent_prep: string[];
  teaching_script: string;
  teaching_steps: string[];
  guided_practice: string[];
  independent_assignment: string[];
  assessment: string[];
  differentiation: {
    support: string[];
    extension: string[];
  };
  printable?: {
    title: string;
    student_instructions: string;
    questions_or_tasks: string[];
    answer_key: string[];
  };
  resources: CurriculumResource[];
};

export type CurriculumDay = {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  focus: string;
  lessons: CurriculumLesson[];
  enrichment: {
    physical_education: string;
    nature_or_outdoor_learning: string;
    life_skill_or_real_world: string;
    creative_or_social: string;
  };
};

export type CurriculumWeek = {
  week_number: number;
  theme: string;
  essential_question: string;
  learning_goals: string[];
  vocabulary: string[];
  days: CurriculumDay[];
  weekly_project: {
    title: string;
    instructions: string[];
    materials: string[];
    success_criteria: string[];
  };
  parent_check_in: string[];
  progress_evidence: string[];
};

export type CurriculumBlueprint = {
  schema_version: 1;
  package: BlueprintPackage;
  duration_weeks: 18 | 36;
  child: {
    name: string;
    age_or_grade: string;
    interests: string[];
    learning_preferences: string[];
  };
  family_summary: string;
  educational_priorities: string[];
  teaching_approach: string[];
  curriculum_recommendations: Array<{
    subject: string;
    recommendation: string;
    rationale: string;
  }>;
  weekly_rhythm: Record<string, string[]>;
  weeks: CurriculumWeek[];
  local_learning: Array<{
    activity: string;
    location_type: string;
    why_it_fits: string;
    estimated_cost: "free" | "low" | "moderate" | "unknown";
  }>;
  parent_guidance: string[];
  bria_notes: string;
};

export type CurriculumGenerationProgress = {
  target_weeks: number;
  completed_weeks: number[];
  next_week: number;
  last_error?: string;
  updated_at: string;
};
