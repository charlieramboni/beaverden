"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const leftNavItems = [
  { label: "Finds", href: "/finds" },
  { label: "Journal", href: "/journal" },
];

const rightNavItems = [
  { label: "About", href: "/about" },
  { label: "Community", href: "/community" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-[#f8f4ec]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center px-5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#30483b] text-xl shadow-sm transition-transform duration-200 group-hover:scale-105">
            🦫
          </div>

          <div className="leading-none">
            <div className="font-display text-[13px] tracking-[-0.04em] text-[#24352d] sm:text-[14px]">
              THE BEAVER DEN
            </div>

            <div className="mt-1.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#8a6a45]">
              Build. Learn. Grow.
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="mx-auto hidden items-center md:flex">
          {/* Left */}
          <div className="flex items-center gap-7">
            {leftNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-semibold text-[#3d4a43] transition-colors hover:text-[#8a6a45]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Primary */}
          <Link
            href="/homeschool"
            className="mx-8 rounded-full bg-[#30483b] px-6 py-3 font-display text-[12px] tracking-[-0.025em] text-white shadow-md shadow-[#30483b]/10 transition-all hover:-translate-y-0.5 hover:bg-[#24382d] hover:shadow-lg"
          >
            HOMESCHOOL
          </Link>

          {/* Right */}
          <div className="flex items-center gap-7">
            {rightNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-semibold text-[#3d4a43] transition-colors hover:text-[#8a6a45]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-full border border-[#30483b] px-4 py-2 text-[13px] font-semibold text-[#30483b] transition-all hover:bg-[#30483b] hover:text-white"
          >
            Login
          </Link>

          <Link
            href="/homeschool/start-here"
            className="rounded-full bg-[#8a6a45] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-[#725638] hover:shadow-md"
          >
            Start Here
          </Link>
        </div>

        {/* Mobile menu */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-[#30483b] md:hidden"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-black/5 bg-[#f8f4ec] px-5 pb-5 md:hidden">
          <nav className="flex flex-col gap-1.5 pt-3">
            <Link
              href="/homeschool"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#30483b] px-4 py-3 text-center font-display text-xs text-white"
            >
              HOMESCHOOL
            </Link>

            {[...leftNavItems, ...rightNavItems].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#3d4a43] transition-colors hover:bg-[#eee7da]"
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-2 rounded-xl border border-[#30483b] px-4 py-3 text-center text-sm font-semibold text-[#30483b]"
            >
              Customer Login
            </Link>

            <Link
              href="/homeschool/start-here"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#8a6a45] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Start Your Homeschool Plan
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
