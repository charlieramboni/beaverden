import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { listLibrary } from "@/lib/pdf-library";
import Header from "@/components/site/Header";
import ResourceBrowser from "@/components/resources/ResourceBrowser";

export default async function ResourcesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Logged out: show nothing about the library's contents.
  if (!user) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-den-paper px-6 pb-24 pt-20 text-den-dark sm:pt-28">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-den-sand text-den-gold">
              <Lock size={28} />
            </div>

            <h1 className="mt-8 font-display text-2xl leading-[1.4] tracking-[-0.05em] sm:text-4xl">
              THE PRINTABLE LIBRARY
              <br />
              <span className="text-den-gold">IS FOR MEMBERS.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-den-muted sm:text-lg">
              Create a free Beaver Den account to search and download 130+ homeschool printables for
              every grade.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-den-forest px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-den-dark"
              >
                Create a free account
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-den-forest px-7 py-3.5 text-sm font-semibold text-den-forest transition hover:bg-den-forest hover:text-white"
              >
                Log in
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  const items = await listLibrary();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-den-paper text-den-dark">
        <section className="px-6 pb-12 pt-16 text-center sm:pb-16 sm:pt-24">
          <div className="mx-auto max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-sand px-4 py-1.5 text-xs font-semibold text-den-gold">
              <Sparkles size={14} /> Printable PDF Library
            </span>
            <h1 className="mt-6 font-display text-3xl leading-[1.4] tracking-[-0.05em] sm:text-5xl">
              HOMESCHOOL PRINTABLES <br />
              <span className="text-den-gold">SEARCHABLE BY GRADE.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-den-muted sm:text-lg">
              Worksheets, trackers, and learning tools for your family. Search the full library or
              filter by grade and subject.
            </p>
          </div>
        </section>

        <ResourceBrowser items={items} />
      </main>
    </>
  );
}