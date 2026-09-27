"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, FileText, Filter, Search, Sparkles } from "lucide-react";
import Header from "@/components/site/Header";
// Import your list of 140 PDFs from a JSON or data file
import pdfList from "@/data/pdfs-manifest.json";

export default function WelcomeBonusPage() {
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter 140 PDFs by grade AND live search term
  const filteredPdfs = pdfList.filter((pdf) => {
    const matchesGrade =
      selectedGrade === "all" || pdf.category === selectedGrade;
    const matchesSearch =
      pdf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pdf.grade.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesGrade && matchesSearch;
  });

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/welcome-kit"
            className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
          >
            <ArrowLeft size={16} /> Back to Welcome Kit
          </Link>

          {/* Hero Banner */}
          <section className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm sm:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A7C7E7] text-[#A0522D]">
                <Sparkles size={22} />
              </span>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                Welcome Bonus Unlocked
              </p>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-[#A0522D] sm:text-4xl">
              Bria's Complete PDF Resource Library ({pdfList.length} Printables)
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A0522D]/80">
              Browse, filter by grade, or search keywords to instantly download any of Bria's 140+ unit studies, planners, and activity packs.
            </p>

            {/* Live Search Bar */}
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D]">
              <Search size={18} className="shrink-0 text-[#A0522D]/60" />
              <input
                type="text"
                placeholder="Search 140+ PDFs (e.g. 'math', 'nature', 'tracing', 'planner')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent font-bold text-[#A0522D] outline-none placeholder:font-normal placeholder:text-[#A0522D]/50"
              />
            </div>
          </section>

          {/* Grade Filter Tabs */}
          <section className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E8DCC4] pb-6">
            <div className="mr-2 flex items-center gap-2 text-xs font-bold text-[#A0522D]">
              <Filter size={15} /> Grade Filter:
            </div>

            {[
              { id: "all", label: "All Printables" },
              { id: "prek", label: "Pre-K & Kindergarten" },
              { id: "elementary", label: "Elementary (1st - 5th)" },
              { id: "secondary", label: "Middle & High School" },
              { id: "parents", label: "Parent Guides & Planners" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedGrade(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedGrade === tab.id
                    ? "bg-[#A0522D] text-white shadow-sm"
                    : "border border-[#E8DCC4] bg-white text-[#A0522D] hover:bg-[#FDF5E6]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </section>

          {/* Results Counter */}
          <div className="mt-6 text-xs font-bold text-[#A0522D]/70">
            Showing {filteredPdfs.length} of {pdfList.length} printable PDFs
          </div>

          {/* PDF Cards Grid */}
          <section className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPdfs.length > 0 ? (
              filteredPdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E8DCC4] bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#A7C7E7]/30 text-[#A0522D]">
                        <FileText size={20} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
                        {pdf.grade}
                      </span>
                    </div>

                    <h2 className="mt-3 text-base font-bold text-[#A0522D]">
                      {pdf.title}
                    </h2>
                  </div>

                  <div className="mt-6 border-t border-[#E8DCC4] pt-4">
                    <a
                      href={`/pdfs/${pdf.filename}`}
                      download
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#844223]"
                    >
                      <Download size={14} /> Download PDF
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-3xl border border-dashed border-[#E8DCC4] bg-white p-12 text-center">
                <p className="font-bold text-[#A0522D]">
                  No PDFs found matching "{searchQuery}".
                </p>
                <button
                  onClick={() => {
                    setSelectedGrade("all");
                    setSearchQuery("");
                  }}
                  className="mt-3 text-xs font-bold text-[#A0522D] hover:underline"
                >
                  Clear filters and view all {pdfList.length} PDFs →
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}