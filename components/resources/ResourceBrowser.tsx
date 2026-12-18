"use client";

import { useMemo, useState } from "react";
import { Download, FileText, Filter, Search } from "lucide-react";
import type { LibraryItem } from "@/lib/pdf-library";

function pdfUrl(file: string) {
  return "/api/pdf/" + file.split("/").map(encodeURIComponent).join("/");
}

export default function ResourceBrowser({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("All Grades");
  const [subject, setSubject] = useState("All Subjects");

  // Items arrive sorted by grade, so unique grades keep that order.
  const grades = useMemo(() => {
    const seen: string[] = [];
    items.forEach((i) => {
      if (!seen.includes(i.grade)) seen.push(i.grade);
    });
    return ["All Grades", ...seen];
  }, [items]);

  const subjects = useMemo(() => {
    const inGrade = items.filter((i) => grade === "All Grades" || i.grade === grade);
    const unique = Array.from(new Set(inGrade.map((i) => i.subject))).sort((a, b) =>
      a.localeCompare(b)
    );
    return ["All Subjects", ...unique];
  }, [items, grade]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      const matchesGrade = grade === "All Grades" || i.grade === grade;
      const matchesSubject = subject === "All Subjects" || i.subject === subject;
      const matchesQuery =
        q === "" ||
        i.title.toLowerCase().includes(q) ||
        i.subject.toLowerCase().includes(q) ||
        i.grade.toLowerCase().includes(q);
      return matchesGrade && matchesSubject && matchesQuery;
    });
  }, [items, query, grade, subject]);

  function chooseGrade(next: string) {
    setGrade(next);
    setSubject("All Subjects");
  }

  return (
    <>
      <section className="sticky top-[76px] z-40 border-y border-black/5 bg-den-paper/95 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-den-gold"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search all printables by title, subject, or grade..."
                className="w-full rounded-2xl border border-[#ddd5c8] bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-den-forest"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={14} className="text-den-gold" />
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="max-w-[16rem] rounded-xl border border-[#ddd5c8] bg-white px-4 py-2.5 text-sm font-semibold text-den-forest outline-none"
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {grades.map((g) => (
              <button
                key={g}
                onClick={() => chooseGrade(g)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  grade === g
                    ? "bg-den-forest text-white shadow-sm"
                    : "border border-[#ddd5c8] bg-white text-den-muted hover:bg-den-sand"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-6 text-sm text-den-muted">
            Showing {filtered.length} of {items.length} printables
          </p>

          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-den-muted">
              The library is empty right now. Please check back soon.
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-den-muted">
              Nothing matches that search. Try a different grade or subject.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <article
                  key={item.file}
                  className="flex flex-col justify-between rounded-3xl border border-[#ddd5c8] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-den-sand px-3 py-1 text-xs font-bold text-den-gold">
                        {item.grade}
                      </span>
                      <span className="rounded-full bg-den-forest/10 px-3 py-1 text-xs font-bold text-den-forest">
                        {item.subject}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <FileText size={20} className="mt-0.5 shrink-0 text-den-gold" />
                      <h3 className="text-base font-bold leading-6 text-den-forest">{item.title}</h3>
                    </div>

                    {item.size && (
                      <p className="mt-3 text-xs text-[#756d63]">PDF · {item.size}</p>
                    )}
                  </div>

                  <a
                    href={pdfUrl(item.file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-den-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-den-dark"
                  >
                    <Download size={15} /> Open PDF
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}