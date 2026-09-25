"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  Heart,
  Lightbulb,
  MessageCircle,
  Send,
  Star,
  Users,
} from "lucide-react";
import Header from "@/components/site/Header";
import { createClient } from "@/lib/supabase/client";

type CommunitySection = "chat" | "recommendations" | "whiteboard";
type TopicCategory = "All" | "Homeschool" | "Curriculum" | "Products" | "Ideas" | "Home";

const categories: TopicCategory[] = [
  "All",
  "Homeschool",
  "Curriculum",
  "Products",
  "Ideas",
  "Home",
];

type Post = {
  id: string;
  category: TopicCategory;
  title: string;
  content: string;
  author: string;
  initials: string;
  replies: number;
  time: string;
};

type Recommendation = {
  id: string;
  category: string;
  title: string;
  description: string;
  author: string;
  rating: number;
  likes: number;
};

type WhiteboardIdea = {
  id: string;
  title: string;
  content: string;
  author: string;
};

const initialPosts: Post[] = [
  {
    id: "1",
    category: "Homeschool",
    title: "What are you doing for science this year?",
    content: "Looking for hands-on ideas for early elementary that aren't super messy!",
    author: "Megan",
    initials: "M",
    replies: 18,
    time: "12 min ago",
  },
  {
    id: "2",
    category: "Curriculum",
    title: "We switched curriculum and it changed everything",
    content: "Giving kids more choice in reading order made mornings so much smoother.",
    author: "Sarah",
    initials: "S",
    replies: 27,
    time: "34 min ago",
  },
  {
    id: "3",
    category: "Products",
    title: "Best storage ideas for all the homeschool stuff?",
    content: "Our dining room table is currently covered in books. Help!",
    author: "Kayla",
    initials: "K",
    replies: 11,
    time: "1 hr ago",
  },
];

const initialRecommendations: Recommendation[] = [
  {
    id: "1",
    category: "Curriculum",
    title: "Story of the World Vol. 1",
    description: "Great narrative history for early elementary. Audio version is fantastic for car rides.",
    author: "Bria",
    rating: 5,
    likes: 34,
  },
  {
    id: "2",
    category: "Supplies",
    title: "Modular Rolling Storage Cart",
    description: "Keeps each child's daily curriculum organized in separate bins.",
    author: "Megan",
    rating: 5,
    likes: 19,
  },
];

const initialWhiteboardIdeas: WhiteboardIdea[] = [
  {
    id: "1",
    title: "Friday Nature Walks + Sketching",
    content: "Bring outdoor watercolors and sketchbooks every Friday afternoon.",
    author: "Bria",
  },
  {
    id: "2",
    title: "Independent Audio Book Station",
    content: "Set up headphones and Yoto player for quiet rest time reading.",
    author: "Sarah",
  },
];

export default function CommunityPage() {
  const [activeSection, setActiveSection] = useState<CommunitySection>("chat");
  const [activeCategory, setActiveCategory] = useState<TopicCategory>("All");
  
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [recommendations] = useState<Recommendation[]>(initialRecommendations);
  const [whiteboardIdeas] = useState<WhiteboardIdea[]>(initialWhiteboardIdeas);

  const [messageTitle, setMessageTitle] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [likedRecommendations, setLikedRecommendations] = useState<string[]>([]);

  useEffect(() => {
    async function loadCommunityData() {
      try {
        const supabase = createClient();
        
        const { data: dbPosts } = await supabase
          .from("community_posts")
          .select("id, category, title, content, created_at, profiles(full_name, first_name)")
          .order("created_at", { ascending: false });

        if (dbPosts && dbPosts.length > 0) {
          const mappedPosts: Post[] = dbPosts.map((p: any) => {
            const authorName = p.profiles?.first_name || p.profiles?.full_name || "Member";
            return {
              id: p.id,
              category: p.category as TopicCategory,
              title: p.title,
              content: p.content || "",
              author: authorName,
              initials: authorName.charAt(0).toUpperCase(),
              replies: 0,
              time: new Date(p.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            };
          });
          setPosts((prev) => [...mappedPosts, ...prev]);
        }
      } catch (err) {
        console.error("Error fetching community data:", err);
      }
    }
    loadCommunityData();
  }, []);

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [activeCategory, posts]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageTitle.trim()) return;

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert("Please sign in to post to the Community.");
        return;
      }

      const { data: newPost, error } = await supabase
        .from("community_posts")
        .insert({
          author_id: user.id,
          category: activeCategory === "All" ? "Homeschool" : activeCategory,
          title: messageTitle,
          content: messageContent,
        })
        .select("id, category, title, content, created_at")
        .single();

      if (!error && newPost) {
        const freshPost: Post = {
          id: newPost.id,
          category: newPost.category as TopicCategory,
          title: newPost.title,
          content: newPost.content || "",
          author: "You",
          initials: "Y",
          replies: 0,
          time: "Just now",
        };
        setPosts((prev) => [freshPost, ...prev]);
        setMessageTitle("");
        setMessageContent("");
      }
    } catch (err) {
      console.error("Failed to insert post:", err);
    }
  };

  const toggleLike = (id: string) => {
    setLikedRecommendations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-16 sm:pb-20 sm:pt-24">
          <div className="relative mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A0522D] text-[#FFD700]">
                  <Users size={18} />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#A0522D] sm:text-xs">
                  The Beaver Den Community
                </p>
              </div>

              <h1 className="mt-6 font-display text-4xl leading-[1.35] tracking-tight text-[#A0522D] sm:text-5xl lg:text-6xl">
                FIGURE IT OUT <br />
                <span className="text-[#A0522D]/80">TOGETHER.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-[#A0522D]/80 sm:text-lg">
                A place for homeschool families to talk, trade ideas, share what works, and ask real questions.
              </p>
            </div>
          </div>
        </section>

        {/* Tab Navigation */}
        <section className="sticky top-[73px] z-40 border-y border-[#E8DCC4] bg-[#FDF5E6]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 py-3">
            <button
              onClick={() => setActiveSection("chat")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                activeSection === "chat"
                  ? "bg-[#A0522D] text-white"
                  : "bg-white text-[#A0522D] border border-[#E8DCC4] hover:bg-[#A7C7E7]/20"
              }`}
            >
              <MessageCircle size={15} /> Community Chat
            </button>
            <button
              onClick={() => setActiveSection("recommendations")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                activeSection === "recommendations"
                  ? "bg-[#A0522D] text-white"
                  : "bg-white text-[#A0522D] border border-[#E8DCC4] hover:bg-[#A7C7E7]/20"
              }`}
            >
              <Star size={15} /> Recommendations
            </button>
            <button
              onClick={() => setActiveSection("whiteboard")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                activeSection === "whiteboard"
                  ? "bg-[#A0522D] text-white"
                  : "bg-white text-[#A0522D] border border-[#E8DCC4] hover:bg-[#A7C7E7]/20"
              }`}
            >
              <Lightbulb size={15} /> Community Whiteboard
            </button>
          </div>
        </section>

        {/* 1. COMMUNITY CHAT */}
        {activeSection === "chat" && (
          <section className="px-6 py-12 sm:py-16">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
                <div>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-bold text-[#A0522D]">Discussions</h2>
                    <div className="flex gap-2 overflow-x-auto">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                            activeCategory === cat
                              ? "bg-[#A0522D] text-white"
                              : "bg-white text-[#A0522D] border border-[#E8DCC4]"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Post Form */}
                  <form onSubmit={handleCreatePost} className="mt-8 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-[#A0522D]">Start a Discussion</h3>
                    <input
                      type="text"
                      required
                      placeholder="Discussion topic or question..."
                      value={messageTitle}
                      onChange={(e) => setMessageTitle(e.target.value)}
                      className="mt-3 w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
                    />
                    <textarea
                      placeholder="Add details..."
                      rows={2}
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      className="mt-3 w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
                    />
                    <div className="mt-4 flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#A0522D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#844223]"
                      >
                        Post Discussion <Send size={13} />
                      </button>
                    </div>
                  </form>

                  {/* Posts List */}
                  <div className="mt-6 space-y-4">
                    {filteredPosts.map((post) => (
                      <div key={post.id} className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#A0522D] uppercase tracking-wider">{post.category}</span>
                          <span className="text-[#A0522D]/60">{post.time}</span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-[#A0522D]">{post.title}</h3>
                        {post.content && <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">{post.content}</p>}
                        <div className="mt-4 border-t border-[#E8DCC4] pt-3 text-xs text-[#A0522D]/70">
                          Posted by <span className="font-bold text-[#A0522D]">{post.author}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <aside>
                  <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-[#A0522D]">THE DEN COMMUNITY</h3>
                    <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">
                      Ask questions, share real-life homeschool moments, and connect with other families.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        )}

        {/* 2. RECOMMENDATIONS */}
        {activeSection === "recommendations" && (
          <section className="px-6 py-12 sm:py-16">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold text-[#A0522D]">Community Recommendations</h2>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
                    <span className="text-[10px] font-bold text-[#A0522D] uppercase tracking-wider">{rec.category}</span>
                    <h3 className="mt-2 text-base font-bold text-[#A0522D]">{rec.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">{rec.description}</p>
                    <div className="mt-6 flex items-center justify-between border-t border-[#E8DCC4] pt-4 text-xs text-[#A0522D]/70">
                      <span>By {rec.author}</span>
                      <button onClick={() => toggleLike(rec.id)} className="flex items-center gap-1 font-bold text-[#A0522D]">
                        <Heart size={14} fill={likedRecommendations.includes(rec.id) ? "currentColor" : "none"} />
                        {rec.likes + (likedRecommendations.includes(rec.id) ? 1 : 0)}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. WHITEBOARD */}
        {activeSection === "whiteboard" && (
          <section className="px-6 py-12 sm:py-16">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold text-[#A0522D]">Community Whiteboard</h2>
              <p className="mt-1 text-xs text-[#A0522D]/80">A shared board for homeschool ideas, routines, and inspirations.</p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {whiteboardIdeas.map((idea) => (
                  <div key={idea.id} className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
                    <span className="text-[10px] font-bold text-[#A0522D] uppercase tracking-wider">Idea</span>
                    <h3 className="mt-2 text-base font-bold text-[#A0522D]">{idea.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-[#A0522D]/80">{idea.content}</p>
                    <p className="mt-4 text-xs font-bold text-[#A0522D]/70">— {idea.author}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
