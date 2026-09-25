import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Plus, Star, Trash2 } from "lucide-react";

export default async function AdminFindsPage() {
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

  const { data: products } = await supabase
    .from("amazon_finds")
    .select("*")
    .order("created_at", { ascending: false });

  async function addFind(formData: FormData) {
    "use server";
    const supabase = await createClient();

    const title = String(formData.get("title") || "").trim();
    const pillar = String(formData.get("pillar") || "Bria's Picks");
    const eyebrow = String(formData.get("eyebrow") || "FAVORITE FIND").toUpperCase();
    const price = String(formData.get("price") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const amazonUrl = String(formData.get("amazon_url") || "").trim();
    const badge = String(formData.get("badge") || "").trim();

    if (!title || !price || !description || !amazonUrl) {
      return;
    }

    await supabase.from("amazon_finds").insert({
      title,
      pillar,
      eyebrow,
      price,
      description,
      amazon_url: amazonUrl,
      badge: badge || null,
      rating: 5,
    });

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
    redirect("/admin/finds");
  }

  async function deleteFind(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const id = String(formData.get("id"));

    await supabase.from("amazon_finds").delete().eq("id", id);

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
    redirect("/admin/finds");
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
          <h1 className="text-2xl font-bold text-[#A0522D]">Manage Amazon Finds</h1>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          {/* Left: Active Finds Feed */}
          <div>
            <h2 className="text-xl font-bold text-[#A0522D]">
              Live Amazon Recommendations ({products?.length || 0})
            </h2>

            {products && products.length > 0 ? (
              <div className="mt-6 space-y-4">
                {products.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-[10px] font-bold text-[#A0522D]">
                          {item.pillar}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-[#77DD77]/30 px-3 py-1 text-[10px] font-bold text-[#A0522D]">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#A0522D]">{item.title}</h3>
                      <p className="text-xs font-bold text-[#A0522D]/80">{item.price}</p>
                      <p className="mt-1 text-xs text-[#A0522D]/70">{item.description}</p>
                    </div>

                    <form action={deleteFind}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-[#E8DCC4] bg-white p-10 text-center text-sm text-[#A0522D]/70">
                No items uploaded yet. Use the form on the right to add your first find!
              </div>
            )}
          </div>

          {/* Right: Upload Form */}
          <div>
            <div className="rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                <Star size={22} fill="currentColor" />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#A0522D]">Add New Amazon Find</h2>

              <form action={addFind} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Target Tab / Pillar</label>
                  <select
                    name="pillar"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  >
                    <option value="Bria's Picks">Bria's Picks</option>
                    <option value="Home">Home</option>
                    <option value="School Org">School Org</option>
                    <option value="Lexx's Picks">Lexx's Picks</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Category Tag (Eyebrow)</label>
                  <input
                    type="text"
                    name="eyebrow"
                    placeholder="e.g. SCHOOL ORGANIZATION or BEAUTY"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Product Title</label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. Visual Daily Schedule Board"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Price</label>
                  <input
                    type="text"
                    name="price"
                    required
                    placeholder="$24.99"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Badge (Optional)</label>
                  <input
                    type="text"
                    name="badge"
                    placeholder="e.g. Bria's Top Pick"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Amazon Affiliate Link URL</label>
                  <input
                    type="url"
                    name="amazon_url"
                    required
                    placeholder="https://amazon.com/dp/..."
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A0522D]">Why We Love It (Description)</label>
                  <textarea
                    name="description"
                    rows={4}
                    required
                    placeholder="Short personal recommendation..."
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#A0522D] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#844223]"
                >
                  <Plus size={16} /> Publish to Finds Page
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
