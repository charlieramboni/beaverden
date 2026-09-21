import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, ExternalLink, Plus, Trash2 } from "lucide-react";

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
    .from("finds_products")
    .select("*")
    .order("created_at", { ascending: false });

  async function addProduct(formData: FormData) {
    "use server";
    const supabase = await createClient();

    const title = String(formData.get("title") || "").trim();
    const pillar = String(formData.get("pillar") || "Bria's Picks");
    const eyebrow = String(formData.get("eyebrow") || "RECOMMENDED FIND").trim();
    const price = String(formData.get("price") || "$0.00").trim();
    const description = String(formData.get("description") || "").trim();
    const amazonUrl = String(formData.get("amazon_url") || "").trim();
    const badge = String(formData.get("badge") || "").trim();

    if (!title || !amazonUrl || !description) {
      return;
    }

    await supabase.from("finds_products").insert({
      title,
      pillar,
      eyebrow: eyebrow.toUpperCase(),
      price,
      rating: 5,
      description,
      amazon_url: amazonUrl,
      badge: badge || null,
    });

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
    redirect("/admin/finds");
  }

  async function deleteProduct(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const id = String(formData.get("id"));

    await supabase.from("finds_products").delete().eq("id", id);

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
    redirect("/admin/finds");
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
      <header className="border-b border-[#ddd5c8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <Link
              href="/admin"
              className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
            >
              <ArrowLeft size={16} /> Back to Admin Dashboard
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-[#30483b]">
              Amazon Finds Manager
            </h1>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div>
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Curated Products
              </p>

              <h2 className="mt-1 text-2xl font-bold text-[#30483b]">
                Published Finds ({products?.length || 0})
              </h2>
            </div>

            {products && products.length > 0 ? (
              <div className="space-y-4">
                {products.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a6a45]">
                          {item.pillar}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-[#eee7da] px-2.5 py-0.5 text-[10px] font-semibold text-[#30483b]">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-bold text-[#30483b]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-[#59655e]">
                        {item.price} · {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <a
                        href={item.amazon_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2 text-xs font-semibold text-[#30483b] transition hover:bg-[#eee7da]"
                      >
                        Amazon <ExternalLink size={13} />
                      </a>

                      <form action={deleteProduct}>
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
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#ddd5c8] bg-white p-10 text-center text-sm text-[#59655e]">
                No products uploaded yet. Use the form to add your first Amazon Find!
              </div>
            )}
          </div>

          <div>
            <div className="rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee7da] text-[#30483b]">
                <Plus size={22} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-[#30483b]">
                Add Amazon Find
              </h2>

              <p className="mt-1 text-xs leading-5 text-[#59655e]">
                Upload an Amazon affiliate link to show up on the public Finds page.
              </p>

              <form action={addProduct} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                    Category Pillar
                  </label>
                  <select
                    name="pillar"
                    className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                  >
                    <option value="Bria's Picks">Bria's Picks</option>
                    <option value="Home">Home</option>
                    <option value="School Org">School Org</option>
                    <option value="Lexx's Picks">Lexx's Picks</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                    Product Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. Rolling Storage Cart"
                    className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                      Price
                    </label>
                    <input
                      type="text"
                      name="price"
                      required
                      placeholder="$24.99"
                      className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                      Badge (Optional)
                    </label>
                    <input
                      type="text"
                      name="badge"
                      placeholder="Bria's Top Pick"
                      className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                    Eyebrow Header
                  </label>
                  <input
                    type="text"
                    name="eyebrow"
                    defaultValue="SCHOOL ORGANIZATION"
                    className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                    Amazon Affiliate Link
                  </label>
                  <input
                    type="url"
                    name="amazon_url"
                    required
                    placeholder="https://amazon.com/dp/..."
                    className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#30483b]">
                    Description / Why We Love It
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    required
                    placeholder="Tell parents why this product is actually useful in your home..."
                    className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-3.5 py-2.5 text-xs text-[#24352d] outline-none focus:border-[#30483b]"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#24382d]"
                >
                  <Plus size={16} /> Publish to Finds
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}