"use client";

import { useState } from "react";
import { ExternalLink, Star } from "lucide-react";
import Header from "@/components/site/Header";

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

const affiliateProducts: Product[] = [
  {
    id: "1",
    pillar: "School Org",
    eyebrow: "SCHOOL ORGANIZATION",
    title: "Homeschool Visual Daily Schedule Board",
    price: "\$24.99",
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
    price: "\$18.50",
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
    price: "\$39.99",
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
    price: "\$45.00",
    rating: 5,
    description:
      "One of the few toys that keeps all ages quietly engaged for over an hour during read-aloud time.",
    amazonUrl: "https://amazon.com",
    badge: "Kids Favorite",
  },
];

export default function FindsPage() {
  const [activePillar, setActivePillar] = useState<Pillar>("All");

  const filteredProducts =
    activePillar === "All"
      ? affiliateProducts
      : affiliateProducts.filter((p) => p.pillar === activePillar);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-16 pt-16 text-center sm:pb-20 sm:pt-24">
          <div className="relative mx-auto max-w-4xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A0522D] sm:text-xs">
              The Beaver Den Finds
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.35] tracking-tight text-[#A0522D] sm:text-5xl lg:text-6xl">
              THINGS WE FIND. <br />
              <span className="text-[#A0522D]/80">THINGS WE LOVE.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-[#A0522D]/80 sm:text-lg">
              Honest recommendations from our actual home and homeschool. Products, organization finds, beauty favorites, and kid-approved tools.
            </p>
          </div>
        </section>

        {/* 5 Pillar Category Filter Bar */}
        <section className="sticky top-[73px] z-40 border-y border-[#E8DCC4] bg-[#FDF5E6]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-3">
            {(["All", "Bria's Picks", "Home", "School Org", "Lexx's Picks"] as Pillar[]).map((pillar) => (
              <button
                key={pillar}
                onClick={() => setActivePillar(pillar)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  activePillar === pillar
                    ? "bg-[#A0522D] text-white shadow-sm"
                    : "bg-white text-[#A0522D] border border-[#E8DCC4] hover:bg-[#A7C7E7]/20"
                }`}
              >
                {pillar}
              </button>
            ))}
          </div>
        </section>

        {/* Affiliate Product Grid */}
        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between rounded-[2rem] border border-[#E8DCC4] bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A0522D]">
                        {product.eyebrow}
                      </span>
                      {product.badge && (
                        <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-[10px] font-bold text-[#A0522D]">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#A0522D]">
                      {product.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex text-[#FFD700]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-[#A0522D]">{product.price}</span>
                    </div>

                    <p className="mt-4 text-xs leading-6 text-[#A0522D]/80">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-[#E8DCC4] pt-5">
                    <a
                      href={product.amazonUrl}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#844223]"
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
        <section className="border-t border-[#E8DCC4] bg-[#FDF5E6] px-6 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs leading-6 text-[#A0522D]/70">
              <strong>FTC Disclosure:</strong> Products featured in The Beaver Den Finds contain Amazon affiliate links. If you purchase through our links, we may earn a small commission at no extra cost to you. We only feature products our family actually uses and loves.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
