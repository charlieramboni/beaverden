"use client";

import { useState } from "react";
import { ExternalLink, Star } from "lucide-react";

export type FindItem = {
  id: string;
  pillar: string;
  eyebrow: string | null;
  title: string;
  price: string | null;
  rating: number | null;
  description: string | null;
  amazon_url: string;
  badge: string | null;
};

const PILLARS = ["All", "Bria's Picks", "Home", "School Org", "Lexx's Picks"];

export default function FindsBrowser({ items }: { items: FindItem[] }) {
  const [active, setActive] = useState("All");

  const filtered = active === "All" ? items : items.filter((p) => p.pillar === active);

  return (
    <>
      <section className="sticky top-[76px] z-40 border-y border-black/5 bg-den-paper/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-3">
          {PILLARS.map((pillar) => (
            <button
              key={pillar}
              onClick={() => setActive(pillar)}
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                active === pillar
                  ? "bg-den-forest text-white shadow-sm"
                  : "text-den-muted hover:bg-den-sand"
              }`}
            >
              {pillar}
            </button>
          ))}
        </div>
      </section>

      <section className="px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-den-muted">
              New finds are coming soon. Check back shortly!
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-den-muted">
              Nothing in this section yet.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-[2rem] border border-[#e3dccf] bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-den-gold">
                        {product.eyebrow || product.pillar}
                      </span>
                      {product.badge && (
                        <span className="rounded-full bg-den-sand px-3 py-1 text-xs font-semibold text-den-forest">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 text-lg font-bold leading-7 text-den-forest">
                      {product.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex text-den-gold">
                        {Array.from({ length: product.rating ?? 5 }).map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      {product.price && (
                        <span className="text-sm font-bold text-den-forest">{product.price}</span>
                      )}
                    </div>

                    {product.description && (
                      <p className="mt-4 text-sm leading-7 text-den-muted">
                        {product.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-8 border-t border-[#eee7da] pt-5">
                    <a
                      href={product.amazon_url}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-den-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                    >
                      View on Amazon
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}