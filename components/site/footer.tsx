"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

// Pages with their own full-screen layout don't get the public footer.
const HIDDEN_ON = [
  "/admin",
  "/dashboard",
  "/login",
  "/signup",
  "/reset-password",
  "/auth",
  "/homeschool/family-setup",
];

const EXPLORE = [
  { href: "/homeschool", label: "The homeschool approach" },
  { href: "/pricing", label: "Packages and pricing" },
  { href: "/resources", label: "Printable library" },
  { href: "/journal", label: "Bria's journal" },
  { href: "/finds", label: "Den finds" },
  { href: "/community", label: "Community" },
];

const ACCOUNT = [
  { href: "/homeschool/start-here", label: "Start the family intake" },
  { href: "/signup", label: "Create an account" },
  { href: "/login", label: "Log in" },
  { href: "/dashboard", label: "Parent dashboard" },
];

export default function Footer() {
  const pathname = usePathname();

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  return (
    <footer className="bg-den-dark text-white/70">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="relative h-12 w-12 overflow-hidden rounded-full border border-white/20 bg-den-cream">
              <Image
                src="/beaver_mascot_logo.png"
                alt="The Beaver Den mascot"
                fill
                sizes="48px"
                className="object-contain p-1"
              />
            </span>
            <span className="font-display text-sm tracking-[0.08em] text-white">THE BEAVER DEN</span>
          </Link>

          <p className="mt-6 max-w-sm text-sm leading-7">
            Custom homeschool blueprints, built by Bria for your child and your family, plus the
            printables, notes, and finds that go with them.
          </p>
        </div>

        <nav aria-label="Explore">
          <p className="text-sm font-semibold text-white">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            {EXPLORE.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Your account">
          <p className="text-sm font-semibold text-white">Your account</p>
          <ul className="mt-5 space-y-3 text-sm">
            {ACCOUNT.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-xs leading-6 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} The Beaver Den. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Some links on the Finds page are Amazon affiliate links. We may earn a small commission
            at no extra cost to you.
          </p>
        </div>
      </div>
    </footer>
  );
}