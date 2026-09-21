"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Star } from "lucide-react";
import Header from "@/components/site/Header";
import { createClient } from "@/lib/supabase/client";

type Pillar = "All" | "Bria's Picks" | "Home" | "School Org" | "Lexx's Picks";

type Product = {
  id: string;
  pillar: Pillar;
  eyebrow: string;
  title: string;
  price: string;
  rating: number;
  description: string;
  amazon_url: string;
  badge?: string;
};

export default function FindsPage() {
  const [activePillar, setActivePillar] = useState<Pillar>("All");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      const supabase = createClient();
      const { data } = await supabase
        .from("finds_products")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) {
        setProducts(data as Product[]);
      }
      setLoading(false);
    }

    loadProducts();
  }, []);

  const filteredProducts =
    activePillar === "All"
      ? products
      : products.filter((p) => p.pillar === activePillar);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-16 text-center sm:pb-20 sm:pt-20">
          <div className="relative mx-auto max-w-4xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
              The Beaver Den Finds
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.35] tracking-[-0.055em] sm:text-5xl lg:text-6xl text-[#30483b]">
              THINGS WE FIND. <br />
              <span className="text-[#8a6a45]">THINGS WE LOVE.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#59655e] sm:text-lg">
              Honest recommendations from our actual home and homeschool. Products, organization finds, beauty favorites, and kid-approved tools.
            </p>
          </div>
        </section>

        {/* Category Filters */}
        <section className="sticky top-[76px] z-40 border-y border-black/5 bg-[#f8f4ec]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-3">
            {(["All", "Bria's Picks", "Home", "School Org", "Lexx's Picks"] as Pillar[]).map(
              (pillar) => (
                <button
                  key={pillar}
                  type="button"
                  onClick={() => setActivePillar(pillar)}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                    activePillar === pillar
                      ? "bg-[#30483b] text-white shadow-sm"
                      : "text-[#59655e] hover:bg-[#eee7da]"
                  }`}
                >
                  {pillar}
                </button>
              )
            )}
          </div>
        </section>

        {/* Affiliate Product Grid */}
        <section className="px-6 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl">
            {loading ? (
              <div className="py-20 text-center text-sm text-[#59655e]">
                Loading products from the Den...
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-[2rem] border border-[#e3dccf] bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8a6a45]">
                          {product.eyebrow}
                        </span>
                        {product.badge && (
                          <span className="rounded-full bg-[#eee7da] px-3 py-1 text-[10px] font-semibold text-[#30483b]">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-5 font-display text-base leading-7 text-[#30483b]">
                        {product.title}
                      </h3>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex text-[#8a6a45]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={14} fill="currentColor" />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-[#30483b]">
                          {product.price}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-7 text-[#59655e]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-8 border-t border-[#eee7da] pt-5">
                      <a
                        href={product.amazon_url}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#24382d]"
                      >
                        View on Amazon
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] bg-white p-12 text-center">
                <p className="font-display text-sm text-[#30483b]">NO PRODUCTS HERE YET.</p>
                <p className="mt-2 text-sm text-[#59655e]">
                  Check back soon or pick a different category above.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* FTC Disclosure */}
        <section className="border-t border-black/5 bg-[#eee7da] px-6 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs leading-6 text-[#7b807a]">
              <strong>FTC Disclosure:</strong> Products featured in The Beaver Den Finds contain Amazon affiliate links. If you purchase through our links, we may earn a small commission at no extra cost to you.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}