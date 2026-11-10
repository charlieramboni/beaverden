
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Save,
  Trash2,
  Edit3,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  label: string;
  slug: string;
  content: string;
  bria_tip: string | null;
  read_time: string | null;
  published: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

type ArticleForm = Partial<Article>;

export default function AdminJournalPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticleForm | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);

    const supabase = createClient();

    const { data, error } = await supabase
      .from("journal_posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching journal posts:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });

      setMessage({
        type: "error",
        text: `Could not load journal articles: ${error.message}`,
      });
    } else {
      setArticles((data || []) as Article[]);
    }

    setLoading(false);
  };

  const makeSlug = (title: string) => {
    return (
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Date.now().toString(36)
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingArticle?.title?.trim() || !editingArticle?.content?.trim()) {
      setMessage({
        type: "error",
        text: "Please enter an article title and body content.",
      });
      return;
    }

    setSaving(true);
    setMessage(null);

    const supabase = createClient();

    const articleData = {
      title: editingArticle.title.trim(),
      excerpt: editingArticle.excerpt || "",
      category: editingArticle.category || "Homeschool",
      label: (editingArticle.category || "Homeschool").toUpperCase(),
      content: editingArticle.content,
      bria_tip: editingArticle.bria_tip || null,
      read_time: editingArticle.read_time || "5 min read",
      published: editingArticle.published ?? true,
      featured: editingArticle.featured ?? false,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingArticle.id) {
        const { error } = await supabase
          .from("journal_posts")
          .update(articleData)
          .eq("id", editingArticle.id);

        if (error) throw error;

        setMessage({
          type: "success",
          text: "Article updated successfully!",
        });
      } else {
        const { error } = await supabase
          .from("journal_posts")
          .insert({
            ...articleData,
            slug: makeSlug(editingArticle.title),
          });

        if (error) throw error;

        setMessage({
          type: "success",
          text: "Article created successfully!",
        });
      }

      setEditingArticle(null);
      await fetchArticles();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save article.";

      setMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;

    const supabase = createClient();

    const { error } = await supabase
      .from("journal_posts")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage({
        type: "error",
        text: error.message || "Failed to delete article.",
      });
    } else {
      setMessage({
        type: "success",
        text: "Article deleted successfully.",
      });

      await fetchArticles();
    }
  };

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d] px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Admin Dashboard
        </Link>

        <div className="flex flex-col gap-4 rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-bold text-[#A0522D]">
              <BookOpen size={14} />
              Den Journal Content Hub
            </span>

            <h1 className="mt-2 font-display text-2xl font-bold text-[#A0522D]">
              Manage Journal Articles &amp; Insights
            </h1>

            <p className="text-xs text-[#59655e]">
              Publish articles, write Bria&apos;s Pro-Tips, and feature weekly
              highlights.
            </p>
          </div>

          <button
            onClick={() => {
              setMessage(null);
              setEditingArticle({
                title: "",
                excerpt: "",
                category: "Homeschool",
                content: "",
                bria_tip: "",
                read_time: "5 min read",
                published: true,
                featured: false,
              });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#804020]"
          >
            <Plus size={16} />
            New Journal Article
          </button>
        </div>

        {message && (
          <div
            className={`rounded-2xl border p-4 text-xs font-medium ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {editingArticle && (
          <section className="space-y-6 rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-md">
            <h2 className="font-display text-lg font-bold text-[#A0522D]">
              {editingArticle.id
                ? "Edit Journal Article"
                : "Create New Journal Article"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#A0522D]">
                    Article Title
                  </label>

                  <input
                    type="text"
                    required
                    value={editingArticle.title || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        title: e.target.value,
                      })
                    }
                    placeholder="e.g. When the Plan Doesn't Fit Your Child"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-[#A0522D]">
                    Category
                  </label>

                  <select
                    value={editingArticle.category || "Homeschool"}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        category: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                  >
                    <option value="This Week">This Week</option>
                    <option value="Homeschool">Homeschool</option>
                    <option value="Beauty + Self-Care">Beauty + Self-Care</option>
                    <option value="Home">Home</option>
                    <option value="Finds">Finds</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#A0522D]">
                  Subtitle / Excerpt
                </label>

                <input
                  type="text"
                  value={editingArticle.excerpt || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      excerpt: e.target.value,
                    })
                  }
                  placeholder="Short summary of the article..."
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#A0522D]">
                  Article Body Content
                </label>

                <textarea
                  required
                  rows={10}
                  value={editingArticle.content || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      content: e.target.value,
                    })
                  }
                  placeholder="Write your story or thoughts here..."
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#A0522D]">
                  Bria&apos;s Pro-Tip (Optional)
                </label>

                <input
                  type="text"
                  value={editingArticle.bria_tip || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      bria_tip: e.target.value,
                    })
                  }
                  placeholder="Actionable takeaway tip for parents..."
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#A0522D]">
                  Estimated Reading Time
                </label>

                <input
                  type="text"
                  value={editingArticle.read_time || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      read_time: e.target.value,
                    })
                  }
                  placeholder="5 min read"
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6]/50 p-3 outline-none focus:border-[#A0522D]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#24352d]">
                  <input
                    type="checkbox"
                    checked={editingArticle.published ?? true}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        published: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded accent-[#A0522D]"
                  />
                  Published Live
                </label>

                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#24352d]">
                  <input
                    type="checkbox"
                    checked={editingArticle.featured ?? false}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        featured: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded accent-[#A0522D]"
                  />
                  Featured Article Banner
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E8DCC4] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="rounded-xl border border-[#E8DCC4] px-5 py-2.5 font-bold text-[#59655e] hover:bg-[#FDF5E6]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#A0522D] px-6 py-2.5 font-bold text-white hover:bg-[#804020] disabled:opacity-50"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <Save size={14} />
                  Save Article
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="space-y-4 rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <h2 className="font-display text-base font-bold text-[#A0522D]">
            Published &amp; Draft Articles
          </h2>

          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-[#A0522D]" />
            </div>
          ) : articles.length > 0 ? (
            <div className="space-y-3">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6]/40 p-4 text-xs shadow-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#A0522D]">
                        {article.title}
                      </span>

                      {article.featured && (
                        <span className="rounded-full bg-[#A0522D]/10 px-2 py-0.5 text-[10px] font-bold text-[#A0522D]">
                          Featured
                        </span>
                      )}

                      {article.published ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">
                          Live
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                          Draft
                        </span>
                      )}
                    </div>

                    <p className="text-[#59655e]">
                      Category:{" "}
                      <span className="font-semibold">{article.category}</span>
                      {" · "}Created:{" "}
                      {new Date(article.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setMessage(null);
                        setEditingArticle(article);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E8DCC4] bg-white px-3 py-1.5 font-bold text-[#A0522D] hover:bg-[#FDF5E6]"
                    >
                      <Edit3 size={13} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(article.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 font-bold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-6 text-center text-xs italic text-[#59655e]">
              No journal articles found in database.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
