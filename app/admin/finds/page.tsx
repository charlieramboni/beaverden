"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, ExternalLink, Loader2, Plus, Save, ShoppingBag, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Find = {
  id: string;
  pillar: string;
  eyebrow: string | null;
  title: string;
  price: string | null;
  rating: number | null;
  description: string | null;
  amazon_url: string;
  badge: string | null;
  published: boolean;
  created_at: string;
};

const PILLARS = ["Bria's Picks", "Home", "School Org", "Lexx's Picks"];

const EMPTY: Partial<Find> = {
  pillar: "Bria's Picks",
  eyebrow: "",
  title: "",
  price: "",
  rating: 5,
  description: "",
  amazon_url: "",
  badge: "",
  published: true,
};

export default function AdminFindsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [finds, setFinds] = useState<Find[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<Find> | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function fetchFinds() {
    setLoading(true);
    const { data, error } = await supabase
      .from("finds")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching finds:", error);
      setMessage({
        type: "error",
        text: "Could not load Finds. Make sure the finds table SQL has been run.",
      });
    } else {
      setFinds(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchFinds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title?.trim() || !editing?.amazon_url?.trim()) return;

    if (!/^https?:\/\//i.test(editing.amazon_url.trim())) {
      setMessage({ type: "error", text: "The product link must start with https://" });
      return;
    }

    setSaving(true);
    setMessage(null);

    const row = {
      pillar: editing.pillar || "Bria's Picks",
      eyebrow: editing.eyebrow?.trim() || null,
      title: editing.title.trim(),
      price: editing.price?.trim() || null,
      rating: editing.rating ?? 5,
      description: editing.description?.trim() || null,
      amazon_url: editing.amazon_url.trim(),
      badge: editing.badge?.trim() || null,
      published: editing.published ?? true,
      updated_at: new Date().toISOString(),
    };

    const { error } = editing.id
      ? await supabase.from("finds").update(row).eq("id", editing.id)
      : await supabase.from("finds").insert(row);

    if (error) {
      setMessage({ type: "error", text: error.message || "Failed to save." });
    } else {
      setMessage({ type: "success", text: editing.id ? "Find updated." : "Find added." });
      setEditing(null);
      fetchFinds();
    }
    setSaving(false);
  }

  async function togglePublished(item: Find) {
    const { error } = await supabase
      .from("finds")
      .update({ published: !item.published, updated_at: new Date().toISOString() })
      .eq("id", item.id);
    if (error) {
      setMessage({ type: "error", text: "Failed to update." });
    } else {
      fetchFinds();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this find? This cannot be undone.")) return;
    const { error } = await supabase.from("finds").delete().eq("id", id);
    if (error) {
      setMessage({ type: "error", text: "Failed to delete." });
    } else {
      setMessage({ type: "success", text: "Find deleted." });
      fetchFinds();
    }
  }

  const inputClass =
    "w-full rounded-xl border border-den-border bg-den-paper p-3 text-sm outline-none focus:border-den-forest";

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
      <div className="mx-auto max-w-6xl space-y-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-den-forest hover:underline"
        >
          <ArrowLeft size={16} /> Back to Admin Dashboard
        </Link>

        <div className="flex flex-col gap-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-terracotta/10 px-3 py-1 text-xs font-bold text-den-terracotta">
              <ShoppingBag size={14} /> Den Finds
            </span>
            <h1 className="mt-3 font-display text-xl font-bold text-den-forest sm:text-2xl">
              Manage Finds
            </h1>
            <p className="mt-2 text-sm text-den-muted">
              Add Amazon affiliate products. Published items appear on the public Finds page.
            </p>
          </div>

          <button
            onClick={() => setEditing({ ...EMPTY })}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-den-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-den-dark"
          >
            <Plus size={16} /> Add a Find
          </button>
        </div>

        {message && (
          <div
            className={`rounded-2xl border p-4 text-sm font-medium ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {editing && (
          <section className="space-y-6 rounded-3xl border border-den-border bg-white p-8 shadow-md">
            <h2 className="text-lg font-bold text-den-forest">
              {editing.id ? "Edit Find" : "Add a New Find"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-bold text-den-forest">
                    Product name
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title || ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="e.g. Magnetic Daily Schedule Board"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-den-forest">Section</label>
                  <select
                    value={editing.pillar || "Bria's Picks"}
                    onChange={(e) => setEditing({ ...editing, pillar: e.target.value })}
                    className={inputClass}
                  >
                    {PILLARS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-den-forest">
                  Amazon affiliate link
                </label>
                <input
                  type="url"
                  required
                  value={editing.amazon_url || ""}
                  onChange={(e) => setEditing({ ...editing, amazon_url: e.target.value })}
                  placeholder="https://www.amazon.com/dp/..."
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-bold text-den-forest">Price</label>
                  <input
                    type="text"
                    value={editing.price || ""}
                    onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                    placeholder="$24.99"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-den-forest">
                    Category label
                  </label>
                  <input
                    type="text"
                    value={editing.eyebrow || ""}
                    onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
                    placeholder="SCHOOL ORGANIZATION"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-den-forest">
                    Badge (optional)
                  </label>
                  <input
                    type="text"
                    value={editing.badge || ""}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    placeholder="Bria's Top Pick"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-den-forest">
                  Why you love it
                </label>
                <textarea
                  rows={3}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="A short, honest description..."
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-bold text-den-forest">Rating</label>
                  <select
                    value={editing.rating ?? 5}
                    onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                    className="rounded-xl border border-den-border bg-den-paper p-2 text-sm outline-none"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "star" : "stars"}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={editing.published ?? true}
                    onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#30483b]"
                  />
                  Published (visible on the Finds page)
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-den-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-den-border px-5 py-2.5 text-sm font-bold text-den-muted hover:bg-den-paper"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-den-forest px-6 py-2.5 text-sm font-bold text-white hover:bg-den-dark disabled:opacity-50"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  Save Find
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="space-y-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <h2 className="text-base font-bold text-den-forest">All Finds ({finds.length})</h2>

          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-den-forest" />
            </div>
          ) : finds.length > 0 ? (
            <div className="space-y-3">
              {finds.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-den-border bg-den-paper p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-den-forest">{item.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          item.published
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {item.published ? "Live" : "Hidden"}
                      </span>
                    </div>
                    <p className="text-sm text-den-muted">
                      {item.pillar}
                      {item.price ? ` · ${item.price}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <a
                      href={item.amazon_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-den-border bg-white px-3 py-1.5 text-sm font-bold text-den-muted hover:bg-den-paper"
                    >
                      <ExternalLink size={13} /> Test link
                    </a>
                    <button
                      onClick={() => togglePublished(item)}
                      className="rounded-xl border border-den-border bg-white px-3 py-1.5 text-sm font-bold text-den-muted hover:bg-den-paper"
                    >
                      {item.published ? "Hide" : "Publish"}
                    </button>
                    <button
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-den-border bg-white px-3 py-1.5 text-sm font-bold text-den-forest hover:bg-den-paper"
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-bold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-6 text-center text-sm italic text-den-muted">
              No finds yet. Click &quot;Add a Find&quot; to add your first product.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}