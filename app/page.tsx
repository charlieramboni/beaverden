"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Star,
  Users,
} from "lucide-react";
import Header from "@/components/site/Header";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-6 sm:pb-20 sm:pt-8 text-center">
          <div className="pointer-events-none absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-[#A7C7E7]/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-20 h-[30rem] w-[30rem] rounded-full bg-[#77DD77]/20 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="text-center">
              {/* Beaver Mascot Logo Container */}
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#A0522D]/30 bg-white shadow-md overflow-hidden">
                <img
                  src="/beaver-logo.png"
                  alt="The Beaver Den Logo"
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#A0522D] sm:text-xs">
                Welcome to The Beaver Den
              </p>

              <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl leading-[1.35] tracking-tight text-[#A0522D] sm:text-5xl lg:text-6xl">
                BUILD YOUR HOMESCHOOL <br />
                <span className="text-[#A0522D]/80">AROUND YOUR ACTUAL FAMILY.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#A0522D]/80 sm:text-lg">
                Personalized homeschool planning, real-life family journal recaps, recommended finds, and a supportive community built to help your home thrive.
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/homeschool/start-here"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#A0522D] px-8 py-4 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#844223]"
                >
                  Start Your Assessment
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/journal"
                  className="inline-flex items-center gap-2 rounded-full border border-[#A0522D] bg-white px-8 py-4 text-sm font-bold text-[#A0522D] transition-all hover:bg-[#A0522D] hover:text-white"
                >
                  Read Bria's Journal
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars Grid */}
        <section className="border-t border-[#E8DCC4] bg-white px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A0522D] sm:text-xs">
                What We Build Together
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.35] tracking-tight text-[#A0522D] sm:text-4xl">
                EVERYTHING YOUR DEN NEEDS.
              </h2>
              <p className="mt-4 text-base leading-8 text-[#A0522D]/80">
                From tailored educational blueprints to everyday home organization and community support.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {/* Feature 1 */}
              <div className="rounded-[2rem] border border-[#E8DCC4] bg-[#FDF5E6] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A0522D] text-[#FFD700]">
                  <Compass size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-[#A0522D]">
                  Homeschool Blueprints
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#A0522D]/80">
                  Custom educational plans built specifically around your child's unique strengths, learning preferences, and family rhythm.
                </p>
                <Link
                  href="/homeschool"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#A0522D] hover:underline"
                >
                  Explore Homeschool →
                </Link>
              </div>

              {/* Feature 2 */}
              <div className="rounded-[2rem] border border-[#E8DCC4] bg-[#FDF5E6] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A0522D] text-[#FFD700]">
                  <BookOpen size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-[#A0522D]">
                  Bria's Journal
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#A0522D]/80">
                  Weekly recaps, honest reflections, homeschool tips, self-care routines, and real stories from inside the Den.
                </p>
                <Link
                  href="/journal"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#A0522D] hover:underline"
                >
                  Read Journal →
                </Link>
              </div>

              {/* Feature 3 */}
              <div className="rounded-[2rem] border border-[#E8DCC4] bg-[#FDF5E6] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A0522D] text-[#FFD700]">
                  <Star size={22} fill="currentColor" />
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-[#A0522D]">
                  The Beaver Den Finds
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#A0522D]/80">
                  Honest recommendations for homeschool supplies, games, kitchen helpers, and everyday products we actually use.
                </p>
                <Link
                  href="/finds"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#A0522D] hover:underline"
                >
                  View Finds →
                </Link>
              </div>

              {/* Feature 4 */}
              <div className="rounded-[2rem] border border-[#E8DCC4] bg-[#FDF5E6] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A0522D] text-[#FFD700]">
                  <Users size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-[#A0522D]">
                  Live Community
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#A0522D]/80">
                  Connect with fellow homeschool parents, ask questions, share recommendations, and build on shared ideas.
                </p>
                <Link
                  href="/community"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#A0522D] hover:underline"
                >
                  Join Community →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Banner */}
        <section className="border-t border-[#E8DCC4] bg-[#A0522D] px-6 py-20 text-white sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FFD700]">
                  Our Approach
                </p>
                <h2 className="mt-4 font-display text-3xl leading-[1.35] tracking-tight sm:text-4xl">
                  DESIGNED FOR REAL HOMESCHOOL LIFE.
                </h2>
                <p className="mt-6 text-base leading-8 text-white/85">
                  We don't believe in one-size-fits-all curriculum or rigid schedules that cause burnout. Our process starts by understanding your child first, then crafting a flexible plan that adapts to your family's natural rhythm.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#77DD77] text-[#A0522D]">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Child-Centered Assessment</h4>
                      <p className="mt-1 text-sm text-white/80">We map out learning preferences, interests, and academic goals.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#77DD77] text-[#A0522D]">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Tailored Educational Blueprint</h4>
                      <p className="mt-1 text-sm text-white/80">Bria prepares custom recommendations and core focus strategies.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[2.5rem] border border-[#E8DCC4] bg-[#FDF5E6] p-8 text-[#24352d] shadow-2xl sm:p-12">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#A0522D]/30 bg-white p-2 shadow-md overflow-hidden">
                  <img
                    src="/beaver-logo.png"
                    alt="Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="text-center font-display text-xl font-bold text-[#A0522D]">
                  READY TO START YOUR FAMILY'S BLUEPRINT?
                </h3>
                <p className="mt-4 text-center text-sm leading-7 text-[#A0522D]/80">
                  Take the initial assessment today to give us a clear picture of your child, goals, and schedule.
                </p>
                <div className="mt-8 text-center">
                  <Link
                    href="/homeschool/start-here"
                    className="inline-block w-full rounded-2xl bg-[#A0522D] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-[#844223]"
                  >
                    Start Assessment Now →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}