"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Star, User } from "lucide-react";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8DCC4] bg-[#FDF5E6]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A0522D] text-[#FFD700] shadow-sm">
            <Star size={20} fill="currentColor" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-[#A0522D]">
              THE BEAVER DEN
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A0522D]/70">
              Homeschool & Life
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/journal"
            className="text-xs font-bold uppercase tracking-wider text-[#A0522D] transition hover:text-[#77DD77]"
          >
            Journal
          </Link>
          <Link
            href="/finds"
            className="text-xs font-bold uppercase tracking-wider text-[#A0522D] transition hover:text-[#77DD77]"
          >
            Amazon Finds
          </Link>
          <Link
            href="/community"
            className="text-xs font-bold uppercase tracking-wider text-[#A0522D] transition hover:text-[#77DD77]"
          >
            Community
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A0522D] bg-[#A7C7E7]/30 px-4 py-2 text-xs font-bold text-[#A0522D] transition hover:bg-[#A0522D] hover:text-white"
          >
            <User size={14} /> Admin
          </Link>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-[#A0522D] md:hidden"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E8DCC4] bg-[#FDF5E6] px-6 py-6 md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/journal"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-[#A0522D]"
            >
              Journal
            </Link>
            <Link
              href="/finds"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-[#A0522D]"
            >
              Amazon Finds
            </Link>
            <Link
              href="/community"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-[#A0522D]"
            >
              Community
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 text-sm font-bold text-[#A0522D]"
            >
              Admin Workspace
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
