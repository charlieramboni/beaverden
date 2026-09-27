"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import Header from "@/components/site/Header";

export default function WelcomeKitPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FDF5E6] px-4 py-8 text-[#24352d]">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
            >
              <ArrowLeft size={16} /> Back to Home
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD700]/30 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
              <Sparkles size={14} /> Interactive Welcome Kit
            </span>
          </div>

          {/* Interactive HTML Container */}
          <div className="overflow-hidden rounded-3xl border border-[#E8DCC4] bg-white shadow-lg">
            <iframe
              src="/beaver-den-welcome-kit.html"
              title="The Beaver Den Welcome Kit"
              className="h-[800px] w-full border-0 sm:h-[850px]"
            />
          </div>
        </div>
      </main>
    </>
  );
}