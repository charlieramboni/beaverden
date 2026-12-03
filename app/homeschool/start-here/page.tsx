"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Home, User } from "lucide-react";
import Header from "@/components/site/Header";
import { createClient } from "@/lib/supabase/client";
import {
  INTAKE_PENDING_KEY as BASE_PENDING_KEY,
  INTAKE_STORAGE_KEY as BASE_STORAGE_KEY,
  isSelectedPackage,
  packageSelectionPath,
} from "@/lib/intake/pending";

type Question = {
  id: number;
  category: string;
  question: string;
  description?: string;
  type: "single" | "multiple" | "text";
  options?: string[];
  placeholder?: string;
};

const questions: Question[] = [
  {
    id: 1,
    category: "Your Child",
    question: "What does your child enjoy?",
    description: "Think about the things that naturally grab their attention, even if they don't seem educational.",
    type: "multiple",
    options: [
      "Reading or stories",
      "Building or creating",
      "Art or drawing",
      "Science or nature",
      "Animals",
      "Music",
      "Sports or movement",
      "Technology or games",
      "History or interesting facts",
      "Pretend play or imagination",
      "Being outdoors",
      "Something else",
    ],
  },
  {
    id: 2,
    category: "Your Child",
    question: "What does your child tend to dislike?",
    description: "There are no wrong answers. Knowing what doesn't work can be just as useful as knowing what does.",
    type: "multiple",
    options: [
      "Long periods of sitting",
      "Worksheets",
      "Reading",
      "Writing",
      "Math",
      "Being told exactly what to do",
      "Working independently",
      "Working with other people",
      "Memorizing information",
      "Tests or quizzes",
      "Something else",
    ],
  },
  {
    id: 3,
    category: "Your Child",
    question: "How would you describe your child's personality?",
    type: "multiple",
    options: [
      "Quiet and thoughtful",
      "Outgoing and social",
      "Very energetic",
      "Independent",
      "Highly curious",
      "Creative",
      "Sensitive",
      "Strong-willed",
      "Easygoing",
      "Easily frustrated",
      "Needs lots of encouragement",
    ],
  },
  {
    id: 4,
    category: "Your Child",
    question: "How does your child seem to learn best?",
    description: "Choose everything that sounds like your child.",
    type: "multiple",
    options: [
      "Seeing things",
      "Hearing explanations",
      "Reading",
      "Doing things hands-on",
      "Moving around",
      "Talking things through",
      "Trying things independently",
      "Working with someone else",
      "Watching someone demonstrate it",
      "A combination of different approaches",
    ],
  },
  {
    id: 5,
    category: "Your Child",
    question: "What tends to motivate your child?",
    type: "multiple",
    options: [
      "Praise and encouragement",
      "Being able to choose",
      "Competition or challenges",
      "Rewards",
      "Getting really good at something",
      "Helping other people",
      "Curiosity",
      "Finishing a project",
      "Seeing real-world results",
      "I'm not sure yet",
    ],
  },
  {
    id: 6,
    category: "Your Child",
    question: "What are your biggest concerns about your child's education?",
    type: "multiple",
    options: [
      "Falling behind",
      "Reading",
      "Writing",
      "Math",
      "Socialization",
      "Motivation",
      "Confidence",
      "Attention",
      "Keeping up with everything",
      "Finding the right curriculum",
      "Making homeschooling enjoyable",
      "I don't know where to start",
    ],
  },
  {
    id: 7,
    category: "Your Family",
    question: "Why are you considering homeschooling?",
    type: "multiple",
    options: [
      "We want more flexibility",
      "Traditional school isn't working",
      "We want more control over education",
      "My child is struggling in school",
      "We want more time together",
      "We want education to follow our child's interests",
      "We are looking for a different approach",
      "We're already homeschooling and want help",
      "Another reason",
    ],
  },
  {
    id: 8,
    category: "Your Family",
    question: "How much time can your family realistically dedicate to homeschooling each day?",
    type: "single",
    options: [
      "Less than 1 hour",
      "1–2 hours",
      "2–3 hours",
      "3–4 hours",
      "4–5 hours",
      "More than 5 hours",
      "It varies significantly",
    ],
  },
  {
    id: 9,
    category: "Your Family",
    question: "What does your typical weekday look like?",
    type: "multiple",
    options: [
      "I work full-time",
      "I work part-time",
      "I work from home",
      "I stay home with the kids",
      "We have multiple children",
      "Our schedule changes frequently",
      "We have a fairly predictable schedule",
      "We have appointments or activities throughout the week",
    ],
  },
  {
    id: 10,
    category: "Your Family",
    question: "What is your biggest practical challenge?",
    type: "multiple",
    options: [
      "Time",
      "Money",
      "Organization",
      "Knowing what to teach",
      "Keeping my child motivated",
      "Balancing multiple children",
      "My work schedule",
      "Finding resources",
      "Creating a routine",
      "I'm overwhelmed by all of it",
    ],
  },
  {
    id: 11,
    category: "Your Family",
    question: "What kind of homeschool environment sounds most realistic for your family?",
    type: "single",
    options: [
      "Structured and scheduled",
      "Mostly structured with flexibility",
      "Flexible and interest-led",
      "Very relaxed and child-led",
      "I'm not sure yet",
    ],
  },
  {
    id: 12,
    category: "Your Family",
    question: "What kind of budget are you comfortable putting toward homeschooling?",
    type: "single",
    options: [
      "As little as possible",
      "Under $25 per month",
      "$25–$50 per month",
      "$50–$100 per month",
      "$100+ per month",
      "It depends on the resource",
    ],
  },
  {
    id: 13,
    category: "Your Goals",
    question: "What would make you feel like homeschooling is working?",
    type: "multiple",
    options: [
      "My child enjoys learning",
      "My child becomes more confident",
      "We're making academic progress",
      "Our family has less stress",
      "My child becomes more independent",
      "We're able to follow their interests",
      "We have more flexibility",
      "We're spending more meaningful time together",
      "Something else",
    ],
  },
  {
    id: 14,
    category: "Your Goals",
    question: "What are your most important educational priorities?",
    type: "multiple",
    options: [
      "Reading",
      "Writing",
      "Math",
      "Science",
      "History",
      "Art",
      "Life skills",
      "Critical thinking",
      "Creativity",
      "Independence",
      "Exploration and curiosity",
    ],
  },
  {
    id: 15,
    category: "Your Goals",
    question: "How important is flexibility to your family?",
    type: "single",
    options: [
      "Extremely important",
      "Very important",
      "Somewhat important",
      "Not a major concern",
    ],
  },
  {
    id: 16,
    category: "Your Goals",
    question: "What would you most like help with?",
    type: "multiple",
    options: [
      "Choosing curriculum",
      "Creating a schedule",
      "Understanding how my child learns",
      "Finding activities",
      "Keeping my child motivated",
      "Balancing homeschooling with work",
      "Teaching multiple children",
      "Knowing what my child should be learning",
      "Building confidence as a homeschool parent",
      "Creating an overall plan",
    ],
  },
  {
    id: 17,
    category: "Your Experience",
    question: "Have you homeschooled before?",
    type: "single",
    options: [
      "No, this is completely new to me",
      "I've researched it but haven't started",
      "We just started",
      "We've been homeschooling for less than a year",
      "We've been homeschooling for 1–3 years",
      "We've been homeschooling for more than 3 years",
    ],
  },
  {
    id: 18,
    category: "Your Experience",
    question: "What has been the hardest part so far?",
    type: "multiple",
    options: [
      "Getting started",
      "Finding a routine",
      "Choosing resources",
      "Keeping my child engaged",
      "Knowing whether we're doing enough",
      "Managing my own expectations",
      "Balancing everything",
      "My child resisting schoolwork",
      "Nothing has been particularly difficult",
      "Something else",
    ],
  },
  {
    id: 19,
    category: "Your Vision",
    question: "If homeschooling went exactly the way you hoped, what would it look like?",
    description: "Don't worry about whether it's realistic yet. Tell us what you'd love your family's homeschool to feel like.",
    type: "text",
    placeholder: "Describe your ideal homeschool experience...",
  },
  {
    id: 20,
    category: "Your Vision",
    question: "Is there anything else you want us to know about your child or your family?",
    description: "This is your chance to tell us something that the questions didn't cover.",
    type: "text",
    placeholder: "Anything else you'd like us to know...",
  },
];

type Answers = Record<number, string[]>;
type SaveState = "idle" | "saved" | "anon" | "error";

function toRows(answers: Answers) {
  return questions.map((q) => ({
    id: q.id,
    category: q.category,
    question: q.question,
    answer: answers[q.id] ?? [],
  }));
}

function fromRows(rows: any[]): Answers {
  const result: Answers = {};
  if (Array.isArray(rows)) {
    for (const row of rows) {
      if (row && typeof row.id === "number" && Array.isArray(row.answer)) {
        result[row.id] = row.answer;
      }
    }
  }
  return result;
}

export default function StartHerePage() {
  const supabase = useMemo(() => createClient(), []);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [completed, setCompleted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saving, setSaving] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<"semester" | "annual" | null>(null);
  const [continuing, setContinuing] = useState(false);
  const shouldContinueRef = useRef(false);

  // Per-child state
  const [childId, setChildId] = useState<string | null>(null);
  const [childName, setChildName] = useState<string | null>(null);

  const lastSyncedStep = useRef(-1);

  const question = questions[currentQuestion];
  const answer = answers[question.id] ?? [];
  const textValue = answer ?? "";

  const storageKey = childId ? `${BASE_STORAGE_KEY}-${childId}` : BASE_STORAGE_KEY;
  const pendingKey = childId ? `${BASE_PENDING_KEY}-${childId}` : BASE_PENDING_KEY;

  const progress = useMemo(
    () => ((currentQuestion + 1) / questions.length) * 100,
    [currentQuestion]
  );

  // Save answers per-child with direct ID check and graceful fallback
  async function syncToSupabase(
    data: Answers,
    done: boolean,
    targetChildId: string | null
  ): Promise<SaveState> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return "anon";

      const payload: Record<string, any> = {
        user_id: user.id,
        answers: toRows(data),
        status: done ? "submitted" : "in_progress",
        updated_at: new Date().toISOString(),
      };

      if (targetChildId) {
        payload.child_id = targetChildId;
      }

      // Check if an intake row already exists for this user (and child if provided)
      let query = supabase
        .from("intake_responses")
        .select("id")
        .eq("user_id", user.id);

      if (targetChildId) {
        query = query.eq("child_id", targetChildId);
      }

      const { data: existing } = await query.limit(1).maybeSingle();

      let error;

      if (existing?.id) {
        const res = await supabase
          .from("intake_responses")
          .update(payload)
          .eq("id", existing.id);
        error = res.error;
      } else {
        const res = await supabase.from("intake_responses").insert(payload);
        error = res.error;

        // Fallback if child_id column is not in DB schema yet
        if (error && payload.child_id) {
          console.warn("Retrying intake save without child_id fallback...", error);
          delete payload.child_id;

          const { data: userExisting } = await supabase
            .from("intake_responses")
            .select("id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

          if (userExisting?.id) {
            const fallbackRes = await supabase
              .from("intake_responses")
              .update(payload)
              .eq("id", userExisting.id);
            error = fallbackRes.error;
          } else {
            const fallbackRes = await supabase
              .from("intake_responses")
              .insert(payload);
            error = fallbackRes.error;
          }
        }
      }

      if (error) {
        console.error("Intake save error:", error);
        return "error";
      }

      if (done) {
        try {
          localStorage.removeItem(pendingKey);
        } catch {
          /* ignore */
        }
      }
      return "saved";
    } catch (err) {
      console.error("Intake save failed:", err);
      return "error";
    }
  }

  // Load saved progress for the given child
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const params = new URLSearchParams(window.location.search);
      const queryChild = params.get("child");
      const queryPackage = params.get("package");
      const savedPackage = localStorage.getItem("beaver-selected-package");

      if (queryChild) {
        setChildId(queryChild);
      }

      const validPackage = isSelectedPackage(queryPackage)
        ? queryPackage
        : isSelectedPackage(savedPackage)
          ? savedPackage
          : null;

      if (validPackage) {
        setSelectedPackage(validPackage);
        try {
          localStorage.setItem("beaver-selected-package", validPackage);
        } catch {
          /* ignore */
        }
      }

      if (queryChild) {
        try {
          const { data: childData } = await supabase
            .from("children")
            .select("first_name")
            .eq("id", queryChild)
            .maybeSingle();

          if (childData?.first_name && !cancelled) {
            setChildName(childData.first_name);
          }
        } catch {
          /* ignore */
        }
      }

      const activeStorageKey = queryChild
        ? `${BASE_STORAGE_KEY}-${queryChild}`
        : BASE_STORAGE_KEY;

      let local: { answers: Answers; step: number; completed: boolean } | null = null;
      try {
        const raw = localStorage.getItem(activeStorageKey);
        if (raw) local = JSON.parse(raw);
      } catch {
        local = null;
      }

      let nextAnswers: Answers = local?.answers ?? {};
      let nextStep = Math.min(Math.max(local?.step ?? 0, 0), questions.length - 1);
      let nextCompleted = Boolean(local?.completed);
      let userFound = false;
      let savedOk = false;

      let hadPending = false;
      try {
        const activePendingKey = queryChild
          ? `${BASE_PENDING_KEY}-${queryChild}`
          : BASE_PENDING_KEY;
        hadPending = localStorage.getItem(activePendingKey) === "1";
      } catch {
        /* ignore */
      }

      const wantContinue = params.get("continue") === "1" || hadPending;
      // Only show the "saving / next step" state early when we arrived from auth.
      // Guests with a pending flag who reload start-here should still see the create-account card.
      if (params.get("continue") === "1" && !cancelled) setContinuing(true);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          userFound = true;
          if (!cancelled) setLoggedIn(true);

          let query = supabase
            .from("intake_responses")
            .select("answers, status")
            .eq("user_id", user.id);

          if (queryChild) {
            query = query.eq("child_id", queryChild);
          }

          const { data: row } = await query.maybeSingle();

          const localHasData = Object.keys(nextAnswers).length > 0;

          if (row && !localHasData) {
            nextAnswers = fromRows(Array.isArray(row.answers) ? row.answers : []);
            nextCompleted = row.status === "submitted";
            nextStep = nextCompleted ? questions.length - 1 : 0;
            if (nextCompleted) {
              savedOk = true;
              if (!cancelled) setSaveState("saved");
            }
            if (!nextCompleted) {
              const firstUnanswered = questions.findIndex((q) => !nextAnswers[q.id]?.length);
              nextStep = firstUnanswered === -1 ? 0 : firstUnanswered;
            }
          } else if (localHasData && nextCompleted && row?.status !== "submitted") {
            const result = await syncToSupabase(nextAnswers, true, queryChild);
            savedOk = result === "saved";
            if (!cancelled) setSaveState(result);
          } else if (nextCompleted && row?.status === "submitted") {
            savedOk = true;
            if (!cancelled) setSaveState("saved");
          }
        }
      } catch {
        /* Supabase unavailable: work off local device storage */
      }

      if (cancelled) return;
      shouldContinueRef.current = wantContinue && nextCompleted;

      if (wantContinue && nextCompleted && userFound && savedOk) {
        setContinuing(true);
        setAnswers(nextAnswers);
        setCurrentQuestion(nextStep);
        setCompleted(nextCompleted);
        setHydrated(true);
        window.location.replace(packageSelectionPath(validPackage));
        return;
      }

      if (wantContinue && !cancelled) setContinuing(false);

      // Guests who already finished (reload, new tab, Back from /signup) need the
      // create-account card. Without this the save state stays "idle" and the card is blank.
      if (nextCompleted && !userFound) setSaveState("anon");
      setAnswers(nextAnswers);
      setCurrentQuestion(nextStep);
      setCompleted(nextCompleted);
      setHydrated(true);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ answers, step: currentQuestion, completed })
      );
    } catch {
      /* ignore */
    }
  }, [answers, currentQuestion, completed, hydrated, storageKey]);

  function selectOption(option: string) {
    if (question.type === "single") {
      setAnswers((prev) => ({ ...prev, [question.id]: [option] }));
      return;
    }

    setAnswers((prev) => {
      const existing = prev[question.id] ?? [];
      return {
        ...prev,
        [question.id]: existing.includes(option)
          ? existing.filter((item) => item !== option)
          : [...existing, option],
      };
    });
  }

  function updateText(value: string) {
    setAnswers((prev) => ({ ...prev, [question.id]: [value] }));
  }

  async function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setCompleted(true);
      setSaving(true);
      const result = await syncToSupabase(answers, true, childId);
      setSaveState(result);
      setSaving(false);

      if (result === "anon") {
        try {
          localStorage.setItem(pendingKey, "1");
        } catch {
          /* ignore */
        }
      }
      return;
    }

    if (loggedIn && currentQuestion > lastSyncedStep.current && currentQuestion % 4 === 3) {
      lastSyncedStep.current = currentQuestion;
      void syncToSupabase(answers, false, childId);
    }

    setCurrentQuestion((prev) => prev + 1);
  }

  function previousQuestion() {
    if (currentQuestion === 0) return;
    setCurrentQuestion((prev) => prev - 1);
  }

      function isAnswered() {
    const raw: any = answer;
    if (typeof raw === "string") {
      return raw.trim().length > 0;
    }
    if (Array.isArray(raw)) {
      return raw.length > 0;
    }
    return Boolean(raw);
  }

  async function retrySave() {
    setSaving(true);
    const result = await syncToSupabase(answers, true, childId);
    setSaveState(result);
    setSaving(false);

    if (result === "saved" && shouldContinueRef.current) {
      setContinuing(true);
      window.location.replace(packageSelectionPath(selectedPackage));
    }
  }

  if (!hydrated || continuing) {
    return (
      <>
        <Header />
        <main className="min-h-[calc(100vh-5rem)] bg-den-paper px-6 py-20">
          {continuing ? (
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-den-dark">Saving your answers...</p>
              <p className="mt-3 text-sm leading-7 text-den-muted">
                Next we will take you to choose your package.
              </p>
            </div>
          ) : null}
        </main>
      </>
    );
  }

  if (completed) {
    return (
      <>
        <Header />
        <main className="min-h-[calc(100vh-5rem)] bg-den-paper px-6 py-20">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-den-forest text-white">
              <Check size={30} strokeWidth={2} />
            </div>

            <p className="mt-8 text-xs font-bold uppercase tracking-[0.25em] text-den-gold">
              You&apos;re finished
            </p>

            <h1 className="mt-5 font-display text-2xl leading-[1.4] tracking-[-0.05em] sm:text-4xl">
              THANK YOU FOR TELLING US
              <br />
              ABOUT {childName ? childName.toUpperCase() : "YOUR CHILD"}.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-den-muted sm:text-lg">
              We now have a much better picture of what {childName || "your child"} needs, what your family can
              realistically manage, and what you&apos;re hoping to build.
            </p>

            <div className="mt-10 w-full rounded-[1.75rem] bg-white p-7 text-left shadow-sm sm:p-9">
              {saving && <p className="text-sm text-den-muted">Saving answers...</p>}

              {!saving && saveState === "saved" && (
                <>
                  <p className="text-sm font-semibold text-den-dark">Your answers are saved.</p>
                  <p className="mt-3 text-sm leading-7 text-den-muted">
                    Bria will use them as the foundation for {childName ? `${childName}'s` : "your"} personalized Blueprint.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={`/homeschool/checkout${selectedPackage ? `?package=${selectedPackage}` : ""}`}
                      className="inline-flex items-center gap-2 rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                    >
                      Choose your package <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full border border-den-forest px-6 py-3 text-sm font-semibold text-den-forest transition hover:bg-den-forest hover:text-white"
                    >
                      Go to dashboard
                    </Link>
                  </div>
                </>
              )}

              {!saving && (saveState === "anon" || (saveState === "idle" && !loggedIn)) && (
                <>
                  <p className="text-sm font-semibold text-den-dark">
                    One more step: create an account to save these answers.
                  </p>
                  <p className="mt-3 text-sm leading-7 text-den-muted">
                    Your answers are stored on this device for now. Log in or create an account to save them for Bria.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                    >
                      Create account <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 rounded-full border border-den-forest px-6 py-3 text-sm font-semibold text-den-forest transition hover:bg-den-forest hover:text-white"
                    >
                      I already have an account
                    </Link>
                  </div>
                </>
              )}

              {!saving && saveState === "error" && (
                <>
                  <p className="text-sm font-semibold text-red-700">
                    We couldn&apos;t save your answers to your account.
                  </p>
                  <p className="mt-3 text-sm leading-7 text-den-muted">
                    They are still safe on this device. Check your connection and try again.
                  </p>
                  <button
                    type="button"
                    onClick={retrySave}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                  >
                    Try again
                  </button>
                </>
              )}

              {!saving && saveState === "idle" && loggedIn && (
                <>
                  <p className="text-sm font-semibold text-den-dark">Your answers are ready to save.</p>
                  <button
                    type="button"
                    onClick={retrySave}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                  >
                    Save my answers <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>

            <Link
              href={loggedIn ? "/dashboard" : "/pricing"}
              className="mt-8 text-sm font-semibold text-den-muted hover:text-den-dark"
            >
              {loggedIn ? "← Back to Dashboard" : "See packages and pricing"}
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-5rem)] bg-den-paper">
        <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
          <div className="mb-10 flex items-center justify-between">
            <Link
              href={loggedIn ? "/dashboard" : "/"}
              className="inline-flex items-center gap-2 text-sm font-semibold text-den-muted transition-colors hover:text-den-dark"
            >
              <Home size={15} /> {loggedIn ? "Dashboard" : "Home"}
            </Link>

            <span className="text-sm font-semibold text-den-gold">
              {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          {childName && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#d8c8b3] bg-[#fdfaf5] px-4 py-2 text-xs font-bold text-[#8a6a45]">
              <User size={14} /> Intake for {childName}
            </div>
          )}

          <div className="mb-12">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-den-gold">
                {question.category}
              </span>
              <span className="text-xs text-den-muted">{Math.round(progress)}%</span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-[#ddd5c8]">
              <div
                className="h-full rounded-full bg-den-forest transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-7 shadow-sm sm:p-10 md:p-12">
            <div className="max-w-3xl">
              <h1 className="text-2xl font-bold leading-snug text-den-dark sm:text-3xl">
                {question.question}
              </h1>

              {question.description && (
                <p className="mt-5 max-w-2xl text-base leading-7 text-den-muted">
                  {question.description}
                </p>
              )}

              {question.type === "text" ? (
                <textarea
                  value={textValue}
                  onChange={(event) => updateText(event.target.value)}
                  placeholder={question.placeholder}
                  className="mt-8 min-h-44 w-full resize-y rounded-2xl border border-[#ddd5c8] bg-[#faf8f3] p-5 text-base leading-7 text-den-dark outline-none transition focus:border-den-forest focus:ring-2 focus:ring-den-forest/10"
                />
              ) : (
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {question.options?.map((option) => {
                    const selected = answer.includes(option);

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => selectOption(option)}
                        className={`flex min-h-14 items-center justify-between rounded-xl border px-5 py-4 text-left text-sm transition-all ${
                          selected
                            ? "border-den-forest bg-den-forest text-white shadow-sm"
                            : "border-[#ddd5c8] bg-[#faf8f3] text-den-muted hover:border-[#a9a89e] hover:bg-white"
                        }`}
                      >
                        <span>{option}</span>

                        <span
                          className={`ml-4 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected ? "border-white bg-white text-den-forest" : "border-[#c8c3b8]"
                          }`}
                        >
                          {selected && <Check size={13} strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-10 flex items-center justify-between border-t border-[#eee9df] pt-7">
              <button
                type="button"
                onClick={previousQuestion}
                disabled={currentQuestion === 0}
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-den-muted transition-colors hover:text-den-dark disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <button
                type="button"
                onClick={nextQuestion}
                disabled={!isAnswered()}
                className="group inline-flex items-center gap-2 rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white shadow-md shadow-den-forest/10 transition-all hover:-translate-y-0.5 hover:bg-den-dark disabled:pointer-events-none disabled:opacity-40"
              >
                {currentQuestion === questions.length - 1 ? "Finish" : "Continue"}

                {currentQuestion === questions.length - 1 ? (
                  <Check size={17} />
                ) : (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs text-den-muted">
            <ChevronRight size={13} />
            {loggedIn
              ? "Your answers are saved to your account as you go"
              : "Your answers are saved on this device as you go"}
          </div>
        </div>
      </main>
    </>
  );
}