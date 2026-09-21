import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  Heart,
  MessageCircle,
  Sparkles,
} from "lucide-react";

const included = [
  {
    icon: ClipboardCheck,
    title: "Family Assessment",
    text: "A detailed look at your child, your family, your goals, schedule, and budget.",
  },
  {
    icon: MessageCircle,
    title: "Two Personal Conversations",
    text: "A 30-minute discovery call followed by a personal follow-up after you've had time to use your plan.",
  },
  {
    icon: BookOpen,
    title: "Personalized Resources",
    text: "Curriculum, activities, supplies, and learning resources chosen around your child's needs and interests.",
  },
  {
    icon: CalendarDays,
    title: "Your Homeschool Structure",
    text: "A practical subject plan and weekly structure designed to fit your family's real life.",
  },
  {
    icon: Heart,
    title: "Built Around Your Child",
    text: "We start with what your child enjoys, what they struggle with, and how they learn best.",
  },
  {
    icon: Sparkles,
    title: "Room to Adapt",
    text: "Your Blueprint is a foundation—not a rigid checklist. Adjust it as your family learns what works.",
  },
];

export default function Blueprint() {
  return (
    <section className="relative overflow-hidden bg-[#30483b] px-6 py-24 text-white sm:py-28">
      {/* Background details */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#8a6a45]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#b8c9bd]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9] sm:text-xs">
            The Beaver Den Blueprint
          </p>

          <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
            YOUR HOMESCHOOL.
            <br />
            BUILT AROUND YOUR FAMILY.
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
            You know your child better than anyone. We take what you know,
            combine it with our experience, and turn it into a practical
            homeschool plan you can actually use.
          </p>
        </div>

        {/* Main offer */}
        <div className="mt-16 grid overflow-hidden rounded-[2rem] bg-[#f8f4ec] text-[#24352d] shadow-2xl lg:grid-cols-[1fr_0.72fr]">
          {/* What's included */}
          <div className="p-7 sm:p-10 lg:p-12">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#30483b] text-white">
                <Sparkles size={18} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                  What's included
                </p>

                <h3 className="mt-1 font-display text-sm tracking-[-0.03em]">
                  THE COMPLETE BLUEPRINT
                </h3>
              </div>
            </div>

            <div className="mt-10 grid gap-7 sm:grid-cols-2">
              {included.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex gap-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e8e1d5] text-[#30483b]">
                      <Icon size={17} strokeWidth={1.8} />
                    </div>

                    <div>
                      <h4 className="font-semibold text-[#24352d]">
                        {item.title}
                      </h4>

                      <p className="mt-1.5 text-sm leading-6 text-[#59655e]">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pricing */}
          <div className="flex flex-col justify-between bg-[#eee7da] p-7 sm:p-10 lg:p-12">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                Full School Year
              </p>

              <div className="mt-4 flex items-end gap-2">
                <span className="font-display text-5xl tracking-[-0.06em] text-[#24352d]">
                  $299
                </span>

                <span className="pb-2 text-sm text-[#59655e]">
                  one-time
                </span>
              </div>

              <p className="mt-5 text-sm leading-6 text-[#59655e]">
                A complete personalized homeschool planning experience from
                discovery through follow-up.
              </p>

              <div className="mt-7 space-y-3">
                {[
                  "20-question family assessment",
                  "30-minute discovery call",
                  "Personalized homeschool Blueprint",
                  "Curriculum & resource recommendations",
                  "Schedule & structure",
                  "Personal follow-up",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 text-sm text-[#3d4a43]"
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-[#8a6a45]"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10">
              <Link
                href="/homeschool/start-here"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#30483b] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d] hover:shadow-xl"
              >
                See If We're a Good Fit
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <p className="mt-4 text-center text-xs leading-5 text-[#59655e]">
                Prefer to plan one term at a time?
                <br />
                Term planning will also be available.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom statement */}
        <div className="mx-auto mt-14 max-w-2xl text-center">
          <p className="font-display text-sm leading-7 tracking-[-0.025em] text-white/90 sm:text-base">
            "The goal isn't to create the perfect homeschool.
            <br className="hidden sm:block" />
            It's to create the homeschool that works for your family."
          </p>
        </div>
      </div>
    </section>
  );
}
