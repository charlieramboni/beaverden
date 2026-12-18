import type { BlueprintPackage } from "./types";

// ---------------------------------------------------------------------------
// One place to change program length.
//   annual   = 36 instructional weeks (4 quarters of 9) + a light summer track
//   semester = 18 instructional weeks (set to 20 here if you want a longer one)
// ---------------------------------------------------------------------------
export const PACKAGE_WEEKS: Record<BlueprintPackage, number> = {
  semester: 18,
  annual: 36,
};

// Annual families also get a light, optional summer track of refreshers.
export const SUMMER_WEEKS = 12;
export const SUMMER_ACTIVITIES_PER_WEEK = 3;

export const SCHOOL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

// How full each school day is. Every lesson is a complete teacher's guide.
export const MIN_LESSONS_PER_DAY = 4;
export const MAX_LESSONS_PER_DAY = 6;

// Depth rules every lesson must meet (checked before anything is saved).
export const LESSON_DEPTH = {
  scriptWords: 120,
  backgroundWords: 50,
  teachingSteps: 5,
  workedExamples: 2,
  guidedPractice: 3,
  independentItems: 5,
  quickCheck: 3,
  commonMistakes: 2,
  supportIdeas: 2,
  extensionIdeas: 2,
  printableTasks: 8,
  weeklyQuizQuestions: 10,
  quarterTestQuestions: 25,
};

export function getPackageDuration(pkg: BlueprintPackage): number {
  return PACKAGE_WEEKS[pkg];
}

export function includesSummerTrack(pkg: BlueprintPackage): boolean {
  return pkg === "annual";
}

// Weeks that close out a quarter (annual) or a third of the semester.
// These weeks still contain full lessons, but they review and check progress.
export function getMilestoneWeeks(pkg: BlueprintPackage): number[] {
  return pkg === "annual" ? [9, 18, 27, 36] : [6, 12, 18];
}

export function quarterForWeek(pkg: BlueprintPackage, week: number): number {
  const total = getPackageDuration(pkg);
  const size = total / (pkg === "annual" ? 4 : 3);
  return Math.min(Math.ceil(week / size), pkg === "annual" ? 4 : 3);
}
