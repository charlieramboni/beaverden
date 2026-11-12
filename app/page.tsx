import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import Header from "@/components/site/Header";

type Tone = "basket" | "math" | "lang" | "science" | "history" | "art";

const TONES: Record<Tone, string> = {
  basket: "border border-den-border bg-white text-den-dark",
  math: "bg-[#dfe9e2] text-[#24352d]",
  lang: "bg-[#f3e6c4] text-[#4a3a1c]",
  science: "bg-[#d3e5e1] text-[#1f3d38]",
  history: "bg-[#f0d6c4] text-[#5a2f18]",
  art: "bg-[#e6dccb] text-[#463a2b]",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

// One column per day, three blocks each.
const WEEK: { label: string; tone: Tone }[][] = [
  [
    { label: "Morning basket", tone: "basket" },
    { label: "Math", tone: "math" },
    { label: "Nature walk", tone: "science" },
  ],
  [
    { label: "Language arts", tone: "lang" },
    { label: "History aloud", tone: "history" },
    { label: "Art project", tone: "art" },
  ],
  [
    { label: "Math", tone: "math" },
    { label: "Science lab", tone: "science" },
    { label: "Library visit", tone: "lang" },
  ],
  [
    { label: "Language arts", tone: "lang" },
    { label: "History", tone: "history" },
    { label: "Music", tone: "art" },
  ],
  [
    { label: "Weekly review", tone: "basket" },
    { label: "Free project", tone: "art" },
    { label: "Family outing", tone: "basket" },
  ],
];

// Read the week row by row so the grid lines up under the day headings.
const CELLS = [0, 1, 2].flatMap((row) => WEEK.map((day) => day[row]));

const LEGEND: [string, Tone][] = [
  ["Math", "math"],
  ["Language", "lang"],
  ["Science", "science"],
  ["History", "history"],
  ["Arts", "art"],
  ["Family", "basket"],
];

const RECS: { subject: string; style: string; tone: Tone; why: string }[] = [
  {
    subject: "Math",
    style: "Hands-on and visual",
    tone: "math",
    why: "Matches a child who learns by building, sorting, and seeing the problem.",
  },
  {
    subject: "Language arts",
    style: "Literature and oral narration",
    tone: "lang",
    why: "Builds confident expression without worksheet burnout.",
  },
  {
    subject: "Science",
    style: "Field-based exploration",
    tone: "science",
    why: "Turns natural curiosity into regular time outdoors.",
  },
  {
    subject: "History",
    style: "Story-driven read-alouds",
    tone: "history",
    why: "Keeps the imagination engaged through narrative.",
  },
];

const STEPS = [
  {
    title: "Answer the family intake",
    text: "Twenty questions about your child, your schedule, and what you want homeschooling to feel like. It is free, and you can pause and pick it back up.",
  },
  {
    title: "Choose a package",
    text: "Pick the semester or the annual build. Checkout is handled securely by Stripe.",
  },
  {
    title: "Complete each child's assessment",
    text: "A short form on learning style, current levels, and challenges, one for each of your children.",
  },
  {
    title: "Receive your blueprint",
    text: "Bria reviews everything, builds your plan, and publishes it to your dashboard with a weekly rhythm you can follow.",
  },
];

const INSIDE = [
  {
    href: "/resources",
    title: "Printable library",
    text: "More than 130 worksheets, trackers, and planners for every grade from kindergarten through twelfth. Free with an account.",
  },
  {
    href: "/journal",
    title: "Bria's journal",
    text: "Weekly notes on what worked, what got skipped, and what she is changing next, written from a real homeschool.",
  },
  {
    href: "/finds",
    title: "Den finds",
    text: "Products her family actually uses, from school organization to kid favorites.",
  },
  {
    href: "/community",
    title: "Community",
    text: "A place for homeschool parents to swap curriculum questions and encouragement.",
  },
];

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-den-forest px-7 py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark";
const secondaryBtn =
  "inline-flex items-center justify-center rounded-full border border-den-forest/30 px-7 py-4 text-sm font-semibold text-den-forest transition hover:border-den-forest hover:bg-white";

export default function HomePage() {
  return (
    <div className="bg-den-paper text-den-dark">
      <Header />

      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(48,72,59,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(48,72,59,0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]"
          />

          <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 pb-24 pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-32 lg:pt-20">
            <div>
              <h1 className="font-display text-[1.9rem] leading-[1.2] tracking-[-0.03em] text-den-forest sm:text-5xl lg:text-[3.1rem]">
                Homeschool, designed around your child.
              </h1>

              <p className="mt-7 max-w-[52ch] text-lg leading-8 text-den-muted">
                Your child isn&apos;t a template. Your homeschool shouldn&apos;t be one either. Bria
                reviews your family, then builds a custom 6-month or annual blueprint around your
                child&apos;s personality, your schedule, and the life you actually live.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/homeschool/start-here" className={primaryBtn}>
                  Start the family intake
                </Link>
                <Link href="/pricing" className={secondaryBtn}>
                  See the packages
                </Link>
              </div>

              <ul className="mt-10 space-y-3 text-sm text-den-dark">
                {[
                  "The 20-question intake is free to complete",
                  "Every blueprint is reviewed and built by Bria",
                  "130+ K-12 printables with your account",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-den-forest text-white">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* The product: a sample weekly rhythm */}
            <div className="relative mx-auto w-full max-w-xl pb-8 lg:max-w-none">
              <div
                aria-hidden
                className="absolute inset-0 bottom-8 translate-x-3 translate-y-3 rounded-2xl border border-den-border bg-den-sand"
              />

              <div className="relative rounded-2xl border border-den-border bg-white p-5 shadow-lift sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-den-gold">Sample blueprint</p>
                    <h2 className="mt-1 font-display text-sm leading-snug text-den-forest sm:text-base">
                      Maya&apos;s weekly rhythm
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-full bg-den-sand px-3 py-1 text-xs font-semibold text-den-gold">
                    Age 8, hands-on learner
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2">
                  {DAYS.map((day) => (
                    <p key={day} className="pb-1 text-center text-[11px] font-bold text-den-muted">
                      {day}
                    </p>
                  ))}

                  {CELLS.map((cell, i) => (
                    <div
                      key={i}
                      style={{ animationDelay: `${350 + i * 70}ms` }}
                      className={`slot-in flex min-h-[3.75rem] items-center rounded-lg px-2 py-2 text-[10px] font-semibold leading-tight sm:min-h-[4.25rem] sm:px-3 sm:text-xs ${TONES[cell.tone]}`}
                    >
                      {cell.label}
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-l-2 border-den-gold pl-4">
                  <p className="text-sm leading-6 text-den-muted">
                    <span className="font-semibold text-den-forest">Bria&apos;s note: </span>
                    Short reading blocks, hands-on math, and outdoor study to close out the week.
                  </p>
                </div>

                <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-den-border pt-5 text-xs text-den-muted">
                  {LEGEND.map(([name, tone]) => (
                    <li key={name} className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${TONES[tone]}`} />
                      {name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="absolute bottom-1 left-6 flex items-center gap-2 rounded-full bg-den-forest px-4 py-2 text-xs font-semibold text-white shadow-lift">
                <Check size={13} strokeWidth={3} className="text-[#d9c7a9]" />
                Reviewed and published by Bria
              </div>

              <div className="absolute -bottom-1 -right-2 h-24 w-24 rotate-[-6deg] overflow-hidden rounded-full border-4 border-white bg-den-cream shadow-lift sm:-right-5">
                <Image
                  src="/beaver_mascot_logo.png"
                  alt="The Beaver Den mascot"
                  fill
                  sizes="96px"
                  className="object-contain p-2"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* THREE PROMISES */}
        <section className="border-y border-den-border bg-white/70">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-3 sm:gap-0">
            {[
              ["Your child", "Their interests, their personality, their pace."],
              ["Your family", "Your schedule, your budget, your priorities."],
              ["Your homeschool", "A plan that fits the life you actually live."],
            ].map(([title, text], i) => (
              <div
                key={title}
                className={`sm:px-10 ${i > 0 ? "sm:border-l sm:border-den-border" : "sm:pl-0"}`}
              >
                <p className="font-display text-sm text-den-forest">{title}</p>
                <p className="mt-2 text-sm leading-6 text-den-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* STATEMENT */}
        <section className="bg-den-forest text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-24 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-20">
            <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] sm:text-4xl">
              The right way to homeschool doesn&apos;t exist.
            </h2>
            <p className="max-w-[46ch] text-lg leading-8 text-white/75">
              You don&apos;t need to copy someone else&apos;s homeschool. You need to figure out
              what works for your child, your family, and your life. Parents know their kids best.
              Our job is to help turn that knowledge into a plan.
            </p>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                From first questions to a plan you can follow.
              </h2>
              <p className="mt-6 max-w-[44ch] text-base leading-8 text-den-muted">
                You only pay after you have answered the intake, so you know what Bria is working
                from before you commit.
              </p>
            </div>

            <ol className="relative space-y-12 border-l border-den-border pl-9">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                  <span className="absolute -left-[3.375rem] top-0 flex h-9 w-9 items-center justify-center rounded-full bg-den-forest font-display text-[11px] text-white ring-4 ring-den-paper">
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-bold leading-snug text-den-dark">{step.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-base leading-7 text-den-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* INSIDE A BLUEPRINT */}
        <section className="border-t border-den-border bg-den-cream">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 sm:py-32 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div>
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                A plan you can read in five minutes.
              </h2>
              <p className="mt-6 max-w-[46ch] text-base leading-8 text-den-muted">
                No binders of advice. Your blueprint tells you what to use, why it fits your child,
                and how the week fits together.
              </p>

              <ul className="mt-8 space-y-4 text-base text-den-dark">
                {[
                  "Curriculum recommendations, with the reasoning behind each one",
                  "A weekly rhythm for every school day",
                  "Pro-tips for the moments that usually go sideways",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-den-gold" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-den-border bg-white shadow-lift">
              <div className="flex items-center justify-between border-b border-den-border bg-den-paper px-6 py-4">
                <h3 className="font-display text-sm text-den-forest">Curriculum recommendations</h3>
                <span className="rounded-full bg-den-sand px-3 py-1 text-xs font-semibold text-den-gold">
                  Sample
                </span>
              </div>

              <ul>
                {RECS.map((rec, i) => (
                  <li
                    key={rec.subject}
                    className={`grid gap-3 px-6 py-6 sm:grid-cols-[0.8fr_1.2fr] sm:gap-8 ${
                      i > 0 ? "border-t border-den-border" : ""
                    }`}
                  >
                    <div>
                      <p className="font-bold text-den-dark">{rec.subject}</p>
                      <span
                        className={`mt-2 inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${TONES[rec.tone]}`}
                      >
                        {rec.style}
                      </span>
                    </div>
                    <p className="text-sm leading-6 text-den-muted">{rec.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* WHAT'S INSIDE */}
        <section className="border-t border-den-border">
          <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
            <h2 className="max-w-2xl font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
              Everything around the plan.
            </h2>

            <ul className="mt-14 border-b border-den-border">
              {INSIDE.map((item) => (
                <li key={item.href} className="border-t border-den-border">
                  <Link
                    href={item.href}
                    className="group grid gap-3 py-8 transition hover:bg-white/60 sm:grid-cols-[0.8fr_1.4fr_auto] sm:items-baseline sm:gap-10 sm:px-4"
                  >
                    <h3 className="font-display text-base text-den-forest">{item.title}</h3>
                    <p className="max-w-[58ch] text-base leading-7 text-den-muted">{item.text}</p>
                    <span className="text-sm font-semibold text-den-terracotta underline-offset-4 group-hover:underline">
                      Open
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PACKAGES */}
        <section className="mx-auto max-w-7xl px-6 pb-24 sm:pb-32">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
              Two ways to work with Bria.
            </h2>
            <p className="mt-6 text-base leading-8 text-den-muted">
              Both include Bria&apos;s review of your intake and a blueprint built for your family.
              The annual build keeps it growing with your children.
            </p>
          </div>

          <div className="mt-14 grid overflow-hidden rounded-3xl border border-den-border shadow-soft lg:grid-cols-2">
            <div className="bg-white p-8 sm:p-12">
              <p className="text-sm font-semibold text-den-gold">Semester</p>
              <p className="mt-5 font-display text-4xl text-den-forest">$100</p>
              <p className="mt-2 text-sm text-den-muted">For a 6-month blueprint</p>

              <ul className="mt-9 space-y-4 text-base text-den-dark">
                {[
                  "Custom 6-month blueprint and subject pacing",
                  "Bria's review of your 20-question intake",
                  "A mid-semester check-in to adjust your rhythm",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-den-gold" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-den-forest p-8 text-white sm:p-12">
              <p className="text-sm font-semibold text-[#d9c7a9]">Annual</p>
              <p className="mt-5 font-display text-4xl">$300</p>
              <p className="mt-2 text-sm text-white/70">For a full year, your whole family</p>

              <ul className="mt-9 space-y-4 text-base text-white/90">
                {[
                  "A 12-month build for every child in your family",
                  "Quarterly blueprint updates as your children grow",
                  "Priority messaging and guidance from Bria",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-[#d9c7a9]" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/pricing"
              className="text-sm font-semibold text-den-forest underline underline-offset-4 hover:text-den-terracotta"
            >
              Compare the packages in detail
            </Link>
          </div>
        </section>

        {/* CLOSING */}
        <section className="border-t border-den-border bg-den-sand">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-10 px-6 py-20 sm:py-24 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-6">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-white bg-den-cream shadow-soft">
                <Image
                  src="/beaver_mascot_logo.png"
                  alt="The Beaver Den mascot"
                  fill
                  sizes="80px"
                  className="object-contain p-2"
                />
              </div>
              <div>
                <h2 className="font-display text-xl leading-snug text-den-forest sm:text-2xl">
                  Start with twenty questions about your child.
                </h2>
                <p className="mt-3 max-w-[52ch] text-base leading-7 text-den-muted">
                  The intake is free. You choose a package afterward, once you have seen what Bria
                  needs to know.
                </p>
              </div>
            </div>

            <Link href="/homeschool/start-here" className={`${primaryBtn} shrink-0`}>
              Start the family intake
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}