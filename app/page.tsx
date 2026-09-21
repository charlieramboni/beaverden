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
      <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-6 sm:pb-20 sm:pt-8">
          <div className="pointer-events-none absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-[#d9c7a9]/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-20 h-[30rem] w-[30rem] rounded-full bg-[#b8c9bd]/25 blur-3xl" />

          <div className="relative mx-auto max-w-7xl text-center">
            {/* Beaver Mascot Logo */}
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#8a6a45]/30 bg-white p-2 shadow-xl shadow-[#30483b]/10 transition-transform hover:scale-105 overflow-hidden sm:h-28 sm:w-28">
              <img
                src="/beaver_mascot_logo.png"
                alt="The Beaver Den Mascot"
                className="h-full w-full object-contain rounded-full"
              />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a6a45] sm:text-xs">
              Welcome to The Beaver Den
            </p>

            <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl text-[#30483b]">
              BUILD YOUR HOMESCHOOL <br />
              <span className="text-[#8a6a45]">AROUND YOUR ACTUAL FAMILY.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#59655e] sm:text-lg">
              Personalized homeschool planning, real-life family journal recaps, recommended finds, and a supportive community built to help your home thrive.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/homeschool/start-here"
                className="group inline-flex items-center gap-2 rounded-full bg-[#30483b] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/15 transition-all hover:-translate-y-0.5 hover:bg-[#24382d]"
              >
                Start Your Assessment
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/journal"
                className="inline-flex items-center gap-2 rounded-full border border-[#30483b] px-8 py-4 text-sm font-semibold text-[#30483b] transition-all hover:bg-[#30483b] hover:text-white"
              >
                Read Bria's Journal
              </Link>
            </div>
          </div>
        </section>

        {/* Core Pillars Grid */}
        <section className="bg-white px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
                What We Build Together
              </p>
              <h2 className="mt-5 font-display text-2xl leading-snug tracking-tight sm:text-3xl lg:text-4xl text-[#30483b]">
                EVERYTHING YOUR DEN NEEDS.
              </h2>
              <p className="mt-6 text-base leading-8 text-[#59655e]">
                From tailored educational blueprints to everyday home organization and community support.
              </p>
            </div>

            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {/* Feature 1 */}
              <div className="rounded-[2rem] border border-[#e3dccf] bg-[#faf8f3] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#30483b] text-white">
                  <Compass size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg text-[#30483b]">
                  Homeschool Blueprints
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#59655e]">
                  Custom educational plans built specifically around your child's unique strengths, learning preferences, and family rhythm.
                </p>
                <Link
                  href="/homeschool"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                >
                  Explore Homeschool →
                </Link>
              </div>

              {/* Feature 2 */}
              <div className="rounded-[2rem] border border-[#e3dccf] bg-[#faf8f3] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#30483b] text-white">
                  <BookOpen size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg text-[#30483b]">
                  Bria's Journal
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#59655e]">
                  Weekly recaps, honest reflections, homeschool tips, self-care routines, and real stories from inside the Den.
                </p>
                <Link
                  href="/journal"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                >
                  Read Journal →
                </Link>
              </div>

              {/* Feature 3 */}
              <div className="rounded-[2rem] border border-[#e3dccf] bg-[#faf8f3] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#30483b] text-white">
                  <Star size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg text-[#30483b]">
                  The Beaver Den Finds
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#59655e]">
                  Honest recommendations for homeschool supplies, games, kitchen helpers, and everyday products we actually use.
                </p>
                <Link
                  href="/finds"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                >
                  View Finds →
                </Link>
              </div>

              {/* Feature 4 */}
              <div className="rounded-[2rem] border border-[#e3dccf] bg-[#faf8f3] p-8 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#30483b] text-white">
                  <Users size={22} />
                </div>
                <h3 className="mt-6 font-display text-lg text-[#30483b]">
                  Live Community
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#59655e]">
                  Connect with fellow homeschool parents, ask questions, share recommendations, and build on shared whiteboard ideas.
                </p>
                <Link
                  href="/community"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a6a45] hover:text-[#30483b]"
                >
                  Join Community →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Banner */}
        <section className="bg-[#30483b] px-6 py-20 text-white sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9]">
                  Our Approach
                </p>
                <h2 className="mt-5 font-display text-3xl leading-snug tracking-tight sm:text-4xl">
                  DESIGNED FOR REAL HOMESCHOOL LIFE.
                </h2>
                <p className="mt-6 text-base leading-8 text-white/75">
                  We don't believe in one-size-fits-all curriculum or rigid schedules that cause burnout. Our process starts by understanding your child first, then crafting a flexible plan that adapts to your family's natural rhythm.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8a6a45] text-white">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Child-Centered Assessment</h4>
                      <p className="mt-1 text-sm text-white/65">We map out learning preferences, interests, and academic goals.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8a6a45] text-white">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Tailored Educational Blueprint</h4>
                      <p className="mt-1 text-sm text-white/65">Bria prepares custom recommendations and core focus strategies.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[2.5rem] bg-[#f8f4ec] p-8 text-[#24352d] shadow-2xl sm:p-12">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#8a6a45]/30 bg-white p-2 shadow-md overflow-hidden">
                  <img
                    src="/beaver_mascot_logo.png"
                    alt="Beaver Logo"
                    className="h-full w-full object-contain rounded-full"
                  />
                </div>
                <h3 className="text-center font-display text-xl text-[#30483b]">
                  READY TO START YOUR FAMILY'S BLUEPRINT?
                </h3>
                <p className="mt-4 text-center text-sm leading-7 text-[#59655e]">
                  Take the initial assessment today to give us a clear picture of your child, goals, and schedule.
                </p>
                <div className="mt-8 text-center">
                  <Link
                    href="/homeschool/start-here"
                    className="inline-block w-full rounded-2xl bg-[#30483b] px-6 py-4 text-center text-sm font-semibold text-white transition hover:bg-[#24382d]"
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