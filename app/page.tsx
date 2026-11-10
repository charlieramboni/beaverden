
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Heart,
  Leaf,
  Sparkles,
  Sprout,
  Target,
  Users,
} from "lucide-react";
import Header from "@/components/site/Header";

const features = [
  {
    icon: Heart,
    number: "01",
    title: "Built around your child",
    description:
      "A learning plan shaped around your child's interests, strengths, personality, and individual pace.",
    color: "bg-[#f4e6df] text-[#A0522D]",
  },
  {
    icon: Compass,
    number: "02",
    title: "Designed for real life",
    description:
      "Flexible routines and practical plans that work with your family's schedule, budget, and priorities.",
    color: "bg-[#e3ebe3] text-[#30483b]",
  },
  {
    icon: BookOpen,
    number: "03",
    title: "Resources that make sense",
    description:
      "Thoughtful curriculum recommendations and useful resources without unnecessary overwhelm.",
    color: "bg-[#eee7da] text-[#8a6a45]",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us about your family",
    description:
      "Complete the family intake and share what makes your child unique.",
    icon: Users,
  },
  {
    number: "02",
    title: "We build your blueprint",
    description:
      "Bria reviews your information and develops a personalized homeschool plan.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Start learning your way",
    description:
      "Access your plan, organize your routine, and move forward with confidence.",
    icon: GraduationCap,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#FDF5E6] font-sans text-[#24352d] selection:bg-[#A0522D] selection:text-white">
      <Header />

      <main>
        {/* HERO */}
        <section className="relative isolate px-6 pb-24 pt-12 sm:pt-16 lg:pb-32 lg:pt-20">
          <div className="pointer-events-none absolute -right-32 top-0 -z-10 h-[420px] w-[420px] rounded-full bg-[#dfe9e2]/70 blur-3xl" />
          <div className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-[320px] w-[320px] rounded-full bg-[#e9d7c5]/60 blur-3xl" />

          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="relative z-10 text-center lg:text-left">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d9c7a9]/70 bg-white/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45] shadow-sm sm:text-xs">
                <Sparkles size={14} className="text-[#A0522D]" />
                A different kind of homeschool support
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.2] tracking-tight text-[#24352d] sm:text-5xl lg:text-6xl xl:text-7xl">
                HOMESCHOOL
                <br />
                <span className="text-[#A0522D]">YOUR WAY.</span>
              </h1>

              <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-[#59655e] sm:text-lg lg:mx-0">
                Your child isn't a template. Your homeschool shouldn't be one
                either. Build a learning experience around your child's
                personality, your family's schedule, and the life you actually
                live.
              </p>

              <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
                <Link
                  href="/homeschool/start-here"
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#A0522D] px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white shadow-lg shadow-[#A0522D]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#804020] hover:shadow-xl sm:w-auto"
                >
                  Start Your Journey
                  <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/pricing"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#30483b]/30 bg-white/50 px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#30483b] transition duration-300 hover:-translate-y-1 hover:border-[#30483b] hover:bg-[#30483b] hover:text-white sm:w-auto"
                >
                  View $100 / $300 Packages
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-semibold text-[#59655e] lg:justify-start">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#30483b]" />
                  Personalized planning
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#30483b]" />
                  Flexible routines
                </span>
              </div>
            </div>

            {/* MASCOT SHOWCASE */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-[#d9c7a9]/70 via-[#eee7da]/50 to-[#dfe9e2]/80 blur-xl" />

              <div className="relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-white/70 p-6 shadow-2xl shadow-[#30483b]/10 backdrop-blur-sm sm:p-10">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[24px] border-[#dfe9e2]/70" />
                <div className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-[#eee7da]/80" />

                <div className="relative flex flex-col items-center">
                  <div className="relative flex aspect-square w-full max-w-[290px] items-center justify-center">
                    <div className="absolute inset-3 rounded-full bg-[#f8f4ec] shadow-inner" />
                    <div className="absolute inset-0 rounded-full border border-[#d9c7a9]/70" />

                    <Image
                      src="/beaver_mascot_logo.png"
                      alt="The Beaver Den mascot"
                      width={320}
                      height={320}
                      priority
                      className="relative z-10 h-auto w-full object-contain drop-shadow-xl transition duration-500 hover:scale-105"
                    />
                  </div>

                  <div className="mt-5 text-center">
                    <p className="font-display text-lg font-bold text-[#30483b]">
                      Welcome to the Den
                    </p>
                    <p className="mt-2 text-sm text-[#59655e]">
                      A little more freedom. A lot more possibility.
                    </p>
                  </div>
                </div>

                <div className="absolute left-4 top-7 rounded-2xl border border-white bg-white/90 p-3 shadow-lg sm:-left-5">
                  <Sprout size={22} className="text-[#30483b]" />
                </div>

                <div className="absolute bottom-8 right-4 rounded-2xl border border-white bg-white/90 p-3 shadow-lg sm:-right-5">
                  <Heart size={21} className="text-[#A0522D]" />
                </div>
              </div>

              <div className="relative mt-5 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8a6a45]">
                <Leaf size={14} />
                Built around your family
                <Leaf size={14} />
              </div>
            </div>
          </div>
        </section>

        {/* INTRODUCTION STRIP */}
        <section className="relative border-y border-[#d9c7a9]/60 bg-white/65 px-6 py-9 backdrop-blur-sm">
          <div className="mx-auto grid max-w-5xl gap-6 text-center sm:grid-cols-3 sm:gap-10">
            <div>
              <p className="font-display text-xl font-bold text-[#A0522D]">Your Child</p>
              <p className="mt-1 text-xs text-[#59655e]">Their interests. Their pace.</p>
            </div>

            <div className="border-y border-[#d9c7a9]/60 py-5 sm:border-x sm:border-y-0 sm:py-0">
              <p className="font-display text-xl font-bold text-[#30483b]">Your Family</p>
              <p className="mt-1 text-xs text-[#59655e]">Your schedule. Your priorities.</p>
            </div>

            <div>
              <p className="font-display text-xl font-bold text-[#8a6a45]">Your Homeschool</p>
              <p className="mt-1 text-xs text-[#59655e]">A plan that fits real life.</p>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A0522D]">
                A better way to begin
              </span>

              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-[#24352d] sm:text-4xl">
                Less overwhelm.
                <br />
                <span className="text-[#A0522D]">More room to grow.</span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-[#59655e] sm:text-base">
                Homeschooling should feel like an opportunity, not another
                impossible list of things to get right.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.number}
                    className="group relative overflow-hidden rounded-[2rem] border border-[#d9c7a9]/60 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-[#A0522D]/30 hover:shadow-xl hover:shadow-[#30483b]/10"
                  >
                    <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#f8f4ec] transition duration-500 group-hover:scale-150" />

                    <div className="relative">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color} transition duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                        <Icon size={25} />
                      </div>

                      <span className="absolute right-0 top-3 font-display text-sm font-bold text-[#d9c7a9]">
                        {feature.number}
                      </span>

                      <h3 className="mt-8 font-display text-lg font-bold text-[#30483b]">
                        {feature.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-[#59655e]">
                        {feature.description}
                      </p>

                      <div className="mt-7 h-1 w-12 rounded-full bg-[#A0522D]/40 transition-all duration-300 group-hover:w-20 group-hover:bg-[#A0522D]" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="relative overflow-hidden bg-[#30483b] px-6 py-24 text-white sm:py-28">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#8a6a45]/20 blur-3xl" />

          <div className="relative mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#d9c7a9]">
                Simple by design
              </span>

              <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
                From overwhelmed
                <br />
                to <span className="text-[#d9c7a9]">organized.</span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-white/70">
                We make the planning process easier by breaking it into
                manageable steps. You bring the knowledge of your child.
                We help turn it into a plan.
              </p>
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div key={step.number} className="relative">
                    {index !== 2 && (
                      <div className="absolute left-14 top-7 hidden h-px w-[calc(100%-2rem)] bg-white/20 md:block" />
                    )}

                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#e9d7c5]">
                      <Icon size={24} />
                    </div>

                    <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#d9c7a9]">
                      Step {step.number}
                    </p>

                    <h3 className="mt-3 font-display text-lg font-bold">
                      {step.title}
                    </h3>

                    <p className="mt-3 max-w-sm text-sm leading-7 text-white/65">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-14">
              <Link
                href="/homeschool/start-here"
                className="group inline-flex items-center gap-3 rounded-full bg-[#FDF5E6] px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#30483b] transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                Get Started
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* BLUEPRINT CALL TO ACTION */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-[#d9c7a9]/70 bg-[#eee7da] px-7 py-12 sm:px-12 sm:py-16 lg:px-16">
              <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[35px] border-white/30" />
              <div className="pointer-events-none absolute -bottom-24 -right-8 h-64 w-64 rounded-full bg-[#dfe9e2]/80 blur-2xl" />

              <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a6a45]">
                    <Target size={14} />
                    A plan with purpose
                  </div>

                  <h2 className="mt-6 font-display text-3xl font-bold leading-tight text-[#24352d] sm:text-4xl">
                    Your family is unique.
                    <br />
                    <span className="text-[#A0522D]">Your plan should be too.</span>
                  </h2>

                  <p className="mt-5 max-w-xl text-sm leading-7 text-[#59655e]">
                    Start with your family's real needs, explore your options,
                    and build a homeschool experience that feels right for you.
                  </p>

                  <Link
                    href="/pricing"
                    className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#30483b] px-7 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:-translate-y-1 hover:bg-[#24352d]"
                  >
                    Compare $100 / $300 Packages
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="relative flex justify-center lg:pr-5">
                  <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white bg-white/70 shadow-xl shadow-[#30483b]/10 sm:h-40 sm:w-40">
                    <Sprout size={66} strokeWidth={1.2} className="text-[#30483b]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#24352d] px-6 pb-8 pt-16 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-[1.3fr_0.7fr_0.7fr]">
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white p-1">
                  <Image
                    src="/beaver_mascot_logo.png"
                    alt="Beaver Den"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>

                <span className="font-display text-lg font-bold tracking-wide">
                  THE BEAVER DEN
                </span>
              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
                Helping families build a homeschool that fits their child,
                their schedule, their budget, and their real life.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9c7a9]">
                Explore
              </h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-white/70">
                <Link href="/homeschool" className="transition hover:text-white">Homeschool</Link>
                <Link href="/resources" className="transition hover:text-white">Printables</Link>
                <Link href="/pricing" className="transition hover:text-white">Pricing</Link>
                <Link href="/journal" className="transition hover:text-white">Journal</Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9c7a9]">
                Get started
              </h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-white/70">
                <Link href="/homeschool/start-here" className="transition hover:text-white">Start Here</Link>
                <Link href="/signup" className="transition hover:text-white">Create Account</Link>
                <Link href="/login" className="transition hover:text-white">Log In</Link>
                <Link href="/community" className="transition hover:text-white">Community</Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-white/45">
              © {new Date().getFullYear()} The Beaver Den. All rights reserved.
            </p>

            <p className="inline-flex items-center gap-2 text-xs text-white/55">
              Made with <Heart size={13} className="fill-[#A0522D] text-[#A0522D]" /> for families who learn differently.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
