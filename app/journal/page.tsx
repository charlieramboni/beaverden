"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Heart,
  Home,
  Lightbulb,
  MessageSquare,
  Search,
  Share2,
  Sparkles,
  Star,
  Tag,
  User,
  X,
  Smile,
  Compass,
} from "lucide-react";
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
  icon: any;
}

const weeklySections: WeeklySection[] = [
  {
    id: "learned",
    label: "WHAT WE LEARNED",
    title: "Embracing Interest-Led History Without a Strict Script",
    text: "This week we threw out the rigid textbook pacing for history and let the kids follow a rabbit hole on ancient engineering and aqueducts. We spent two hours building mini water channels in the backyard with clay and PVC pipes. They retained ten times more than when we read passive summaries.",
    takeaway: "Curiosity always outperforms compliance.",
    icon: Lightbulb,
  },
  {
    id: "skipped",
    label: "WHAT WE SKIPPED",
    title: "Saying No to Wednesday Math Worksheets",
    text: "Everyone was exhausted by Wednesday morning. Instead of grinding through three pages of fraction division and ending in tears, we closed the workbooks and made homemade pizza together—measuring halves, quarters, and eighths in real time.",
    takeaway: "Pivoting isn't quitting; it's respecting your family's bandwidth.",
    icon: CalendarDays,
  },
  {
    id: "worked",
    label: "WHAT WORKED",
    title: "The 15-Minute Morning Basket Reset",
    text: "Instead of jumping straight into individual subjects at 8:30 AM, we started gathering on the rug with tea, a poem, and five minutes of quiet journaling. It set a gentle tone for the whole house and cut morning resistance in half.",
    takeaway: "Atmosphere matters just as much as curriculum.",
    icon: Sparkles,
  },
  {
    id: "next-week",
    label: "NEXT WEEK'S FOCUS",
    title: "Setting Up Individual Learning Trays for Independent Work",
    text: "My goal for next week is reducing the number of times I hear 'Mom, what do I do next?' I'm setting up weekly visual work trays for independent reading and art projects so the kids can self-direct when I'm working with a sibling.",
    takeaway: "Systems should serve your freedom, not restrict it.",
    icon: Compass,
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
  icon: any;
}

const articles: Article[] = [
  {
    id: 1,
    category: "This Week",
    label: "THIS WEEK IN THE DEN",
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
    icon: CalendarDays,
  },
  {
    id: 2,
    category: "Homeschool",
    label: "HOMESCHOOL PHILOSOPHY",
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
    icon: BookOpen,
  },
  {
    id: 3,
    category: "Beauty + Self-Care",
    label: "BEAUTY + SELF-CARE",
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
    icon: Sparkles,
  },
  {
    id: 4,
    category: "Home",
    label: "HOME + ORGANIZATION",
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
    icon: Home,
  },
  {
    id: 5,
    category: "Finds",
    label: "THE DEN FINDS",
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
    icon: Star,
  },
];

const findsPreview = [
  {
    category: "SCHOOL ORG",
    name: "Bamboo Adjustable Book Stand",
    description: "Keeps heavy reference books and manuals open without taking up precious desk space.",
  },
  {
    category: "HOME & KITCHEN",
    name: "Acrylic Magnetic Weekly Meal & Rhythm Planner",
    description: "Goes right on the fridge so everyone knows the weekly flow at a glance.",
  },
  {
    category: "BRIA'S PICK",
    name: "Hydrating Tinted Lip Balm & Skin Tint",
    description: "Bria's quick morning staple for looking instantly refreshed on busy teaching days.",
  },
];

export default function JournalPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [activeWeekSection, setActiveWeekSection] = useState("learned");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [likedArticles, setLikedArticles] = useState<Record<number | string, boolean>>({});
  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    async function fetchDbPosts() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("journal_posts")
          .select("*")
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (data && data.length > 0) {
          const formatted: Article[] = data.map((post: any) => ({
            id: post.id,
            category: post.category as Category,
            label: post.label || "HOMESCHOOL",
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
            icon: CalendarDays,
          }));
          setDbArticles(formatted);
        }
      } catch (err) {
        console.error("Error fetching journal posts:", err);
      }
    }
    fetchDbPosts();
  }, []);

  // Combine live database articles with static fallbacks
  const allArticles = useMemo(() => {
    return [...dbArticles, ...articles];
  }, [dbArticles]);

  // Filtered stories based on category & search input
  const filteredStories = useMemo(() => {
    return allArticles.filter((article) => {
      const matchesCategory =
        activeCategory === "All" || article.category === activeCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.label.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, allArticles]);

  const featuredStories = useMemo(() => {
    return allArticles.filter((article) => article.featured);
  }, [allArticles]);

  const activeWeeklySection =
    weeklySections.find((section) => section.id === activeWeekSection) ??
    weeklySections[0];
  const ActiveWeeklyIcon = activeWeeklySection.icon;

  const showPreviousFeatured = () => {
    setFeaturedIndex((current) =>
      current === 0 ? featuredStories.length - 1 : current - 1
    );
  };

  const showNextFeatured = () => {
    setFeaturedIndex((current) =>
      current === featuredStories.length - 1 ? 0 : current + 1
    );
  };

  const toggleLike = (id: number | string) => {
    setLikedArticles((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || submitting) return;

    setSubmitting(true);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSubscribed(true);
      } else {
        setSubscribed(true);
      }
    } catch (err) {
      setSubscribed(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />

      <main className="bg-[#f8f4ec] text-[#24352d]">
        {/* Hero Section with Bria's Bio & Photo (Version 4: Lifted Top Padding & Top-Aligned Layout) */}
        <section className="relative overflow-hidden px-6 pb-14 pt-8 sm:pb-16 sm:pt-12">
          <div className="pointer-events-none absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-[#d9c7a9]/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 top-20 h-[28rem] w-[28rem] rounded-full bg-[#b8c9bd]/20 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              {/* Left Bio + Intro */}
              <div className="lg:pt-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a6a45] sm:text-xs">
                  Bria&apos;s Journal · Life Inside The Den
                </p>

                <h1 className="mt-3 max-w-4xl font-display text-4xl leading-[1.35] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                  LIFE INSIDE
                  <br />
                  <span className="text-[#8a6a45]">THE DEN.</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-8 text-[#59655e] sm:text-lg">
                  Welcome to my space! I&apos;m Bria—content creator, homeschool planner,
                  and mom. This is where I share our real family rhythm, interest-led
                  learning ideas, self-care routines, home organization, and the
                  things we&apos;re loving along the way.
                </p>
              </div>

              {/* Right Profile Photo Card (Portrait Aspect Ratio + Top-Focused Alignment) */}
              <div className="space-y-6">
                <div className="relative mx-auto max-w-sm overflow-hidden rounded-[2.5rem] border-4 border-white bg-[#eee7da] shadow-xl sm:max-w-none">
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#eee7da]">
                    {!imageError ? (
                      <img
                        src="/bria.jpg"
                        alt="Bria - The Beaver Den Creator"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#30483b] p-6 text-center text-white">
                        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#8a6a45] shadow-inner">
                          <User size={32} />
                        </div>
                        <p className="font-display text-lg tracking-wide">BRIA</p>
                        <p className="mt-1 text-xs text-[#d9c7a9]">
                          Place bria.jpg in the public/ folder
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="bg-white p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                      Bria
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#59655e]">
                      Content Creator, Homeschool Planner &amp; Mom
                    </p>
                  </div>
                </div>

                <div className="border-l-2 border-[#8a6a45] pl-6 sm:pl-8">
                  <p className="font-display text-xs uppercase leading-[1.8] tracking-[0.05em] text-[#30483b]">
                    THIS ISN&apos;T A PERFECT-PICTURE BLOG.
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#59655e]">
                    It&apos;s a window into what we&apos;re actually doing. What works. What
                    doesn&apos;t. What we&apos;re learning. And how we adapt our homeschool plans.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky Search & Category Navigation */}
        <section className="sticky top-[76px] z-40 border-y border-black/5 bg-[#f8f4ec]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-6">
            <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-3">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    activeCategory === category
                      ? "bg-[#30483b] text-white shadow-sm"
                      : "text-[#59655e] hover:bg-[#eee7da] hover:text-[#30483b]"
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
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                searchOpen
                  ? "bg-[#30483b] text-white"
                  : "text-[#59655e] hover:bg-[#eee7da]"
              }`}
            >
              <Search size={16} />
            </button>
          </div>

          {searchOpen && (
            <div className="border-t border-black/5 px-6 pb-4 pt-3">
              <div className="mx-auto max-w-7xl">
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Bria's articles by keyword, topic, or title..."
                  className="w-full rounded-xl border border-[#ddd5c8] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#30483b] focus:ring-2 focus:ring-[#30483b]/10"
                />
              </div>
            </div>
          )}
        </section>

        {/* Recurring Weekly Journal: THIS WEEK IN THE DEN */}
        <section
          id="this-week"
          className="bg-[#30483b] px-6 py-20 text-white sm:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8a6a45]">
                      <CalendarDays size={16} />
                    </span>

                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9]">
                      Bria&apos;s Recurring Weekly Journal
                    </p>
                  </div>

                  <h2 className="mt-7 font-display text-3xl leading-[1.5] tracking-[-0.045em] sm:text-4xl">
                    THIS WEEK
                    <br />
                    IN THE DEN.
                  </h2>

                  <p className="mt-6 max-w-md text-sm leading-7 text-white/70 sm:text-base">
                    The unpolished breakdown of our week. Click through the four tabs
                    to see how we balance plans, pivots, self-care, and household routines.
                  </p>
                </div>

                <div className="mt-10 flex items-center gap-2">
                  {weeklySections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveWeekSection(section.id)}
                      aria-label={section.label}
                      className={`h-2.5 rounded-full transition-all ${
                        activeWeekSection === section.id
                          ? "w-10 bg-[#d9c7a9]"
                          : "w-2.5 bg-white/25 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] bg-[#f8f4ec] p-7 text-[#24352d] shadow-2xl sm:p-10">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8a6a45]">
                    {activeWeeklySection.label}
                  </span>

                  <span className="text-[10px] font-medium text-[#8a8c83]">
                    Updated Weekly by Bria
                  </span>
                </div>

                <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eee7da] text-[#30483b]">
                  <ActiveWeeklyIcon size={24} strokeWidth={1.5} />
                </div>

                <h3 className="mt-6 max-w-xl font-display text-xl leading-[1.6] tracking-[-0.035em] sm:text-2xl">
                  {activeWeeklySection.title}
                </h3>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#59655e] sm:text-base">
                  {activeWeeklySection.text}
                </p>

                <div className="mt-6 rounded-xl bg-[#eee7da]/70 p-4 border-l-4 border-[#8a6a45]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8a6a45]">
                    Bria&apos;s Takeaway
                  </p>
                  <p className="mt-1 text-xs italic text-[#30483b]">
                    &quot;{activeWeeklySection.takeaway}&quot;
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#e5ddd0] pt-6">
                  <span className="text-xs text-[#8a8c83]">
                    This Week in the Den
                  </span>

                  <div className="flex items-center gap-2">
                    {weeklySections.map((section) => (
                      <button
                        key={section.id}
                        onClick={() => setActiveWeekSection(section.id)}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition ${
                          activeWeekSection === section.id
                            ? "bg-[#30483b] text-white"
                            : "bg-[#eee7da] text-[#59655e] hover:bg-[#e0d6c5]"
                        }`}
                      >
                        {section.id.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Slider */}
        {featuredStories.length > 0 && (
          <section className="px-6 py-24 sm:py-28">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
                    Featured Insights
                  </p>

                  <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl">
                    WHAT WE&apos;VE BEEN
                    <br />
                    TALKING ABOUT.
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showPreviousFeatured}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9d0c2] text-[#30483b] transition hover:bg-[#eee7da]"
                    aria-label="Previous story"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <span className="px-2 text-xs text-[#8a8c83]">
                    {String(featuredIndex + 1).padStart(2, "0")} /{" "}
                    {String(featuredStories.length).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    onClick={showNextFeatured}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9d0c2] text-[#30483b] transition hover:bg-[#eee7da]"
                    aria-label="Next story"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <article className="mt-14 overflow-hidden rounded-[2rem] bg-white shadow-sm">
                <div className="grid min-h-[30rem] lg:grid-cols-[0.85fr_1.15fr]">
                  <div className="flex flex-col items-center justify-center bg-[#dcd4c5] p-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#30483b] text-white shadow-md">
                      <BookOpen size={30} strokeWidth={1.5} />
                    </div>

                    <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                      Bria&apos;s Featured Pick
                    </p>

                    <p className="mt-2 text-xs text-[#59655e] max-w-xs">
                      {featuredStories[featuredIndex]?.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between p-8 sm:p-12">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                          {featuredStories[featuredIndex]?.label}
                        </span>

                        <span className="text-[9px] text-[#8a8c83]">
                          {featuredStories[featuredIndex]?.date}
                        </span>
                      </div>

                      <h3 className="mt-6 max-w-2xl font-display text-xl leading-[1.6] tracking-[-0.035em] sm:text-2xl text-[#24352d]">
                        {featuredStories[featuredIndex]?.title}
                      </h3>

                      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#59655e] sm:text-base">
                        {featuredStories[featuredIndex]?.excerpt}
                      </p>

                      {featuredStories[featuredIndex]?.briaTip && (
                        <div className="mt-6 rounded-xl bg-[#faf8f3] p-4 border-l-4 border-[#8a6a45]">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#8a6a45]">
                            Bria&apos;s Tip
                          </p>
                          <p className="mt-1 text-xs text-[#59655e]">
                            {featuredStories[featuredIndex]?.briaTip}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-[#e8e1d6] pt-6">
                      <span className="text-xs text-[#8a8c83]">
                        {featuredStories[featuredIndex]?.readTime}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedArticle(featuredStories[featuredIndex])}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-[#30483b]"
                      >
                        Read full article
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* Filtered Story Feed */}
        <section className="bg-[#eee7da] px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
                  The Den Feed
                </p>

                <h2 className="mt-5 font-display text-2xl leading-[1.5] tracking-[-0.045em] sm:text-3xl">
                  {activeCategory === "All"
                    ? "EVERYTHING FROM BRIA."
                    : activeCategory.toUpperCase()}
                </h2>
              </div>

              <span className="hidden text-xs text-[#8a8c83] sm:block">
                {filteredStories.length} {filteredStories.length === 1 ? "article" : "articles"}
              </span>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => {
                const StoryIcon = story.icon || BookOpen;
                const isLiked = likedArticles[story.id];

                return (
                  <article
                    key={story.id}
                    className="group flex min-h-[26rem] flex-col justify-between rounded-[1.75rem] bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#24352d]/5 sm:p-8"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee7da] text-[#30483b]">
                          <StoryIcon size={18} strokeWidth={1.6} />
                        </div>

                        <span className="text-right text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a6a45]">
                          {story.label}
                        </span>
                      </div>

                      <div className="mt-6">
                        <h3 className="font-display text-base leading-[1.6] tracking-[-0.025em] text-[#24352d]">
                          {story.title}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-[#59655e]">
                          {story.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 border-t border-[#e8e1d6] pt-5">
                      <div className="flex items-center justify-between text-[10px] text-[#8a8c83]">
                        <span>{story.date}</span>
                        <span>{story.readTime}</span>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => toggleLike(story.id)}
                          className={`flex items-center gap-1.5 text-xs font-semibold transition ${
                            isLiked ? "text-red-500" : "text-[#59655e] hover:text-red-500"
                          }`}
                        >
                          <Heart size={14} fill={isLiked ? "currentColor" : "none"} />
                          <span>{story.likes + (isLiked ? 1 : 0)}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedArticle(story)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30483b] hover:underline"
                        >
                          Read Article
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredStories.length === 0 && (
              <div className="mt-10 rounded-[2rem] bg-[#f8f4ec] p-12 text-center">
                <p className="font-display text-sm text-[#30483b]">NO ARTICLES FOUND.</p>
                <p className="mt-3 text-sm text-[#59655e]">
                  Try adjusting your search query or selecting a different category tab.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Interactive Article Modal Reader */}
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#f8f4ec] p-6 text-[#24352d] shadow-2xl sm:p-10">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-[#eee7da] text-[#30483b] transition hover:bg-[#30483b] hover:text-white"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                <Tag size={13} />
                <span>{selectedArticle.category}</span>
                <span>•</span>
                <span>{selectedArticle.date}</span>
              </div>

              <h2 className="mt-5 font-display text-2xl leading-[1.4] tracking-[-0.04em] sm:text-3xl text-[#30483b]">
                {selectedArticle.title}
              </h2>

              <p className="mt-3 text-base italic text-[#59655e]">
                {selectedArticle.subtitle}
              </p>

              <div className="mt-6 flex items-center gap-3 border-y border-[#ddd5c8] py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#30483b] text-sm font-bold text-white">
                  B
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#30483b]">Written by Bria</p>
                  <p className="text-[10px] text-[#8a8c83]">The Beaver Den Content Creator &amp; Planner</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 text-sm leading-8 text-[#48544d] sm:text-base">
                {selectedArticle.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {selectedArticle.briaTip && (
                <div className="mt-8 rounded-2xl bg-[#eee7da] p-6 border-l-4 border-[#8a6a45]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8a6a45]">
                    Bria&apos;s Pro-Tip
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#30483b]">
                    {selectedArticle.briaTip}
                  </p>
                </div>
              )}

              <div className="mt-10 flex items-center justify-between border-t border-[#ddd5c8] pt-6">
                <button
                  type="button"
                  onClick={() => toggleLike(selectedArticle.id)}
                  className="flex items-center gap-2 text-xs font-semibold text-[#8a6a45]"
                >
                  <Heart
                    size={16}
                    fill={likedArticles[selectedArticle.id] ? "currentColor" : "none"}
                  />
                  <span>
                    {selectedArticle.likes + (likedArticles[selectedArticle.id] ? 1 : 0)} Likes
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="rounded-xl bg-[#30483b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#24352d]"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Finds Connection */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#30483b] text-white">
                  <Tag size={18} />
                </div>

                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
                  From the Journal to Finds
                </p>

                <h2 className="mt-5 font-display text-2xl leading-[1.6] tracking-[-0.045em] sm:text-3xl">
                  THINGS WE&apos;RE
                  <br />
                  ACTUALLY USING.
                </h2>

                <p className="mt-6 max-w-md text-sm leading-7 text-[#59655e]">
                  Every article I write leads naturally into the products, books, and household
                  organization tools that keep our family running smoothly.
                </p>

                <Link
                  href="/finds"
                  className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#30483b]"
                >
                  Explore Den Finds
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {findsPreview.map((find) => (
                  <article
                    key={find.name}
                    className="rounded-[1.5rem] border border-[#e3dccf] bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                      {find.category}
                    </p>

                    <h3 className="mt-4 text-sm font-semibold leading-6 text-[#30483b]">
                      {find.name}
                    </h3>

                    <p className="mt-3 text-xs leading-6 text-[#59655e]">
                      {find.description}
                    </p>

                    <Link
                      href="/finds"
                      className="mt-5 inline-block text-xs font-semibold text-[#30483b] hover:underline"
                    >
                      See the find →
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="bg-[#30483b] px-6 py-24 text-white sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_0.75fr] lg:items-center lg:gap-24">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d9c7a9] sm:text-xs">
                Take the Den with you
              </p>

              <h2 className="mt-5 max-w-2xl font-display text-2xl leading-[1.55] tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                THE WEEKLY
                <br />
                DEN.
              </h2>

              <p className="mt-7 max-w-xl text-base leading-8 text-white/70">
                What we did, what we&apos;re loving, what we&apos;re learning, and the
                occasional homeschool secret Bria thinks you should know about.
              </p>
            </div>

            <div className="rounded-[2rem] bg-[#f8f4ec] p-7 text-[#24352d] sm:p-9">
              <Tag size={20} className="text-[#8a6a45]" />

              <h3 className="mt-5 font-display text-base leading-[1.7] tracking-[-0.025em]">
                JOIN THE WEEKLY DEN
              </h3>

              {!subscribed ? (
                <>
                  <p className="mt-3 text-sm leading-6 text-[#59655e]">
                    One useful email from Bria every Sunday. No clutter.
                  </p>

                  <form onSubmit={handleSubscribe} className="mt-6 space-y-3">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Your email address"
                      className="w-full rounded-xl border border-[#ddd5c8] bg-white px-4 py-3.5 text-sm text-[#24352d] outline-none transition focus:border-[#30483b] focus:ring-2 focus:ring-[#30483b]/10"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#24382d] disabled:opacity-50"
                    >
                      {submitting ? "Joining..." : "Join the Den"}
                      <ArrowRight size={16} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="mt-6 rounded-2xl bg-[#eee7da] p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#30483b] text-white">
                    <Check size={17} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#30483b]">
                    You&apos;re on the list.
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#59655e]">
                    We&apos;ll save the good stuff for you in your inbox!
                  </p>
                </div>
              )}

              <p className="mt-4 text-[10px] leading-5 text-[#8a8c83]">
                You can unsubscribe anytime.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45]">
              More from The Beaver Den
            </p>

            <h2 className="mt-5 font-display text-2xl leading-[1.55] tracking-[-0.045em] sm:text-3xl">
              THERE&apos;S MORE
              <br />
              INSIDE THE DEN.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#59655e]">
              Explore the homeschool side of The Beaver Den and see how Bria builds
              personalized blueprints for families.
            </p>

            <Link
              href="/homeschool/start-here"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-[#30483b] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d]"
            >
              Start Your Homeschool Assessment
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
