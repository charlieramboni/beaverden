import { createClient } from "@/lib/supabase/server";
import Header from "@/components/site/Header";
import FindsBrowser, { type FindItem } from "@/components/finds/FindsBrowser";

export default async function FindsPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("finds")
    .select("id, pillar, eyebrow, title, price, rating, description, amazon_url, badge")
    .eq("published", true)
    .order("created_at", { ascending: false });

  const items: FindItem[] = data || [];

  return (
    <>
      <Header />
      <main className="bg-den-paper text-den-dark">
        <section className="relative overflow-hidden px-6 pb-20 pt-20 text-center sm:pb-24 sm:pt-28">
          <div className="relative mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-den-gold">
              The Beaver Den Finds
            </p>
            <h1 className="mt-6 font-display text-3xl leading-[1.45] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              THINGS WE FIND. <br />
              <span className="text-den-gold">THINGS WE LOVE.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-den-muted sm:text-lg">
              Honest recommendations from our actual home and homeschool. Products, organization
              finds, beauty favorites, and kid-approved tools.
            </p>
          </div>
        </section>

        <FindsBrowser items={items} />

        <section className="border-t border-black/5 bg-den-sand px-6 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs leading-6 text-[#7b807a]">
              <strong>FTC Disclosure:</strong> Products featured in The Beaver Den Finds contain
              Amazon affiliate links. If you purchase through our links, we may earn a small
              commission at no extra cost to you. We only feature products our family actually uses
              and loves.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}