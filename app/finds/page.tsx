"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  Heart,
  Home,
  Sparkles,
  Star,
  Tag,
  ToyBrick,
} from "lucide-react";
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
  amazonUrl: string;
  badge?: string;
};

const defaultAffiliateProducts: Product[] = [
  {
    id: "1",
    pillar: "School Org",
    eyebrow: "SCHOOL ORGANIZATION",
    title: "Homeschool Visual Daily Schedule Board",
    price: "$24.99",
    rating: 5,
    description:
      "A clean magnetic rhythm board that gives kids ownership over their morning routine without constant reminders.",
    amazonUrl: "https://amazon.com",
    badge: "Bria's Top Pick",
  },
  {
    id: "2",
    pillar: "Bria's Picks",
    eyebrow: "SELF-CARE + BEAUTY",
    title: "Everyday Hydrating Tinted Moisturizer & Lip Oil",
    price: "$18.50",
    rating: 5,
    description:
      "The 3-minute morning routine hero that makes you feel put together before morning basket time.",
    amazonUrl: "https://amazon.com",
    badge: "Everyday Favorite",
  },
  {
    id: "3",
    pillar: "Home",
    eyebrow: "KITCHEN + HOME",
    title: "10-Tier Modular Rolling Storage Cart",
    price: "$39.99",
    rating: 5,
    description:
      "Keeps workbooks, craft supplies, and math manipulatives organized and easily rolled away at the end of the day.",
    amazonUrl: "https://amazon.com",
    badge: "Den Household Essential",
  },
  {
    id: "4",
    pillar: "Lexx's Picks",
    eyebrow: "KIDS + TOYS",
    title: "Open-Ended Magnetic Building Blocks Set",
    price: "$45.00",
    rating: 5,
    description:
      "One of the few toys that keeps all ages quietly engaged for over an hour during read-aloud time.",
    amazonUrl: "https://amazon.com",
    badge: "Kids Favorite",
  },
];

export default function FindsPage() {
  const [activePillar, setActivePillar] = useState<Pillar>("All");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function fetchFinds() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("finds_products")
          .select("*")
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (data && data.length > 0) {
          const formatted: Product[] = data.map((item: any) => ({
            id: item.id,
            pillar: item.pillar as Pillar,
            eyebrow: item.eyebrow || "RECOMMENDED FIND",
            title: item.title,
            price: item.price || "$0.00",
            rating: item.rating || 5,
            description: item.description,
            amazonUrl: item.amazon_url || "https://amazon.com",
            badge: item.badge || undefined,
          }));
          setDbProducts(formatted);
        }
      } catch (err) {
        console.error("Error loading finds products from Supabase:", err);
      }
    }
    fetchFinds();
  }, []);

  const allProducts = useMemo(() => {
    return dbProducts.length > 0 ? [...dbProducts, ...defaultAffiliateProducts] : defaultAffiliateProducts;
  }, [dbProducts]);

  const filteredProducts = useMemo(() => {
    return activePillar === "All"
      ? allProducts
      : allProducts.filter((p) => p.pillar === activePillar);
  }, [activePillar, allProducts]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setSubscribed(true);
    } catch (err) {
      console.error("Newsletter submission error:", err);
    }
  };

  return (
    <>
      <Header />
      <main className="bg-[#f8f4ec] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pb-24 sm:pt-28 text-center">
          <div className="relative mx-auto max-w-4xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a6a45] sm:text-xs">
              The Beaver Den Finds
            </p>
            <h1 className="mt-6 font-display text-4xl leading-[1.45] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              THINGS WE FIND. <br />
              <span className="text-[#8a6a45]">THINGS WE LOVE.</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-base leading-8 text-[#59655e] sm:text-lg">
              Honest recommendations from our actual home and homeschool. Products, organization finds, beauty favorites, and kid-approved tools.
            </p>
          </div>
        </section>

        {/* Category Filters */}
        <section className="sticky top-[76px] z-40 border-y border-black/5 bg-[#f8f4ec]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-3">
            {(["All", "Bria's Picks", "Home", "School Org", "Lexx's Picks"] as Pillar[]).map((pillar) => (
              <button
                key={pillar}
                onClick={() => setActivePillar(pillar)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  activePillar === pillar
                    ? "bg-[#30483b] text-white shadow-sm"
                    : "text-[#59655e] hover:bg-[#eee7da]"
                }`}
              >
                {pillar}
              </button>
            ))}
          </div>
        </section>

        {/* Affiliate Product Grid */}
        <section className="px-6 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl">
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
                        {Array.from({ length: product.rating || 5 }).map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-[#30483b]">{product.price}</span>
                    </div>

                    <p className="mt-4 text-sm leading-7 text-[#59655e]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-[#eee7da] pt-5">
                    <a
                      href={product.amazonUrl}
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
          </div>
        </section>

        {/* Affiliate Disclosure Footer Banner */}
        <section className="border-t border-black/5 bg-[#eee7da] px-6 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs leading-6 text-[#7b807a]">
              <strong>FTC Disclosure:</strong> Products featured in The Beaver Den Finds contain Amazon affiliate links. If you purchase through our links, we may earn a small commission at no extra cost to you. We only feature products our family actually uses and loves.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
