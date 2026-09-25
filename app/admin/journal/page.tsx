import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Plus, Trash2, BookOpen } from "lucide-react";

export default async function AdminJournalPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["admin", "staff"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: posts } = await supabase
    .from("journal_posts")
    .select("*")
    .order("created_at", { ascending: false });

  async function addPost(formData: FormData) {
    "use server";
    const supabase = await createClient();

    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "This Week in the Den");
    const excerpt = String(formData.get("excerpt") || "").trim();
    const content = String(formData.get("content") || "").trim();
    const imageUrl = String(formData.get("image_url") || "").trim();

    if (!title || !excerpt || !content) {
      return;
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    await supabase.from("journal_posts").insert({
      title,
      slug,
      category,
      excerpt,
      content,
      image_url: imageUrl || null,
      published: true,
    });

    revalidatePath("/journal");
    revalidatePath("/admin/journal");
    redirect("/admin/journal");
  }

  async function deletePost(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const id = String(formData.get("id"));

    await supabase.from("journal_posts").delete().eq("id", id);

    revalidatePath("/journal");
    revalidatePath("/admin/journal");
    redirect("/admin/journal");
  }

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
      <header className="border-b border-[#E8DCC4] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#A0522D] hover:underline"
          >
            <ArrowLeft size={16} /> Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#A0522D]">Journal Publishing Manager</h1>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div>
            <h2 className="text-xl font-bold text-[#A0522D]">
              Published Journal Entries ({posts?.length || 0})
            </h2>

            {posts && posts.length > 0 ? (
              <div className="mt-6 space-y-4">
                {posts.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-[10px] font-bold uppercase text-[#A0522D]">
                        {item.category}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-[#A0522D]">{item.title}</h3>
                      <p className="mt-1 text-xs text-[#A0522D]/70">{item.excerpt}</p>
                    </div>

                    <form action={deletePost}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        title="Delete article"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-[#E8DCC4] bg-white p-10 text-center text-sm text-[#A0522D]/70">
                No journal entries published yet.
              </div>
            )}
          </div>

          <div>
            <div className="rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                <BookOpen size={22} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#A0522D]">Publish Journal Entry</h2>

              <form action={addPost} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Category</label>
                  <select
                    name="category"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  >
                    <option value="This Week in the Den">This Week in the Den</option>
                    <option value="Homeschool Life">Homeschool Life</option>
                    <option value="Curriculum & Tips">Curriculum & Tips</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Title</label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. Autumn Morning Routine in the Den"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Image URL (Optional)</label>
                  <input
                    type="url"
                    name="image_url"
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Short Summary / Excerpt</label>
                  <textarea
                    name="excerpt"
                    rows={2}
                    required
                    placeholder="Brief intro for the feed..."
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Article Content</label>
                  <textarea
                    name="content"
                    rows={6}
                    required
                    placeholder="Write your story here..."
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#844223]"
                >
                  <Plus size={16} /> Publish Article
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
