import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Compass,
  Hammer,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Tell us about your family",
    text: "Start with your child. What do they love? What do they hate? How do they learn best? We'll also look at your schedule, goals, and budget.",
  },
  {
    number: "02",
    icon: Hammer,
    title: "We build your blueprint",
    text: "We take everything you tell us and turn it into a practical homeschool plan designed specifically for your family.",
  },
  {
    number: "03",
    icon: Compass,
    title: "Make it your own",
    text: "Your plan isn't carved in stone. Use it as your foundation, adjust it as you learn, and make it work for your real life.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#f8f4ec] px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
            How it works
          </p>

          <h2 className="mt-5 font-display text-2xl leading-[1.45] tracking-[-0.045em] text-[#24352d] sm:text-3xl lg:text-4xl">
            A PLAN BUILT AROUND YOUR FAMILY.
          </h2>

          <p className="mt-6 text-base leading-7 text-[#59655e] sm:text-lg sm:leading-8">
            No complicated system. No perfect homeschool checklist. Just a
            practical starting point built around the people actually doing
            the homeschooling.
          </p>
        </div>

        <div className="relative mt-16">
          {/* Connector line */}
          <div className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-10 hidden h-px bg-[#30483b]/15 md:block" />

          <div className="grid gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative text-center">
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border-8 border-[#f8f4ec] bg-[#30483b] text-white shadow-md">
                    <Icon size={24} strokeWidth={1.8} />
                  </div>

                  <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                    Step {step.number}
                  </p>

                  <h3 className="mx-auto mt-3 max-w-xs font-display text-sm leading-[1.7] tracking-[-0.03em] text-[#24352d] sm:text-base">
                    {step.title.toUpperCase()}
                  </h3>

                  <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#59655e]">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/homeschool/start-here"
            className="group inline-flex items-center gap-2 rounded-full bg-[#8a6a45] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#725638] hover:shadow-md"
          >
            Start Your Assessment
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
