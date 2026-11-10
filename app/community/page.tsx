"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Heart,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Users,
  Tag,
} from "lucide-react";
import Header from "@/components/site/Header";

type Category = "All" | "Curriculum" | "Rhythms" | "Encouragement" | "Local Groups";

interface Post {
  id: string;
  author: string;
  familyRole: string;
  title: string;
  category: Category;
  content: string;
  likes: number;
  repliesCount: number;
  date: string;
}

const initialPosts: Post[] = [
  {
    id: "1",
    author: "Sarah M.",
    familyRole: "Homeschooling 3 Kids (Ages 4, 7, 10)",
    title: "How do you handle morning basket time with wildly different age groups?",
    category: "Rhythms",
    content:
      "I love the idea of starting our day together on the rug with poetry and read-alouds, but my 4yo gets restless after 5 minutes while my 10yo wants deeper discussion. Any tips for keeping everyone engaged without losing my sanity?",
    likes: 18,
    repliesCount: 7,
    date: "2 hours ago",
  },
  {
    id: "2",
    author: "Bria Lee",
    familyRole: "The Beaver Den Founder",
    title: "Reminder: Perfection is not the metric for a successful homeschool week",
    category: "Encouragement",
    content:
      "If you only completed 60% of what was in your planner this week, take a deep breath. Your children are absorbing how you respond to friction more than they are absorbing worksheet problems. Be gentle with yourselves today!",
    likes: 45,
    repliesCount: 12,
    date: "1 day ago",
  },
  {
    id: "3",
    author: "Rachel K.",
    familyRole: "Homeschooling 2 Kids (Ages 6, 8)",
    title: "Favorite hands-on science curriculum for tactile learners?",
    category: "Curriculum",
    content:
      "My 8yo shuts down when reading heavy textbooks. We're looking for something field-based, experiment-heavy, and living-book centered for physics/chemistry next semester.",
    likes: 12,
    repliesCount: 5,
    date: "2 days ago",
  },
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("Curriculum");
  const [newContent, setNewContent] = useState("");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const filteredPosts =
    activeCategory === "All"
      ? posts
      : posts.filter((p) => p.category === activeCategory);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPostObj: Post = {
      id: Date.now().toString(),
      author: "You (Homeschool Parent)",
      familyRole: "Den Family Member",
      title: newTitle,
      category: newCategory,
      content: newContent,
      likes: 0,
      repliesCount: 0,
      date: "Just now",
    };

    setPosts([newPostObj, ...posts]);
    setNewTitle("");
    setNewContent("");
    setShowNewPostModal(false);
  };

  const toggleLike = (id: string) => {
    setLikedPosts((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <Header />
      <main className="bg-[#f8f4ec] text-[#24352d] min-h-screen px-6 py-12">
        <div className="mx-auto max-w-5xl space-y-8">
          {/* Hero Section */}
          <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee7da] px-3.5 py-1.5 text-xs font-semibold text-[#8a6a45]">
                <Users size={14} /> Den Parent Community
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#24352d] sm:text-4xl">
                Community Workspace &amp; Forum
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#756d63]">
                Connect with fellow homeschool families, ask curriculum questions, share daily victories, and find encouragement.
              </p>
            </div>

            <button
              onClick={() => setShowNewPostModal(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#30483b] px-6 py-3.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#24352d]"
            >
              <Plus size={16} /> Start a Discussion
            </button>
          </section>

          {/* Category Filter Tabs */}
          <section className="flex items-center gap-2 overflow-x-auto pb-2">
            {(["All", "Curriculum", "Rhythms", "Encouragement", "Local Groups"] as Category[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-[#30483b] text-white shadow-sm"
                    : "border border-[#ddd5c8] bg-white text-[#59655e] hover:border-[#8a6a45]"
                }`}
              >
                {cat}
              </button>
            ))}
          </section>

          {/* Discussion Feed */}
          <section className="space-y-4">
            {filteredPosts.map((post) => {
              const isLiked = likedPosts[post.id];

              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm transition hover:shadow-md space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eee7da] font-bold text-[#30483b] text-xs">
                        {post.author[0]}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#24352d]">{post.author}</p>
                        <p className="text-[11px] text-[#756d63]">{post.familyRole}</p>
                      </div>
                    </div>

                    <span className="rounded-full bg-[#f8f4ec] px-3 py-1 text-[10px] font-semibold text-[#8a6a45] border border-[#ddd5c8]">
                      {post.category}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-bold text-base text-[#30483b]">{post.title}</h2>
                    <p className="mt-2 text-xs leading-6 text-[#59655e]">{post.content}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#eee8de] pt-4 text-xs text-[#756d63]">
                    <span>{post.date}</span>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleLike(post.id)}
                        className={`flex items-center gap-1.5 transition ${
                          isLiked ? "text-red-500 font-bold" : "hover:text-red-500"
                        }`}
                      >
                        <Heart size={14} fill={isLiked ? "currentColor" : "none"} />
                        <span>{post.likes + (isLiked ? 1 : 0)}</span>
                      </button>

                      <button className="flex items-center gap-1.5 hover:text-[#30483b]">
                        <MessageSquare size={14} />
                        <span>{post.repliesCount} Replies</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* New Discussion Modal */}
          {showNewPostModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
              <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl space-y-6">
                <h2 className="font-bold text-lg text-[#30483b]">Start a Community Discussion</h2>

                <form onSubmit={handleCreatePost} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-[#8a6a45] mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as Category)}
                      className="w-full rounded-xl border border-[#ddd5c8] p-3 outline-none focus:border-[#30483b]"
                    >
                      <option value="Curriculum">Curriculum</option>
                      <option value="Rhythms">Rhythms</option>
                      <option value="Encouragement">Encouragement</option>
                      <option value="Local Groups">Local Groups</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#8a6a45] mb-1">Title / Question</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. How do you structure math review on Fridays?"
                      className="w-full rounded-xl border border-[#ddd5c8] p-3 outline-none focus:border-[#30483b]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#8a6a45] mb-1">Discussion Details</label>
                    <textarea
                      required
                      rows={4}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Share background, age of your kids, or specific questions..."
                      className="w-full rounded-xl border border-[#ddd5c8] p-3 outline-none focus:border-[#30483b]"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewPostModal(false)}
                      className="rounded-xl border border-[#ddd5c8] px-5 py-2.5 font-semibold text-[#59655e] hover:bg-[#f8f4ec]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#30483b] px-5 py-2.5 font-semibold text-white hover:bg-[#24352d]"
                    >
                      Post Discussion
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}