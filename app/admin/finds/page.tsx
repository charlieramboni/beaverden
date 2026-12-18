import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, ExternalLink, Plus, ShoppingBag, Star, Tag, Trash2 } from "lucide-react";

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

  // Fetch all affiliate products for staff management
  const { data: products } = await supabase
    .from("finds_products")
    .select("*")
    .order("created_at", { ascending: false });

  async function createProduct(formData: FormData) {
    "use server";
    const supabaseClient = await createClient();

    const title = String(formData.get("title") || "").trim();
    const pillar = String(formData.get("pillar") || "Bria's Picks");
    const eyebrow = String(formData.get("eyebrow") || "RECOMMENDED FIND").toUpperCase().trim();
    const price = String(formData.get("price") || "$19.99").trim();
    const rating = Number(formData.get("rating") || 5);
    const description = String(formData.get("description") || "").trim();
    const amazonUrl = String(formData.get("amazon_url") || "").trim();
    const badge = String(formData.get("badge") || "").trim();

    if (!title || !description || !amazonUrl) {
      throw new Error("Title, description, and Amazon URL are required.");
    }

    const { error: insertError } = await supabaseClient.from("finds_products").insert({
      title,
      pillar,
      eyebrow,
      price,
      rating,
      description,
      amazon_url: amazonUrl,
      badge: badge || null,
      published: true,
    });

    if (insertError) {
      throw new Error(`Failed to add product: ${insertError.message}`);
    }

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
    redirect("/admin/finds");
  }

  async function deleteProduct(formData: FormData) {
    "use server";
    const productId = String(formData.get("product_id"));
    const supabaseClient = await createClient();

    await supabaseClient.from("finds_products").delete().eq("id", productId);

    revalidatePath("/finds");
    revalidatePath("/admin/finds");
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-5xl">
        {/* Navigation */}
        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft size={16} /> Back to Admin Dashboard
        </Link>

        {/* Header */}
        <div className="rounded-3xl border border-[#d9c7a9]/60 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#30483b] text-white">
              <ShoppingBag size={26} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
                Affiliate Management
              </p>
              <h1 className="mt-1 font-display text-xl leading-snug text-[#30483b] sm:text-2xl">
                Den Finds Product Manager
              </h1>
            </div>
          </div>
          <p className="mt-3 text-base leading-7 text-[#59655e]">
            Add, update, and manage Amazon affiliate recommendations for household items, homeschool supplies, beauty picks, and kid toys.
          </p>
        </div>

        {/* Create Product Form */}
        <section className="mt-8 rounded-3xl border border-[#d9c7a9]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Tag className="text-[#8a6a45]" size={22} />
            <h2 className="font-display text-sm leading-snug text-[#30483b] sm:text-base">
              Add New Recommended Product
            </h2>
          </div>

          <form action={createProduct} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                  Product Title
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Bamboo Adjustable Book Stand"
                  className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                  Pillar / Category
                </label>
                <select
                  name="pillar"
                  defaultValue="Bria's Picks"
                  className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
                >
                  <option value="Bria's Picks">Bria&apos;s Picks</option>
                  <option value="Home">Home</option>
                  <option value="School Org">School Org</option>
                  <option value="Lexx's Picks">Lexx&apos;s Picks</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                  Eyebrow Category Label
                </label>
                <input
                  name="eyebrow"
                  type="text"
                  defaultValue="SCHOOL ORGANIZATION"
                  placeholder="e.g. HOME & KITCHEN"
                  className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                  Display Price
                </label>
                <input
                  name="price"
                  type="text"
                  defaultValue="$24.99"
                  placeholder="e.g. $24.99"
                  className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                  Badge / Tag (Optional)
                </label>
                <input
                  name="badge"
                  type="text"
                  placeholder="e.g. Bria's Top Pick"
                  className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                Amazon Affiliate URL
              </label>
              <input
                name="amazon_url"
                type="url"
                required
                placeholder="https://amazon.com or affiliate link"
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] px-4 py-3 text-sm outline-none focus:border-[#30483b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#30483b]">
                Product Description & Why We Love It
              </label>
              <textarea
                name="description"
                rows={4}
                required
                placeholder="Explain why this product earned its spot in your home..."
                className="w-full rounded-xl border border-[#ddd5c8] bg-[#faf8f3] p-4 text-sm leading-6 outline-none focus:border-[#30483b]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#30483b] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
            >
              <Plus size={18} /> Add Product to Finds
            </button>
          </form>
        </section>

        {/* Existing Products List */}
        <section className="mt-8 rounded-3xl border border-[#d9c7a9]/60 bg-white p-8 shadow-sm">
          <h2 className="font-display text-sm leading-snug text-[#30483b] sm:text-base">
            Active Den Finds
          </h2>

          {products && products.length > 0 ? (
            <div className="mt-6 space-y-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#e6dfd4] bg-[#fcfaf7] p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8a6a45]">
                        {product.pillar} • {product.eyebrow}
                      </span>
                      {product.badge && (
                        <span className="rounded-full bg-[#eee7da] px-2.5 py-0.5 text-[10px] font-semibold text-[#30483b]">
                          {product.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-semibold text-[#30483b]">{product.title}</h3>
                    <p className="mt-1 text-xs text-[#59655e] line-clamp-1">{product.description}</p>
                    <p className="mt-1 text-xs font-bold text-[#8a6a45]">{product.price}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={product.amazon_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[#ddd5c8] p-2.5 text-[#30483b] transition hover:bg-[#eee7da]"
                      title="Test Link"
                    >
                      <ExternalLink size={16} />
                    </a>

                    <form action={deleteProduct}>
                      <input type="hidden" name="product_id" value={product.id} />
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 p-2.5 text-red-600 transition hover:bg-red-50"
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#59655e]">
              No products saved in Supabase yet. Add your first item using the form above!
            </p>
          )}
        </section>
      </div>
    </main>
  );
}