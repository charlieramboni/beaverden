"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV_LINKS = [
  { href: "/homeschool", label: "Homeschool" },
  { href: "/resources", label: "Printables" },
  { href: "/pricing", label: "Pricing" },
  { href: "/finds", label: "Finds" },
  { href: "/journal", label: "Journal" },
  { href: "/community", label: "Community" },
];

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadUser() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (active) {
        setUser(error ? null : user);
        setAuthLoaded(true);
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      if (active) {
        setUser(session?.user ?? null);
        setAuthLoaded(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="relative z-50 w-full px-4 pb-3 pt-5 sm:px-6 sm:pt-7">
      <div className="mx-auto max-w-7xl">
        <div className="relative flex items-center justify-between gap-4 rounded-[1.5rem] border border-[#d9c7a9]/70 bg-white/90 px-4 py-3 shadow-lg shadow-[#30483b]/5 backdrop-blur-xl sm:rounded-full sm:px-6 sm:py-3.5">

          {/* BRAND */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="The Beaver Den homepage"
          >
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#d9c7a9]/70 bg-[#FDF5E6] p-0.5 transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-105">
              <Image
                src="/beaver_mascot_logo.png"
                alt="The Beaver Den mascot"
                width={44}
                height={44}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-col">
              <span className="font-display text-[11px] font-bold tracking-[0.12em] text-[#30483b] sm:text-xs">
                THE BEAVER DEN
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A0522D]">
                Learn your way
              </span>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 xl:flex 2xl:gap-7"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors duration-200 ${
                    active
                      ? "text-[#A0522D]"
                      : "text-[#59655e] hover:text-[#A0522D]"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-[#A0522D] transition-all duration-300 ${
                      active ? "w-full" : "w-0"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* ACCOUNT ACTIONS */}
          <div className="flex shrink-0 items-center gap-2">
            {authLoaded ? (
              user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="group inline-flex items-center gap-2 rounded-full bg-[#30483b] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#24352d] hover:shadow-md sm:px-5"
                  >
                    <User size={14} />
                    <span className="hidden sm:inline">Dashboard</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </Link>

                  <form action="/auth/signout" method="post" className="hidden sm:block">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full border border-[#A0522D]/40 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#A0522D] transition duration-300 hover:bg-[#A0522D] hover:text-white sm:px-5"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="hidden rounded-full border border-[#30483b]/30 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#30483b] transition duration-300 hover:border-[#30483b] hover:bg-[#30483b] hover:text-white sm:inline-flex sm:px-5"
                  >
                    Sign Up
                  </Link>

                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-full bg-[#A0522D] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#804020] hover:shadow-md sm:px-5"
                  >
                    <LogIn size={14} />
                    Log In
                  </Link>
                </>
              )
            ) : (
              <div
                className="h-10 w-10"
                aria-hidden="true"
              />
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9c7a9]/70 bg-[#FDF5E6] text-[#30483b] transition duration-200 hover:bg-[#eee7da] xl:hidden"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        <div
          id="mobile-navigation"
          className={`overflow-hidden transition-all duration-300 ease-in-out xl:hidden ${
            mobileMenuOpen
              ? "mt-3 max-h-[600px] opacity-100"
              : "mt-0 max-h-0 opacity-0 pointer-events-none"
          }`}
          aria-hidden={!mobileMenuOpen}
        >
          <nav
            aria-label="Mobile navigation"
            className="rounded-[1.75rem] border border-[#d9c7a9]/70 bg-white/95 p-5 shadow-xl shadow-[#30483b]/10 backdrop-blur-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#eee7da] pb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a45]">
                Explore the Den
              </span>
              <ChevronDown size={15} className="text-[#A0522D]" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className={`rounded-xl px-4 py-3 text-xs font-bold transition duration-200 ${
                      active
                        ? "bg-[#eee7da] text-[#A0522D]"
                        : "text-[#30483b] hover:bg-[#FDF5E6] hover:text-[#A0522D]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {!user && authLoaded && (
              <Link
                href="/signup"
                tabIndex={mobileMenuOpen ? 0 : -1}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#24352d]"
              >
                Create Your Account
                <ArrowRight size={15} />
              </Link>
            )}

            {user && authLoaded && (
              <form action="/auth/signout" method="post" className="mt-4">
                <button
                  type="submit"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#A0522D]/40 px-4 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[#A0522D] transition hover:bg-[#A0522D] hover:text-white"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </form>
            )}

            <p className="mt-5 text-center text-[10px] font-medium text-[#8a6a45]">
              A homeschool that grows with your family.
            </p>
          </nav>
        </div>
      </div>
    </header>
  );
}