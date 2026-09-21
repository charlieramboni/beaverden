import Link from "next/link";
import { ArrowRight, Heart, Lightbulb, Users } from "lucide-react";

const points = [
  {
    icon: Heart,
    title: "Your child is different",
    text: "What works beautifully for one child can be completely wrong for another. We start with the child, not a one-size-fits-all curriculum.",
  },
  {
    icon: Lightbulb,
    title: "You learn as you go",
    text: "You don't need to know everything before you start. A good homeschool grows and changes as you learn what works.",
  },
  {
    icon: Users,
    title: "Your family matters too",
    text: "Your schedule, budget, work, responsibilities, and family life are part of the equation. Your homeschool needs to fit your real life.",
  },
];

export default function HomeschoolIntro() {
  return (
    <section className="bg-white px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
            A different way to think about homeschooling
          </p>

          <h2 className="mt-5 font-display text-2xl leading-[1.45] tracking-[-0.045em] text-[#24352d] sm:text-3xl lg:text-4xl">
            YOU DON'T HAVE TO FIGURE IT OUT ALONE.
          </h2>

          <p className="mt-6 text-base leading-7 text-[#59655e] sm:text-lg sm:leading-8">
            Starting homeschool can feel like you're supposed to have all the
            answers before you've even begun. You don't. The Beaver Den is
            built around a much simpler idea:{" "}
            <span className="font-semibold text-[#30483b]">
              parents know their children best.
            </span>
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {points.map((point) => {
            const Icon = point.icon;

            return (
              <div
                key={point.title}
                className="rounded-3xl border border-[#30483b]/10 bg-[#f8f4ec] p-8 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#30483b] text-white">
                  <Icon size={21} />
                </div>

                <h3 className="mt-6 font-display text-base leading-[1.6] tracking-[-0.03em] text-[#24352d] sm:text-lg">
                  {point.title.toUpperCase()}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#59655e]">
                  {point.text}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#30483b] px-8 py-10 text-center text-white sm:px-12 lg:flex-row lg:text-left">
          <div>
            <p className="font-display text-lg leading-[1.6] tracking-[-0.04em] sm:text-xl">
              YOUR HOMESCHOOL SHOULD FIT YOUR FAMILY.
            </p>

            <p className="mt-2 text-sm leading-7 text-white/70">
              Not the other way around.
            </p>
          </div>

          <Link
            href="/homeschool/start-here"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d9c7a9] px-6 py-3.5 text-sm font-semibold text-[#24352d] transition-all hover:bg-white"
          >
            See Where to Start
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
