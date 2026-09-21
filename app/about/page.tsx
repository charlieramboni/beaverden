import {
  ArrowRight,
  BookOpen,
  Heart,
  Home,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import Header from "@/components/site/Header";

const values = [
  {
    icon: BookOpen,
    title: "FOLLOW THE CHILD",
    text: "We believe learning works better when curiosity gets a seat at the table. There isn't one perfect way to homeschool, parent, or learn.",
  },
  {
    icon: Home,
    title: "MAKE LIFE WORK",
    text: "The Den is about practical things that make everyday family life a little easier — from organization and routines to the products that actually earn their place.",
  },
  {
    icon: Heart,
    title: "KEEP IT REAL",
    text: "We're not here to create a picture of perfect family life. We're sharing what we're actually trying, learning, loving, and sometimes getting completely wrong.",
  },
  {
    icon: Sparkles,
    title: "SHARE THE GOOD STUFF",
    text: "When we find something useful, beautiful, clever, or genuinely worth the money, we want to pass it along.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />

      <main className="bg-[#f8f4ec] text-[#24352d]">
        {/* Hero */}
        <section className="relative overflow-hidden px-6 pb-24 pt-20 sm:pb-28 sm:pt-28">
          <div className="pointer-events-none absolute -left-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-[#d9c7a9]/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-32 h-[30rem] w-[30rem] rounded-full bg-[#b8c9bd]/20 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a6a45] sm:text-xs">
                  About The Beaver Den
                </p>

                <h1 className="mt-6 max-w-4xl font-display text-4xl leading-[1.45] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                  WELCOME
                  <br />
                  <span className="text-[#8a6a45]">INSIDE THE DEN.</span>
                </h1>

                <p className="mt-8 max-w-2xl text-base leading-8 text-[#59655e] sm:text-lg">
                  The Beaver Den is a place for homeschool, family life,
                  useful finds, honest stories, and all the little things that
                  make a home feel like yours.
                </p>
              </div>

              <div className="border-l border-[#cfc4b3] pl-6 sm:pl-8">
                <p className="font-display text-sm leading-[1.8] tracking-[-0.02em] text-[#30483b]">
                  BUILD THE FOUNDATION.
                  <br />
                  FOLLOW THE CHILD.
                  <br />
                  ADAPT TO THE FAMILY.
                </p>

                <p className="mt-5 text-sm leading-7 text-[#59655e]">
                  Because we don't think there is one right way to do any of
                  it.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What is the Den */}
        <section className="bg-[#30483b] px-6 py-24 text-white sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9]">
                  What we're building
                </p>

                <h2 className="mt-6 font-display text-3xl leading-[1.55] tracking-[-0.045em] sm:text-4xl">
                  NOT JUST
                  <br />
                  ANOTHER
                  <br />
                  HOMESCHOOL SITE.
                </h2>
              </div>

              <div className="max-w-3xl">
                <p className="text-lg leading-9 text-white/85 sm:text-xl">
                  The Beaver Den started with homeschool, but it was always
                  meant to be bigger than a curriculum.
                </p>

                <p className="mt-7 text-sm leading-8 text-white/65 sm:text-base">
                  Family life doesn't happen in separate categories. The same
                  person choosing a homeschool curriculum is also trying to
                  keep the kitchen organized, find five minutes for herself,
                  figure out what makeup actually works, buy things her kids
                  will use, and somehow get dinner on the table.
                </p>

                <p className="mt-6 text-sm leading-8 text-white/65 sm:text-base">
                  So The Beaver Den brings those things together. Homeschool
                  resources and planning. Real-life stories. Beauty and
                  self-care. Home and organization. Things worth buying. And
                  eventually, a community of people figuring it out together.
                </p>

                <div className="mt-10 h-px w-full bg-white/10" />

                <p className="mt-8 font-display text-sm leading-7 text-[#d9c7a9]">
                  THE GOAL IS SIMPLE:
                  <br />
                  MAKE LIFE A LITTLE EASIER.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bria */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-sm lg:grid-cols-[0.8fr_1.2fr]">
              {/* Photo placeholder */}
              <div className="relative flex min-h-[30rem] items-center justify-center bg-[#dcd4c5] p-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_35%)]" />

                <div className="relative text-center">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#30483b] text-3xl text-white shadow-xl">
                    B
                  </div>

                  <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.22em] text-[#8a6a45]">
                    Bria's photo
                  </p>

                  <p className="mt-2 text-xs text-[#59655e]">
                    Photo coming soon
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
                  The voice of The Den
                </p>

                <h2 className="mt-5 font-display text-3xl leading-[1.5] tracking-[-0.045em] sm:text-4xl">
                  MEET BRIA.
                </h2>

                <p className="mt-2 text-sm font-semibold text-[#30483b]">
                  CONTENT CREATOR · HOMESCHOOL · FAMILY LIFE
                </p>

                <div className="mt-8 space-y-5 text-sm leading-8 text-[#59655e] sm:text-base">
                  <p>
                    Bria is the person behind the stories, recommendations,
                    ideas, and everyday moments that give The Beaver Den its
                    voice.
                  </p>

                  <p>
                    Her content comes from real life — homeschool days,
                    household projects, beauty and self-care, things she's
                    loving, things she's testing, and the discoveries that are
                    actually worth sharing.
                  </p>

                  <p>
                    The Journal is where much of that comes together. It's not
                    about pretending everything went perfectly. It's about
                    sharing what happened and finding the useful parts in it.
                  </p>
                </div>

                <div className="mt-9 border-l-2 border-[#d9c7a9] pl-5">
                  <p className="font-display text-sm leading-7 text-[#30483b]">
                    "THE BEST STUFF IS THE STUFF YOU ACTUALLY USE."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Lexx */}
        <section className="bg-[#eee7da] px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid overflow-hidden rounded-[2rem] bg-[#f8f4ec] shadow-sm lg:grid-cols-[1.2fr_0.8fr]">
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
                  Behind the scenes
                </p>

                <h2 className="mt-5 font-display text-3xl leading-[1.5] tracking-[-0.045em] sm:text-4xl">
                  AND THEN
                  <br />
                  THERE'S LEXX.
                </h2>

                <p className="mt-2 text-sm font-semibold text-[#30483b]">
                  BUILDER · TECHNOLOGY · THE GUY BEHIND THE CURTAIN
                </p>

                <div className="mt-8 space-y-5 text-sm leading-8 text-[#59655e] sm:text-base">
                  <p>
                    If Bria is the voice of The Beaver Den, Lexx is the person
                    making the machinery underneath it work.
                  </p>

                  <p>
                    He built the site, handles the technology and systems, and
                    takes care of the behind-the-scenes work that lets The
                    Beaver Den keep growing.
                  </p>

                  <p>
                    That means the design, development, infrastructure,
                    automation, and all the stuff most people never see.
                  </p>
                </div>

                <div className="mt-9 border-l-2 border-[#d9c7a9] pl-5">
                  <p className="font-display text-sm leading-7 text-[#30483b]">
                    "SOMEONE HAS TO MAKE ALL THE BUTTONS WORK."
                  </p>
                </div>
              </div>

              {/* Photo placeholder */}
              <div className="relative flex min-h-[30rem] items-center justify-center bg-[#30483b] p-10 text-white">
                <div className="relative text-center">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#8a6a45] text-3xl shadow-xl">
                    L
                  </div>

                  <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.22em] text-[#d9c7a9]">
                    Lexx's photo
                  </p>

                  <p className="mt-2 text-xs text-white/50">
                    Photo coming soon
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What we believe */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
                The Den philosophy
              </p>

              <h2 className="mt-5 font-display text-3xl leading-[1.55] tracking-[-0.045em] sm:text-4xl">
                A FEW THINGS
                <br />
                WE BELIEVE.
              </h2>

              <p className="mt-6 text-sm leading-7 text-[#59655e] sm:text-base">
                There are no commandments here. Just a handful of ideas that
                shape what we make and share.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2">
              {values.map((value) => {
                const Icon = value.icon;

                return (
                  <article
                    key={value.title}
                    className="rounded-[1.75rem] border border-[#e3dccf] bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#24352d]/5 sm:p-8"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee7da] text-[#30483b]">
                      <Icon size={19} strokeWidth={1.6} />
                    </div>

                    <h3 className="mt-7 font-display text-sm leading-7 tracking-[-0.02em]">
                      {value.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#59655e]">
                      {value.text}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Community preview */}
        <section className="bg-[#30483b] px-6 py-24 text-white sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr] lg:items-center">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8a6a45]">
                  <Users size={19} />
                </div>

                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9]">
                  What's next
                </p>

                <h2 className="mt-5 max-w-2xl font-display text-3xl leading-[1.55] tracking-[-0.045em] sm:text-4xl">
                  THE DEN IS
                  <br />
                  MEANT TO GROW.
                </h2>

                <p className="mt-7 max-w-2xl text-sm leading-8 text-white/65 sm:text-base">
                  Eventually, The Beaver Den won't just be a place where you
                  read what we're doing. It'll be a place where families can
                  share what they're doing too.
                </p>

                <Link
                  href="/community"
                  className="group mt-9 inline-flex items-center gap-2 rounded-full bg-[#f8f4ec] px-7 py-4 text-sm font-semibold text-[#30483b] transition-all hover:-translate-y-0.5 hover:bg-white"
                >
                  Explore the Community
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 sm:p-10">
                <p className="font-display text-sm leading-[1.9] text-[#d9c7a9]">
                  THE DEN ISN'T ABOUT
                  <br />
                  HAVING ALL THE ANSWERS.
                </p>

                <p className="mt-6 text-sm leading-7 text-white/60">
                  It's about finding better questions, sharing what we learn,
                  and making room for families to figure out what works for
                  them.
                </p>

                <div className="mt-8 h-px bg-white/10" />

                <p className="mt-7 text-xs leading-6 text-white/40">
                  We're just getting started.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
              Come on in
            </p>

            <h2 className="mt-5 font-display text-2xl leading-[1.55] tracking-[-0.045em] sm:text-3xl">
              THERE'S ALWAYS
              <br />
              ROOM IN THE DEN.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#59655e]">
              Explore the Journal, browse our Finds, or see what we're building
              for homeschool families.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/journal"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#30483b] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d]"
              >
                Read the Journal
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/finds"
                className="inline-flex items-center justify-center rounded-full border border-[#30483b] px-7 py-4 text-sm font-semibold text-[#30483b] transition-all hover:bg-[#30483b] hover:text-white"
              >
                Explore Finds
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
