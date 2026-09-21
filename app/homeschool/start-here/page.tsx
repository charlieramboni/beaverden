"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Home,
} from "lucide-react";
import Header from "@/components/site/Header";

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
    description:
      "Think about the things that naturally grab their attention—even if they don't seem educational.",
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
    description:
      "There are no wrong answers. Knowing what doesn't work can be just as useful as knowing what does.",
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
    description:
      "Choose everything that sounds like your child.",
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
    description:
      "Don't worry about whether it's realistic yet. Tell us what you'd love your family's homeschool to feel like.",
    type: "text",
    placeholder:
      "Describe your ideal homeschool experience...",
  },
  {
    id: 20,
    category: "Your Vision",
    question: "Is there anything else you want us to know about your child or your family?",
    description:
      "This is your chance to tell us something that the questions didn't cover.",
    type: "text",
    placeholder:
      "Anything else you'd like us to know...",
  },
];

export default function StartHerePage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [completed, setCompleted] = useState(false);

  const question = questions[currentQuestion];
  const answer = answers[question.id] ?? [];

  const progress = useMemo(
    () => ((currentQuestion + 1) / questions.length) * 100,
    [currentQuestion]
  );

  function selectOption(option: string) {
    if (question.type === "single") {
      setAnswers((previous) => ({
        ...previous,
        [question.id]: [option],
      }));

      return;
    }

    setAnswers((previous) => {
      const existing = previous[question.id] ?? [];

      return {
        ...previous,
        [question.id]: existing.includes(option)
          ? existing.filter((item) => item !== option)
          : [...existing, option],
      };
    });
  }

  function updateText(value: string) {
    setAnswers((previous) => ({
      ...previous,
      [question.id]: [value],
    }));
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setCompleted(true);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
  }

  function previousQuestion() {
    if (currentQuestion === 0) return;

    setCurrentQuestion((previous) => previous - 1);
  }

  function isAnswered() {
    if (question.type === "text") {
      return Boolean(answer[0]?.trim());
    }

    return answer.length > 0;
  }

  if (completed) {
    return (
      <>
        <Header />

        <main className="min-h-[calc(100vh-5rem)] bg-[#f8f4ec] px-6 py-20">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#30483b] text-white">
              <Check size={30} strokeWidth={2} />
            </div>

            <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
              You're finished
            </p>

            <h1 className="mt-5 font-display text-3xl leading-[1.4] tracking-[-0.05em] sm:text-4xl">
              THANK YOU FOR TELLING US
              <br />
              ABOUT YOUR FAMILY.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#59655e] sm:text-lg">
              We now have a much better picture of what your child needs, what
              your family can realistically manage, and what you're hoping to
              build.
            </p>

            <div className="mt-10 w-full rounded-[1.75rem] bg-white p-7 text-left shadow-sm sm:p-9">
              <p className="text-sm font-semibold text-[#24352d]">
                What's next?
              </p>

              <p className="mt-3 text-sm leading-7 text-[#59655e]">
                Your answers will become the foundation for your personalized
                homeschool Blueprint. In the next version, you'll be able to
                review your profile, schedule your conversation, and continue
                from your parent dashboard.
              </p>
            </div>

            <Link
              href="/homeschool"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-[#30483b] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d]"
            >
              Back to Homeschool
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-5rem)] bg-[#f8f4ec]">
        <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
          <div className="mb-10 flex items-center justify-between">
            <Link
              href="/homeschool"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#59655e] transition-colors hover:text-[#24352d]"
            >
              <Home size={15} />
              Homeschool
            </Link>

            <span className="text-xs font-semibold text-[#8a6a45]">
              {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          <div className="mb-12">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                {question.category}
              </span>

              <span className="text-xs text-[#8a8c83]">
                {Math.round(progress)}%
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-[#ddd5c8]">
              <div
                className="h-full rounded-full bg-[#30483b] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-7 shadow-sm sm:p-10 md:p-12">
            <div className="max-w-3xl">
              <h1 className="font-display text-2xl leading-[1.5] tracking-[-0.045em] text-[#24352d] sm:text-3xl">
                {question.question}
              </h1>

              {question.description && (
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#59655e] sm:text-base">
                  {question.description}
                </p>
              )}

              {question.type === "text" ? (
                <textarea
                  value={answer[0] ?? ""}
                  onChange={(event) => updateText(event.target.value)}
                  placeholder={question.placeholder}
                  className="mt-8 min-h-44 w-full resize-y rounded-2xl border border-[#ddd5c8] bg-[#faf8f3] p-5 text-sm leading-7 text-[#24352d] outline-none transition focus:border-[#30483b] focus:ring-2 focus:ring-[#30483b]/10"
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
                            ? "border-[#30483b] bg-[#30483b] text-white shadow-sm"
                            : "border-[#ddd5c8] bg-[#faf8f3] text-[#59655e] hover:border-[#a9a89e] hover:bg-white"
                        }`}
                      >
                        <span>{option}</span>

                        <span
                          className={`ml-4 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-white bg-white text-[#30483b]"
                              : "border-[#c8c3b8]"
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
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#59655e] transition-colors hover:text-[#24352d] disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <button
                type="button"
                onClick={nextQuestion}
                disabled={!isAnswered()}
                className="group inline-flex items-center gap-2 rounded-full bg-[#30483b] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d] disabled:pointer-events-none disabled:opacity-40"
              >
                {currentQuestion === questions.length - 1
                  ? "Finish"
                  : "Continue"}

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

          <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs text-[#8a8c83]">
            <ChevronRight size={13} />
            Your answers are saved as you go
          </div>
        </div>
      </main>
    </>
  );
}
