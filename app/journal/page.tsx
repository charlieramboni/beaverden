"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Heart, Search, User, X } from "lucide-react";
import Header from "@/components/site/Header";
import { createClient } from "@/lib/supabase/client";

type Category =
  | "All"
  | "This Week"
  | "Homeschool"
  | "Beauty + Self-Care"
  | "Home"
  | "Finds";

const categories: Category[] = [
  "All",
  "This Week",
  "Homeschool",
  "Beauty + Self-Care",
  "Home",
  "Finds",
];

interface WeeklySection {
  id: string;
  label: string;
  title: string;
  text: string;
  takeaway: string;
}

const weeklySections: WeeklySection[] = [
  {
    id: "learned",
    label: "What we learned",
    title: "Embracing interest-led history without a strict script",
    text: "This week we threw out the rigid textbook pacing for history and let the kids follow a rabbit hole on ancient engineering and aqueducts. We spent two hours building mini water channels in the backyard with clay and PVC pipes. They retained ten times more than when we read passive summaries.",
    takeaway: "Curiosity always outperforms compliance.",
  },
  {
    id: "skipped",
    label: "What we skipped",
    title: "Saying no to Wednesday math worksheets",
    text: "Everyone was exhausted by Wednesday morning. Instead of grinding through three pages of fraction division and ending in tears, we closed the workbooks and made homemade pizza together—measuring halves, quarters, and eighths in real time.",
    takeaway: "Pivoting isn't quitting; it's respecting your family's bandwidth.",
  },
  {
    id: "worked",
    label: "What worked",
    title: "The 15-minute morning basket reset",
    text: "Instead of jumping straight into individual subjects at 8:30 AM, we started gathering on the rug with tea, a poem, and five minutes of quiet journaling. It set a gentle tone for the whole house and cut morning resistance in half.",
    takeaway: "Atmosphere matters just as much as curriculum.",
  },
  {
    id: "next-week",
    label: "Next week's focus",
    title: "Setting up individual learning trays for independent work",
    text: "My goal for next week is reducing the number of times I hear 'Mom, what do I do next?' I'm setting up weekly visual work trays for independent reading and art projects so the kids can self-direct when I'm working with a sibling.",
    takeaway: "Systems should serve your freedom, not restrict it.",
  },
];

interface Article {
  id: number | string;
  category: Category;
  label: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string[];
  briaTip?: string;
  date: string;
  readTime: string;
  featured: boolean;
  likes: number;
}

const articles: Article[] = [
  {
    id: 1,
    category: "This Week",
    label: "This week in the Den",
    title: "What We Actually Did This Week: Real Homeschooling vs. The Plan",
    subtitle: "A honest look at what got done, what got skipped, and why that's completely fine.",
    excerpt:
      "The real version of the week—what we learned, what we skipped, what worked, and what we're taking into next week as we balance lesson plans with real family life.",
    content: [
      "If you looked at my planner on Sunday night, you'd think we were running a miniature prep school. But by Tuesday afternoon, reality stepped in. And honestly? That used to stress me out. Now, it's just how we know our homeschool is alive.",
      "This week, we intended to finish two full chapters of history and four math units. Instead, an interest in local birds turned into a full-blown outdoor study, building bird feeders out of cedar scraps, and logging observations in sketchbooks.",
      "When you're building homeschool plans for families, the most important lesson isn't how to fill every hour—it's learning how to leave white space for your children to actually breathe and explore.",
    ],
    briaTip:
      "When your day derails, don't ask 'How do we catch up?' Ask 'What did they actually absorb today?' You'll usually realize they learned plenty.",
    date: "September 14, 2026",
    readTime: "5 min read",
    featured: true,
    likes: 42,
  },
  {
    id: 2,
    category: "Homeschool",
    label: "Homeschool philosophy",
    title: "When the Plan Doesn't Fit Your Child: How to Pivot Without Guilt",
    subtitle: "Why fitting the curriculum to the child is always better than forcing the child into a box.",
    excerpt:
      "Curriculum is a tool, not a master. Here is how I adjust learning blueprints when a child hits a wall or needs a completely different entry point.",
    content: [
      "One of the biggest misconceptions new homeschool parents face is feeling like they have to finish every single page in a curriculum just because they bought it.",
      "In our Den blueprints, we design structure with built-in exit ramps. If a child is struggling with reading comprehension through traditional workbooks, we pivot to audiobooks combined with oral narration and sketching.",
      "Remember: your success as an educator isn't measured by completed workbooks. It's measured by your child's growing confidence and ongoing curiosity.",
    ],
    briaTip:
      "If a lesson causes tears three days in a row, pause it for two weeks. Maturation often solves what repetition cannot.",
    date: "September 10, 2026",
    readTime: "7 min read",
    featured: true,
    likes: 58,
  },
  {
    id: 3,
    category: "Beauty + Self-Care",
    label: "Beauty and self-care",
    title: "The 5-Minute Morning Routine That Keeps Me Grounded",
    subtitle: "Practical self-care for busy mothers who don't have time for a 12-step spa ritual.",
    excerpt:
      "The makeup, skincare, and simple habits that make me feel put-together before the kids wake up and the morning noise begins.",
    content: [
      "As homeschool moms, we give out our energy all day long. If I start the morning feeling frantic or unkempt, I carry that tension into our lessons.",
      "My routine isn't complex: a hydrating tinted moisturizer, cream blush, a quick swipe of mascara, and drinking a warm cup of lemon water on the porch before turning on any screens.",
      "Taking five minutes for yourself isn't selfish—it's how you protect the climate of your home.",
    ],
    briaTip:
      "Keep your daily makeup in a simple open basket on the counter. If you have to dig through drawers, you won't do it.",
    date: "September 06, 2026",
    readTime: "4 min read",
    featured: false,
    likes: 35,
  },
  {
    id: 4,
    category: "Home",
    label: "Home and organization",
    title: "Making the House Work for Homeschool (Without turning it into a classroom)",
    subtitle: "Simple storage resets and visual boundaries that keep school supplies from taking over.",
    excerpt:
      "A realistic approach to organizing books, art supplies, and learning materials so your living room still feels like a cozy home at 5 PM.",
    content: [
      "I don't want primary-colored alphabet charts taped to my dining room walls, and you don't need them either. Your home can be educational without feeling like an institutional schoolroom.",
      "We use woven baskets, rolling utility carts, and wooden trays that can be tucked into a closet or bookshelf when the school day ends.",
      "When school materials have a clear 'closing time' home, your brain gets the signal to switch from teacher mode back to family mode.",
    ],
    briaTip:
      "Assign one rolling cart per child. At 2:00 PM, everything goes back onto the cart and rolls away into the pantry.",
    date: "September 02, 2026",
    readTime: "6 min read",
    featured: false,
    likes: 49,
  },
  {
    id: 5,
    category: "Finds",
    label: "The Den finds",
    title: "Five Homeschool & Home Finds That Have Genuinely Earned Their Spot",
    subtitle: "No fluff, no sponsored clutter—just the tools and items we use every single week.",
    excerpt:
      "A handful of practical items—from indestructible book stands to our favorite daily tea blend—that quietly make daily life smoother.",
    content: [
      "I get asked constantly about what products we actually use in the Den. I'm very picky about what enters our house because clutter drains mental energy.",
      "This week's favorites include our heavy-duty bamboo book stand, clean beeswax candles for read-aloud time, and the dry-erase acrylic week board we mounted in the kitchen.",
      "Check out our Finds hub for direct links and honest breakdowns of why each item earned its keep.",
    ],
    briaTip:
      "Before buying any new homeschool organizer, clear out what you haven't touched in 3 months first.",
    date: "August 28, 2026",
    readTime: "4 min read",
    featured: false,
    likes: 31,
  },
];

const findsPreview = [
  {
    category: "School organization",
    name: "Bamboo Adjustable Book Stand",
    description: "Keeps heavy reference books and manuals open without taking up precious desk space.",
  },
  {
    category: "Home and kitchen",
    name: "Acrylic Magnetic Weekly Meal & Rhythm Planner",
    description: "Goes right on the fridge so everyone knows the weekly flow at a glance.",
  },
  {
    category: "Bria's pick",
    name: "Hydrating Tinted Lip Balm & Skin Tint",
    description: "Bria's quick morning staple for looking instantly refreshed on busy teaching days.",
  },
];

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-den-forest px-7 py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark";

export default function JournalPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [activeWeekSection, setActiveWeekSection] = useState("learned");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [likedArticles, setLikedArticles] = useState<Record<number | string, boolean>>({});
  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    async function fetchDbPosts() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("journal_posts")
          .select("*")
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (data && data.length > 0) {
          const formatted: Article[] = data.map((post: any) => ({
            id: post.id,
            category: post.category as Category,
            label: post.label || "Homeschool",
            title: post.title,
            subtitle: post.excerpt,
            excerpt: post.excerpt,
            content: typeof post.content === "string" ? [post.content] : post.content,
            date: new Date(post.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }),
            readTime: post.read_time || "5 min read",
            featured: Boolean(post.featured),
            likes: 0,
          }));
          setDbArticles(formatted);
        }
      } catch (err) {
        console.error("Error fetching journal posts:", err);
      }
    }
    fetchDbPosts();
  }, []);

  // Close the reader with Escape and stop the page behind it from scrolling.
  useEffect(() => {
    if (!selectedArticle) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedArticle(null);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedArticle]);

  // Combine live database articles with static fallbacks
  const allArticles = useMemo(() => [...dbArticles, ...articles], [dbArticles]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allArticles.filter((article) => {
      const matchesCategory = activeCategory === "All" || article.category === activeCategory;
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.label.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, allArticles]);

  const featuredStories = useMemo(() => allArticles.filter((a) => a.featured), [allArticles]);
  const featured =
    featuredStories.length > 0 ? featuredStories[featuredIndex % featuredStories.length] : null;

  const activeWeeklySection =
    weeklySections.find((section) => section.id === activeWeekSection) ?? weeklySections[0];

  const showPreviousFeatured = () => {
    setFeaturedIndex((current) => (current === 0 ? featuredStories.length - 1 : current - 1));
  };

  const showNextFeatured = () => {
    setFeaturedIndex((current) => (current >= featuredStories.length - 1 ? 0 : current + 1));
  };

  const toggleLike = (id: number | string) => {
    setLikedArticles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || submitting) return;

    setSubmitting(true);
    setSubscribeError("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSubscribed(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setSubscribeError(data.error || "We could not add you right now. Please try again.");
      }
    } catch {
      setSubscribeError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />

      <main className="bg-den-paper text-den-dark">
        {/* HERO */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(48,72,59,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(48,72,59,0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]"
          />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pb-28 lg:pt-20">
            <div>
              <h1 className="font-display text-[1.9rem] leading-[1.25] tracking-[-0.03em] text-den-forest sm:text-5xl lg:text-[3.1rem]">
                Life inside the Den.
              </h1>

              <p className="mt-7 max-w-[54ch] text-lg leading-8 text-den-muted">
                Welcome to my space! I&apos;m Bria—content creator, homeschool planner, and mom.
                This is where I share our real family rhythm, interest-led learning ideas,
                self-care routines, home organization, and the things we&apos;re loving along the
                way.
              </p>

              <p className="mt-8 max-w-[54ch] border-l-2 border-den-gold pl-5 text-base leading-7 text-den-muted">
                <span className="font-semibold text-den-forest">
                  This isn&apos;t a perfect-picture blog.
                </span>{" "}
                It&apos;s a window into what we&apos;re actually doing. What works. What doesn&apos;t.
                What we&apos;re learning. And how we adapt our homeschool plans.
              </p>
            </div>

            <figure className="relative mx-auto w-full max-w-sm pb-6 lg:max-w-none">
              <div
                aria-hidden
                className="absolute inset-0 bottom-6 translate-x-3 translate-y-3 rounded-2xl border border-den-border bg-den-sand"
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-den-border bg-den-sand shadow-lift">
                {!imageError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/bria.jpg"
                    alt="Bria, creator of The Beaver Den"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-den-forest p-6 text-center text-white">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-den-gold">
                      <User size={30} />
                    </div>
                    <p className="font-display text-lg">Bria</p>
                    <p className="mt-2 text-sm text-[#d9c7a9]">Add bria.jpg to the public folder</p>
                  </div>
                )}
              </div>
              <figcaption className="relative mt-5 text-sm text-den-muted">
                <span className="font-semibold text-den-forest">Bria</span>, content creator,
                homeschool planner &amp; mom
              </figcaption>
            </figure>
          </div>
        </section>

        {/* CATEGORY + SEARCH BAR */}
        <section className="sticky top-0 z-40 border-y border-den-border bg-den-paper/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-6">
            <nav
              aria-label="Journal categories"
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-3"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeCategory === category
                      ? "bg-den-forest text-white"
                      : "text-den-muted hover:bg-den-sand hover:text-den-forest"
                  }`}
                >
                  {category}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                searchOpen ? "bg-den-forest text-white" : "text-den-muted hover:bg-den-sand"
              }`}
            >
              <Search size={17} />
            </button>
          </div>

          {searchOpen && (
            <div className="border-t border-den-border px-6 pb-4 pt-3">
              <div className="mx-auto max-w-7xl">
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Bria's articles by keyword, topic, or title"
                  className="w-full rounded-xl border border-den-border bg-white px-4 py-3 text-base outline-none transition focus:border-den-forest focus:ring-4 focus:ring-den-forest/10"
                />
              </div>
            </div>
          )}
        </section>

        {/* THIS WEEK IN THE DEN */}
        <section id="this-week" className="bg-den-forest text-white">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 sm:py-28 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <div>
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] sm:text-4xl">
                This week in the Den.
              </h2>
              <p className="mt-6 max-w-[40ch] text-base leading-8 text-white/75">
                The unpolished breakdown of our week: how we balance plans, pivots, and household
                routines.
              </p>

              <div
                role="tablist"
                aria-label="This week in the Den"
                className="mt-10 border-t border-white/15"
              >
                {weeklySections.map((section) => {
                  const isActive = activeWeekSection === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveWeekSection(section.id)}
                      className={`flex w-full items-center justify-between border-b border-white/15 py-4 text-left text-base transition ${
                        isActive
                          ? "font-semibold text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {section.label}
                      <span
                        aria-hidden
                        className={`h-2 w-2 rounded-full transition ${
                          isActive ? "bg-[#d9c7a9]" : "bg-transparent"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tabpanel"
              className="relative rounded-2xl bg-den-paper p-8 text-den-dark shadow-lift before:absolute before:inset-y-0 before:left-8 before:w-px before:bg-den-terracotta/25 sm:p-12 sm:pl-16 sm:before:left-12"
            >
              <p className="text-sm font-semibold text-den-gold">
                {activeWeeklySection.label}
                <span className="font-normal text-den-muted"> · Updated weekly by Bria</span>
              </p>

              <h3 className="mt-5 max-w-xl font-display text-xl leading-[1.5] tracking-[-0.02em] text-den-forest sm:text-2xl">
                {activeWeeklySection.title}
              </h3>

              <p className="mt-6 max-w-[58ch] text-lg leading-8 text-den-muted">
                {activeWeeklySection.text}
              </p>

              <p className="mt-8 max-w-[52ch] border-l-2 border-den-gold pl-5 text-lg italic leading-8 text-den-forest">
                &ldquo;{activeWeeklySection.takeaway}&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* FEATURED */}
        {featured && (
          <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="max-w-xl font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                What we&apos;ve been talking about.
              </h2>

              {featuredStories.length > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={showPreviousFeatured}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-den-border text-den-forest transition hover:bg-den-sand"
                    aria-label="Previous story"
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <span className="min-w-[3.5rem] text-center text-sm text-den-muted">
                    {(featuredIndex % featuredStories.length) + 1} of {featuredStories.length}
                  </span>
                  <button
                    type="button"
                    onClick={showNextFeatured}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-den-border text-den-forest transition hover:bg-den-sand"
                    aria-label="Next story"
                  >
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </div>

            <article className="mt-12 grid overflow-hidden rounded-3xl border border-den-border shadow-soft lg:grid-cols-[0.8fr_1.2fr]">
              <div className="flex flex-col justify-between gap-10 bg-den-sand p-8 sm:p-12">
                <p className="text-sm font-semibold text-den-gold">Bria&apos;s featured pick</p>
                <p className="font-display text-lg leading-[1.8] text-den-forest sm:text-xl">
                  {featured.subtitle}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-10 bg-white p-8 sm:p-12">
                <div>
                  <p className="text-sm text-den-muted">
                    <span className="font-semibold text-den-gold">{featured.label}</span>
                    {" · "}
                    {featured.date}
                  </p>

                  <h3 className="mt-5 font-display text-xl leading-[1.55] tracking-[-0.02em] text-den-forest sm:text-2xl">
                    {featured.title}
                  </h3>

                  <p className="mt-5 max-w-[58ch] text-base leading-8 text-den-muted">
                    {featured.excerpt}
                  </p>

                  {featured.briaTip && (
                    <p className="mt-7 max-w-[58ch] border-l-2 border-den-gold pl-5 text-base leading-7 text-den-muted">
                      <span className="font-semibold text-den-forest">Bria&apos;s tip: </span>
                      {featured.briaTip}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-den-border pt-6">
                  <span className="text-sm text-den-muted">{featured.readTime}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(featured)}
                    className="text-sm font-semibold text-den-terracotta underline-offset-4 hover:underline"
                  >
                    Read the full article
                  </button>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* FEED */}
        <section className="border-y border-den-border bg-white">
          <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                {activeCategory === "All" ? "Everything from Bria." : activeCategory}
              </h2>
              <p className="hidden text-sm text-den-muted sm:block">
                {filteredStories.length} {filteredStories.length === 1 ? "article" : "articles"}
              </p>
            </div>

            {filteredStories.length > 0 ? (
              <ul className="mt-12 border-b border-den-border">
                {filteredStories.map((story) => {
                  const isLiked = likedArticles[story.id];

                  return (
                    <li key={story.id} className="border-t border-den-border">
                      <article className="grid gap-5 py-9 sm:grid-cols-[0.5fr_1.5fr_auto] sm:gap-10">
                        <div className="text-sm leading-6 text-den-muted">
                          <p className="font-semibold text-den-gold">{story.label}</p>
                          <p className="mt-1">{story.date}</p>
                          <p>{story.readTime}</p>
                        </div>

                        <div>
                          <h3 className="font-display text-base leading-[1.7] text-den-forest">
                            {story.title}
                          </h3>
                          <p className="mt-3 max-w-[62ch] text-base leading-7 text-den-muted">
                            {story.excerpt}
                          </p>
                        </div>

                        <div className="flex items-center gap-6 sm:flex-col sm:items-end sm:gap-4">
                          <button
                            type="button"
                            onClick={() => setSelectedArticle(story)}
                            className="text-sm font-semibold text-den-terracotta underline-offset-4 hover:underline"
                          >
                            Read article
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLike(story.id)}
                            aria-pressed={Boolean(isLiked)}
                            aria-label={`Like ${story.title}`}
                            className={`flex items-center gap-1.5 text-sm font-semibold transition ${
                              isLiked ? "text-red-500" : "text-den-muted hover:text-red-500"
                            }`}
                          >
                            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
                            {story.likes + (isLiked ? 1 : 0)}
                          </button>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-12 rounded-2xl border border-dashed border-den-border bg-den-paper px-6 py-12">
                <p className="text-lg font-semibold text-den-forest">No articles found.</p>
                <p className="mt-2 max-w-[44ch] text-base leading-7 text-den-muted">
                  Try a different search, or pick another category.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ARTICLE READER */}
        {selectedArticle && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-den-dark/70 p-4 backdrop-blur-sm"
            onClick={() => setSelectedArticle(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="article-title"
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-den-paper p-7 text-den-dark shadow-lift sm:p-12"
            >
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-den-sand text-den-forest transition hover:bg-den-forest hover:text-white"
                aria-label="Close article"
              >
                <X size={18} />
              </button>

              <p className="pr-12 text-sm text-den-muted">
                <span className="font-semibold text-den-gold">{selectedArticle.category}</span>
                {" · "}
                {selectedArticle.date}
              </p>

              <h2
                id="article-title"
                className="mt-5 font-display text-2xl leading-[1.45] tracking-[-0.02em] text-den-forest sm:text-3xl"
              >
                {selectedArticle.title}
              </h2>

              <p className="mt-4 text-lg italic leading-8 text-den-muted">
                {selectedArticle.subtitle}
              </p>

              <p className="mt-7 border-y border-den-border py-4 text-sm text-den-muted">
                Written by <span className="font-semibold text-den-forest">Bria</span>, The Beaver
                Den content creator &amp; planner
              </p>

              <div className="mt-8 max-w-[62ch] space-y-5 text-lg leading-8 text-[#48544d]">
                {selectedArticle.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {selectedArticle.briaTip && (
                <p className="mt-10 max-w-[62ch] border-l-2 border-den-gold pl-5 text-lg leading-8 text-den-forest">
                  <span className="font-semibold">Bria&apos;s pro-tip: </span>
                  {selectedArticle.briaTip}
                </p>
              )}

              <div className="mt-12 flex items-center justify-between border-t border-den-border pt-6">
                <button
                  type="button"
                  onClick={() => toggleLike(selectedArticle.id)}
                  className="flex items-center gap-2 text-sm font-semibold text-den-gold"
                >
                  <Heart
                    size={17}
                    fill={likedArticles[selectedArticle.id] ? "currentColor" : "none"}
                  />
                  {selectedArticle.likes + (likedArticles[selectedArticle.id] ? 1 : 0)} likes
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="rounded-full bg-den-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                >
                  Close article
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FINDS */}
        <section className="bg-den-cream">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 sm:py-32 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <div>
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] text-den-forest sm:text-3xl">
                Things we&apos;re actually using.
              </h2>
              <p className="mt-6 max-w-[44ch] text-base leading-8 text-den-muted">
                Every article I write leads naturally into the products, books, and household
                organization tools that keep our family running smoothly.
              </p>
              <Link
                href="/finds"
                className="mt-8 inline-block text-sm font-semibold text-den-forest underline underline-offset-4 hover:text-den-terracotta"
              >
                Explore Den Finds
              </Link>
            </div>

            <ul className="border-b border-den-border">
              {findsPreview.map((find) => (
                <li key={find.name} className="border-t border-den-border">
                  <Link
                    href="/finds"
                    className="group grid gap-2 py-7 transition hover:bg-white/60 sm:grid-cols-[0.5fr_1.5fr] sm:gap-8 sm:px-4"
                  >
                    <span className="text-sm font-semibold text-den-gold">{find.category}</span>
                    <span>
                      <span className="block text-lg font-bold text-den-forest group-hover:text-den-terracotta">
                        {find.name}
                      </span>
                      <span className="mt-2 block max-w-[54ch] text-base leading-7 text-den-muted">
                        {find.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="bg-den-forest text-white">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 sm:py-28 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:gap-24">
            <div>
              <h2 className="font-display text-2xl leading-[1.35] tracking-[-0.02em] sm:text-4xl">
                The Weekly Den.
              </h2>
              <p className="mt-7 max-w-[50ch] text-lg leading-8 text-white/75">
                What we did, what we&apos;re loving, what we&apos;re learning, and the occasional
                homeschool secret Bria thinks you should know about.
              </p>
            </div>

            <div className="rounded-2xl bg-den-paper p-8 text-den-dark sm:p-10">
              {!subscribed ? (
                <>
                  <h3 className="font-display text-base leading-[1.7] text-den-forest">
                    Join the Weekly Den
                  </h3>
                  <p className="mt-3 text-base leading-7 text-den-muted">
                    One useful email from Bria every Sunday. No clutter.
                  </p>

                  <form onSubmit={handleSubscribe} className="mt-7 space-y-4">
                    <div>
                      <label htmlFor="newsletter-email" className="sr-only">
                        Your email address
                      </label>
                      <input
                        id="newsletter-email"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Your email address"
                        className="w-full rounded-xl border border-den-border bg-white px-4 py-3.5 text-base outline-none transition placeholder:text-[#a39a8e] focus:border-den-forest focus:ring-4 focus:ring-den-forest/10"
                      />
                    </div>

                    {subscribeError && (
                      <p role="alert" className="text-sm leading-6 text-red-700">
                        {subscribeError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-den-forest px-6 py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark disabled:opacity-50"
                    >
                      {submitting ? "Joining..." : "Join the Den"}
                    </button>
                  </form>

                  <p className="mt-5 text-xs text-den-muted">You can unsubscribe anytime.</p>
                </>
              ) : (
                <div role="status">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-den-forest text-white">
                    <Check size={18} />
                  </div>
                  <p className="mt-5 text-lg font-bold text-den-forest">You&apos;re on the list.</p>
                  <p className="mt-2 text-base leading-7 text-den-muted">
                    We&apos;ll save the good stuff for you in your inbox.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CLOSING */}
        <section className="bg-den-sand">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 py-20 sm:py-24 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="max-w-2xl font-display text-xl leading-snug text-den-forest sm:text-2xl">
                There&apos;s more inside the Den.
              </h2>
              <p className="mt-4 max-w-[56ch] text-base leading-7 text-den-muted">
                Explore the homeschool side of The Beaver Den and see how Bria builds personalized
                blueprints for families.
              </p>
            </div>

            <Link href="/homeschool/start-here" className={`${primaryBtn} shrink-0`}>
              Start the family intake
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}