import Link from "next/link";
import Header from "@/components/site/Header";

const QUESTIONS = [
  {
    title: "What does your child enjoy?",
    text: "The things that naturally grab their attention can become some of the best starting points for learning.",
  },
  {
    title: "What do they hate?",
    text: "Knowing what doesn't work is just as valuable. We don't believe every child needs to learn the same way.",
  },
  {
    title: "How do they learn best?",
    text: "Hands-on? Visual? Reading? Building? Exploring? Talking it out? The way a child learns matters.",
  },
];

const PROCESS = [
  {
    title: "Tell us about your family",
    text: "Complete our assessment and give us a picture of your child, your goals, your schedule, and your real-life constraints.",
  },
  {
    title: "Talk it through",
    text: "Bria sits down with you for a personal conversation so we can understand the things a questionnaire can't fully capture.",
  },
  {
    title: "Build your blueprint",
    text: "We turn everything you've shared into a practical homeschool plan built specifically around your family.",
  },
  {
    title: "Adjust as you go",
    text: "Your first plan isn't the finish line. Your follow-up gives you a chance to talk about what's working and what needs to change.",
  },
];

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-den-forest px-7 py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark";
const secondaryBtn =
  "inline-flex items-center justify-center rounded-full border border-den-forest/30 px-7 py-4 text-sm font-semibold text-den-forest transition hover:border-den-forest hover:bg-white";

export default function HomeschoolPage() {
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

          <div className="mx-auto max-w-7xl px-6 pb-24 pt-16 sm:pb-32 sm:pt-24">
            <h1 className="max-w-5xl font-display text-[1.9rem] leading-[1.3] tracking-[-0.03em] text-den-forest sm:text-5xl lg:text-6xl lg:leading-[1.25]">
              There is no{" "}
              <span className="relative inline-block whitespace-nowrap">
                &ldquo;right way&rdquo;
                <span
                  aria-hidden
                  className="absolute left-[-2%] top-[56%] h-[0.12em] w-[104%] -rotate-1 rounded-full bg-den-terracotta"
                />
              </span>{" "}
              to homeschool.
            </h1>

            <p className="mt-9 max-w-[54ch] text-lg leading-8 text-den-muted sm:text-xl sm:leading-9">
              You don&apos;t need to copy someone else&apos;s homeschool. You need to figure out
              what works for your child, your family, and your life.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/homeschool/start-here" className={primaryBtn}>
                Start the family intake
              </Link>
              <Link href="/pricing" className={secondaryBtn}>
                See the packages
              </Link>
            </div>
          </div>
        </section>

        {/* PHILOSOPHY */}
        <section className="border-y border-den-border bg-white">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
              Start with the child.
            </h2>

            <div className="space-y-6 text-lg leading-8 text-den-muted">
              <p>
                One of the biggest mistakes we can make when we start homeschooling is thinking we
                have to recreate school at home.
              </p>
              <p>
                Your child isn&apos;t a classroom full of students. They&apos;re an individual
                person with their own interests, personality, strengths, frustrations, and ways of
                understanding the world.
              </p>
              <p>
                So before we start talking about curriculum, schedules, or supplies, we start with{" "}
                <strong className="font-semibold text-den-forest">who your child actually is.</strong>
              </p>
            </div>
          </div>
        </section>

        {/* THREE QUESTIONS */}
        <section className="bg-den-sand">
          <div className="mx-auto max-w-7xl px-6 py-24 sm:py-28">
            <div className="max-w-3xl">
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                Before the curriculum, we look at the child.
              </h2>
              <p className="mt-6 max-w-[56ch] text-lg leading-8 text-den-muted">
                These three questions can tell us more about how a child should learn than a generic
                grade-level checklist ever could.
              </p>
            </div>

            <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
              {QUESTIONS.map((q) => (
                <div key={q.title} className="border-t-2 border-den-forest pt-6">
                  <h3 className="font-display text-base leading-[1.6] text-den-forest">{q.title}</h3>
                  <p className="mt-4 max-w-[40ch] text-base leading-7 text-den-muted">{q.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PARENT MATTERS */}
        <section className="bg-den-forest text-white">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 sm:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-24">
            <div>
              <h2 className="max-w-2xl font-display text-2xl leading-[1.35] tracking-[-0.02em] sm:text-4xl">
                The parent matters too.
              </h2>

              <div className="mt-8 max-w-[56ch] space-y-5 text-lg leading-8 text-white/75">
                <p>
                  A homeschool plan can look amazing on paper and still be completely wrong for the
                  family trying to follow it.
                </p>
                <p>
                  Your available time matters. Your work matters. Your budget matters. Your energy
                  matters. Your other children matter.
                </p>
                <p className="font-semibold text-[#d9c7a9]">
                  The best plan isn&apos;t the one that looks the most impressive. It&apos;s the one
                  your family can actually live with.
                </p>
              </div>
            </div>

            <blockquote className="border-l-2 border-[#d9c7a9] pl-7">
              <p className="font-display text-lg leading-[1.8] sm:text-xl">
                &ldquo;Parents know their kids best. Our job isn&apos;t to replace that knowledge.
                It&apos;s to help turn it into a plan.&rdquo;
              </p>
            </blockquote>
          </div>
        </section>

        {/* PROCESS */}
        <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                How we build your homeschool.
              </h2>
            </div>

            <ol className="relative space-y-12 border-l border-den-border pl-9">
              {PROCESS.map((step, i) => (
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

        {/* CLOSING */}
        <section className="border-t border-den-border bg-den-sand">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 py-20 sm:py-24 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="max-w-2xl font-display text-xl leading-snug text-den-forest sm:text-2xl">
                Let&apos;s figure out what works for your family.
              </h2>
              <p className="mt-4 max-w-[56ch] text-base leading-7 text-den-muted">
                Start with a few questions about your child and your family. From there, we&apos;ll
                help you decide whether a personalized blueprint is the right next step.
              </p>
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