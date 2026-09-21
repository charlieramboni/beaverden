"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Heart,
  Home,
  Search,
  Sparkles,
  Star,
  Tag,
  X,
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

type Story = {
  id: string | number;
  category: Category;
  label: string;
  title: string;
  excerpt: string;
  content?: string;
  date: string;
  readTime: string;
  featured: boolean;
  icon?: any;
  likes?: number;
};

const initialStories: Story[] = [
  {
    id: 1,
    category: "This Week",
    label: "THIS WEEK IN THE DEN",
    title: "What We Actually Did This Week",
    excerpt:
      "The real version of the week — what we learned, what we skipped, what worked, and what we're taking into next week.",
    content:
      "This week was full of surprises. We started with high hopes for our history unit, but pivots were made when the weather called us outside. Homeschooling is all about flexibility and recognizing when hands-on learning outside beats a scheduled worksheet every single time.",
    date: "August 24, 2026",
    readTime: "6 min read",
    featured: true,
    icon: CalendarDays,
    likes: 14,
  },
  {
    id: 2,
    category: "Beauty + Self-Care",
    label: "BEAUTY + SELF-CARE",
    title: "The Little Things That Make Me Feel Put Together",
    excerpt:
      "The makeup, self-care routines, and everyday things that have actually been getting used instead of sitting in a drawer.",
    content:
      "As a homeschool mom, mornings can be chaotic. Finding 5 minutes for a clean tinted moisturizer, cream blush, and a hydrating lip oil makes a world of difference in starting the day feeling grounded.",
    date: "August 21, 2026",
    readTime: "5 min read",
    featured: true,
    icon: Sparkles,
    likes: 22,
  },
  {
    id: 3,
    category: "Home",
    label: "HOME + ORGANIZATION",
    title: "Making the House Work a Little Better",
    excerpt:
      "A few simple changes, household finds, and organization ideas that have made everyday family life easier.",
    content:
      "We instituted a end-of-day basket system where each child carries their basket around the living room to collect misplaced books and supplies before dinner.",
    date: "August 18, 2026",
    readTime: "4 min read",
    featured: false,
    icon: Home,
    likes: 9,
  },
];

export default function JournalPage() {
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [activeWeekSection, setActiveWeekSection] = useState("learned");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  // Fetch live articles from Supabase journal_posts
  useEffect(() => {
    async function loadJournalPosts() {
      try {
        const supabase = createClient();
        const { data: dbPosts, error } = await supabase
          .from("journal_posts")
          .select("*")
          .eq("published", true)
          .order("published_at", { ascending: false });

        if (!error && dbPosts && dbPosts.length > 0) {
          const mappedPosts: Story[] = dbPosts.map((post) => ({
            id: post.id,
            category: post.category as Category,
            label: post.label || post.category.toUpperCase(),
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            date: new Date(post.published_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }),
            readTime: post.read_time || "5 min read",
            featured: post.featured || false,
            icon: BookOpen,
            likes: 0,
          }));

          setStories((prev) => [...mappedPosts, ...prev]);
        }
      } catch (err) {
        console.error("Failed to load live journal posts:", err);
      }
    }
    loadJournalPosts();
  }, []);

  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      const matchesCategory =
        activeCategory === "All" || story.category === activeCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, stories]);

  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setSubscribed(true);
    } catch (err) {
      console.error("Newsletter submission error:", err);
    }
  };

  return (
    <>
      <Header />
      <main className="bg-[#f8f4ec] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <div className="relative mx-auto max-w-7xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a6a45] sm:text-xs">
              The Beaver Den Journal
            </p>
            <h1 className="mt-6 font-display text-4xl leading-[1.45] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              BRIA'S CORNER <br />
              <span className="text-[#8a6a45]">IN THE DEN.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#59655e] sm:text-lg">
              Homeschool planning, family life, self-care, home organization, and all the ideas we're putting to the test.
            </p>
          </div>
        </section>

        {/* Category Filter Bar */}
        <section className="sticky top-[76px] z-40 border-y border-black/5 bg-[#f8f4ec]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-6">
            <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    activeCategory === cat
                      ? "bg-[#30483b] text-white shadow-sm"
                      : "text-[#59655e] hover:bg-[#eee7da] hover:text-[#30483b]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#59655e] hover:bg-[#eee7da]"
            >
              <Search size={16} />
            </button>
          </div>

          {searchOpen && (
            <div className="border-t border-black/5 px-6 pb-4 pt-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by topic..."
                className="w-full rounded-xl border border-[#ddd5c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#30483b]"
              />
            </div>
          )}
        </section>

        {/* Article Grid Feed */}
        <section className="px-6 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => (
                <article
                  key={story.id}
                  onClick={() => setSelectedStory(story)}
                  className="group cursor-pointer rounded-[1.75rem] border border-[#e3dccf] bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-xl sm:p-8"
                >
                  <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a6a45]">
                    {story.label}
                  </span>
                  <h3 className="mt-4 font-display text-base leading-[1.75] text-[#30483b]">
                    {story.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#59655e] line-clamp-3">
                    {story.excerpt}
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#eee7da] pt-4 text-xs text-[#8a8c83]">
                    <span>{story.date}</span>
                    <span className="font-semibold text-[#30483b]">Read Article →</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Modal for Reading Full Article */}
        {selectedStory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
            <div className="relative max-h-[85vh] max-w-2xl overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
              <button
                onClick={() => setSelectedStory(null)}
                className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-[#eee7da] text-[#30483b]"
              >
                <X size={18} />
              </button>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                {selectedStory.label}
              </span>
              <h2 className="mt-3 font-display text-2xl leading-tight text-[#30483b]">
                {selectedStory.title}
              </h2>
              <p className="mt-2 text-xs text-[#8a8c83]">{selectedStory.date} · {selectedStory.readTime}</p>
              <div className="mt-6 space-y-4 text-sm leading-8 text-[#59655e]">
                {selectedStory.content || selectedStory.excerpt}
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}