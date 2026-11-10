import Link from "next/link";
import { ArrowRight, BookOpen, Heart, Lightbulb, MessageCircle, Sparkles } from "lucide-react";
import Header from "@/components/site/Header";

const questions = [
  {
    number: "01",
    title: "What does your child enjoy?",
    text: "The things that naturally grab their attention can become some of the best starting points for learning.",
    icon: Heart,
  },
  {
    number: "02",
    title: "What do they hate?",
    text: "Knowing what doesn't work is just as valuable. We don't believe every child needs to learn the same way.",
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "How do they learn best?",
    text: "Hands-on? Visual? Reading? Building? Exploring? Talking it out? The way a child learns matters.",
    icon: BookOpen,
  },
];

const process = [
  {
    number: "01",
    title: "Tell us about your family",
    text: "Complete our assessment and give us a picture of your child, your goals, your schedule, and your real-life constraints.",
  },
  {
    number: "02",
    title: "Talk it through",
    text: "Bria sits down with you for a personal conversation so we can understand the things a questionnaire can't fully capture.",
  },
  {
    number: "03",
    title: "Build your Blueprint",
    text: "We turn everything you've shared into a practical homeschool plan built specifically around your family.",
  },
  {
    number: "04",
    title: "Adjust as you go",
    text: "Your first plan isn't the finish line. Your follow-up gives you a chance to talk about what's working and what needs to change.",
  },
];

export default function HomeschoolPage() {
  return (
    <>
      <Header />
      <main className="bg-[#f8f4ec] text-[#24352d]">
        {/* Hero */}
        <section className="relative overflow-hidden px-6 pb-24 pt-20 sm:pb-28 sm:pt-28">
          <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#d9c7a9]/30 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-32 h-96 w-96 rounded-full bg-[#b8c9bd]/30 blur-3xl" />

          <div className="relative mx-auto max-w-5xl text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
              The Beaver Den Approach
            </p>

            <h1 className="mx-auto mt-7 font-display tracking-[-0.055em]">
              <span className="block text-2xl leading-tight sm:text-3xl">
                THE
              </span>

              <span className="mt-3 block text-3xl leading-[1.35] sm:text-4xl lg:text-5xl">
                &quot;RIGHT WAY TO HOMESCHOOL&quot;
              </span>

              <span className="mt-3 block text-4xl font-black leading-[1.2] sm:text-5xl lg:text-6xl">
                DOESN&apos;T EXIST.
              </span>
            </h1>

            <p className="mx-auto mt-9 max-w-2xl text-base leading-8 text-[#59655e] sm:text-lg">
              You don&apos;t need to copy someone else&apos;s homeschool. You need to
              figure out what works for your child, your family, and your life.
            </p>
          </div>
        </section>

        {/* Philosophy */}
        <section className="bg-white px-6 py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-24">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
                Start here
              </p>

              <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl">
                START WITH THE CHILD.
              </h2>
            </div>

            <div className="space-y-6 text-base leading-8 text-[#59655e] sm:text-lg">
              <p>
                One of the biggest mistakes we can make when we start
                homeschooling is thinking we have to recreate school at home.
              </p>

              <p>
                Your child isn&apos;t a classroom full of students. They&apos;re an
                individual person with their own interests, personality,
                strengths, frustrations, and ways of understanding the world.
              </p>

              <p>
                So before we start talking about curriculum, schedules, or
                supplies, we start with{" "}
                <strong className="font-semibold text-[#30483b]">
                  who your child actually is.
                </strong>
              </p>
            </div>
          </div>
        </section>

        {/* Three questions */}
        <section className="bg-[#eee7da] px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
                The questions that matter
              </p>

              <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                BEFORE THE CURRICULUM,
                <br />
                WE LOOK AT THE CHILD.
              </h2>

              <p className="mt-6 text-base leading-7 text-[#59655e] sm:text-lg sm:leading-8">
                These three questions can tell us more about how a child
                should learn than a generic grade-level checklist ever could.
              </p>
            </div>

            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {questions.map((question) => {
                const Icon = question.icon;

                return (
                  <div
                    key={question.number}
                    className="rounded-[1.75rem] bg-white p-7 shadow-sm sm:p-9"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#30483b] text-white">
                        <Icon size={20} strokeWidth={1.8} />
                      </div>

                      <span className="font-display text-xs text-[#b4a895]">
                        {question.number}
                      </span>
                    </div>

                    <h3 className="mt-8 font-display text-sm leading-[1.7] tracking-[-0.03em] text-[#24352d] sm:text-base">
                      {question.title.toUpperCase()}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#59655e]">
                      {question.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Parent matters */}
        <section className="bg-[#30483b] px-6 py-24 text-white sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-24">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9] sm:text-xs">
                The other half of the equation
              </p>

              <h2 className="mt-5 max-w-2xl font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                THE PARENT MATTERS TOO.
              </h2>

              <div className="mt-7 max-w-2xl space-y-5 text-base leading-8 text-white/70 sm:text-lg">
                <p>
                  A homeschool plan can look amazing on paper and still be
                  completely wrong for the family trying to follow it.
                </p>

                <p>
                  Your available time matters. Your work matters. Your budget
                  matters. Your energy matters. Your other children matter.
                </p>

                <p className="text-white/90">
                  <strong className="font-semibold text-[#d9c7a9]">
                    The best plan isn&apos;t the one that looks the most impressive.
                    It&apos;s the one your family can actually live with.
                  </strong>
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-7 sm:p-9">
              <MessageCircle
                size={26}
                className="text-[#d9c7a9]"
                strokeWidth={1.7}
              />

              <p className="mt-7 font-display text-base leading-[1.8] tracking-[-0.03em] text-white sm:text-lg">
                &quot;Parents know their kids best. Our job isn&apos;t to replace that
                knowledge. It&apos;s to help turn it into a plan.&quot;
              </p>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="bg-[#f8f4ec] px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
                From idea to plan
              </p>

              <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                HOW WE BUILD YOUR HOMESCHOOL.
              </h2>
            </div>

            <div className="mx-auto mt-16 max-w-4xl">
              <div className="space-y-0">
                {process.map((step, index) => (
                  <div
                    key={step.number}
                    className="relative flex gap-6 pb-12 last:pb-0 sm:gap-8"
                  >
                    {index !== process.length - 1 && (
                      <div className="absolute left-[22px] top-12 h-[calc(100%-12px)] w-px bg-[#30483b]/15" />
                    )}

                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#30483b] font-display text-[10px] text-white shadow-sm">
                      {step.number}
                    </div>

                    <div className="pt-1">
                      <h3 className="font-display text-sm tracking-[-0.03em] text-[#24352d] sm:text-base">
                        {step.title.toUpperCase()}
                      </h3>

                      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#59655e] sm:text-base sm:leading-8">
                        {step.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[#eee7da] px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Sparkles
              size={25}
              className="mx-auto text-[#8a6a45]"
              strokeWidth={1.7}
            />

            <h2 className="mt-6 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
              LET&apos;S FIGURE OUT WHAT WORKS
              <br />
              FOR YOUR FAMILY.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-[#59655e] sm:text-lg sm:leading-8">
              Start with a few questions about your child and your family.
              From there, we&apos;ll help you decide whether a personalized
              Blueprint is the right next step.
            </p>

            <div className="mt-9">
              <Link
                href="/homeschool/start-here"
                className="group inline-flex items-center gap-2 rounded-full bg-[#30483b] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d] hover:shadow-xl"
              >
                Start Here
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}