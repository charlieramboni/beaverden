import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Mail, MessageCircle, Trash2, Users } from "lucide-react";

export default async function AdminCommunityPage() {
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

  // Fetch Community Posts, Recommendations, and Newsletter Subscribers
  const [{ data: posts }, { data: subscribers }] = await Promise.all([
    supabase
      .from("community_posts")
      .select("id, title, content, category, created_at, profiles(full_name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("subscribers")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  async function deletePost(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const id = String(formData.get("id"));

    await supabase.from("community_posts").delete().eq("id", id);

    revalidatePath("/community");
    revalidatePath("/admin/community");
    redirect("/admin/community");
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
          <h1 className="text-2xl font-bold text-[#A0522D]">Community Moderation & Newsletter</h1>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left: Live Discussions Moderation */}
          <div>
            <h2 className="text-xl font-bold text-[#A0522D]">
              Active Community Discussions ({posts?.length || 0})
            </h2>

            {posts && posts.length > 0 ? (
              <div className="mt-6 space-y-4">
                {posts.map((post: any) => (
                  <div
                    key={post.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-[10px] font-bold text-[#A0522D]">
                          {post.category}
                        </span>
                        <span className="text-[10px] text-[#A0522D]/60">
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[#A0522D]">{post.title}</h3>
                      {post.content && (
                        <p className="mt-1 text-xs text-[#A0522D]/80 line-clamp-2">{post.content}</p>
                      )}
                      <p className="mt-2 text-[10px] font-bold text-[#A0522D]/70">
                        Author: {post.profiles?.full_name || "Community Member"}
                      </p>
                    </div>

                    <form action={deletePost}>
                      <input type="hidden" name="id" value={post.id} />
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        title="Delete discussion post"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-[#E8DCC4] bg-white p-10 text-center text-sm text-[#A0522D]/70">
                No active community discussions yet.
              </div>
            )}
          </div>

          {/* Right: Newsletter Subscribers List */}
          <div>
            <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#A0522D]">Newsletter Subscribers</h3>
                  <p className="text-xs text-[#A0522D]/70">{subscribers?.length || 0} active emails</p>
                </div>
              </div>

              <div className="mt-6 max-h-[400px] space-y-2 overflow-y-auto pr-1">
                {subscribers && subscribers.length > 0 ? (
                  subscribers.map((sub: any) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D]"
                    >
                      <span className="font-medium truncate">{sub.email}</span>
                      <span className="rounded-full bg-[#77DD77]/30 px-2 py-0.5 text-[9px] font-bold text-[#A0522D]">
                        Active
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[#A0522D]/70 py-4">No subscribers signed up yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
