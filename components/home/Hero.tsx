import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#f8f4ec]">
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#d9c7a9]/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#b8c9bd]/40 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-10 px-6 py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Copy */}
        <div className="max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#30483b]/10 bg-white/60 px-4 py-2 text-xs font-semibold tracking-wide text-[#30483b]">
            <Sparkles size={14} />
            Built around your family
          </div>

          <h1 className="max-w-[520px] font-display text-[2rem] leading-[1.3] tracking-[-0.055em] text-[#24352d] sm:text-[2.35rem] lg:text-[2.9rem]">
            HOMESCHOOLING
            <span className="mt-2 block text-[#8a6a45]">
              DOESN'T HAVE TO BE
            </span>
            <span className="mt-2 block">OVERWHELMING.</span>
          </h1>

          <p className="mt-8 max-w-lg text-base leading-7 text-[#59655e] sm:text-lg sm:leading-8">
            The Beaver Den helps families build a homeschool that actually
            fits their child, their schedule, their budget, and their real
            life.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/homeschool/start-here"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#30483b] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d] hover:shadow-xl"
            >
              Start Here
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/homeschool/blueprint"
              className="inline-flex items-center justify-center rounded-full border border-[#30483b]/20 bg-white/60 px-7 py-3.5 text-sm font-semibold text-[#30483b] transition-colors hover:bg-white"
            >
              Explore the Blueprint
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[#69736d]">
            <span>✓ Personalized</span>
            <span>✓ Family-focused</span>
            <span>✓ Flexible</span>
          </div>
        </div>

        {/* Visual */}
        <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-[#30483b] p-8 shadow-2xl shadow-[#30483b]/15 sm:p-12">
            <div className="absolute inset-6 rounded-[2rem] border border-white/10 bg-[#3b5648] sm:inset-10" />

            <div className="relative flex h-full flex-col items-center justify-center text-center text-white">
              <div className="mb-5 text-7xl sm:text-8xl">🦫</div>

              <p className="font-display text-xl tracking-[-0.04em] sm:text-2xl">
                YOUR CHILD.
              </p>

              <p className="mt-2 font-display text-xl tracking-[-0.04em] text-[#d9c7a9] sm:text-2xl">
                YOUR FAMILY.
              </p>

              <p className="mt-2 font-display text-xl tracking-[-0.04em] sm:text-2xl">
                YOUR WAY.
              </p>

              <div className="mt-7 h-px w-20 bg-white/20" />

              <p className="mt-5 max-w-xs text-sm leading-6 text-white/70">
                A personalized approach to homeschooling built around the
                people who actually live it.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-black/5 bg-white p-4 shadow-xl sm:-left-8">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8a6a45]">
              The Beaver Den
            </p>

            <p className="mt-1 font-display text-xs tracking-[-0.03em] text-[#24352d] sm:text-sm">
              BUILD. LEARN. GROW.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
