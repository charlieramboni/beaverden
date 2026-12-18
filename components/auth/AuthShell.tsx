import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";

const BLOCKS = [
  "bg-[#dfe9e2]", "bg-[#f3e6c4]", "bg-[#d3e5e1]", "bg-[#f0d6c4]", "bg-[#e6dccb]",
  "bg-[#f3e6c4]", "bg-[#dfe9e2]", "bg-[#f0d6c4]", "bg-[#d3e5e1]", "bg-white",
  "bg-[#d3e5e1]", "bg-[#e6dccb]", "bg-[#dfe9e2]", "bg-[#f3e6c4]", "bg-[#f0d6c4]",
];

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-den-forest text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:56px_56px]"
        />

        <Link href="/" className="relative inline-flex items-center gap-3">
          <span className="relative h-12 w-12 overflow-hidden rounded-full border border-white/20 bg-den-cream">
            <Image
              src="/beaver_mascot_logo.png"
              alt="The Beaver Den mascot"
              fill
              sizes="48px"
              className="object-contain p-1"
            />
          </span>
          <span className="font-display text-sm tracking-[0.08em]">THE BEAVER DEN</span>
        </Link>

        <div className="relative">
          <h2 className="max-w-md font-display text-3xl leading-[1.3] tracking-[-0.02em]">
            Your child isn&apos;t a template.
          </h2>
          <p className="mt-6 max-w-sm text-base leading-8 text-white/75">
            Build a homeschool around your child&apos;s personality, your family&apos;s schedule, and
            the life you actually live.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-white/85">
            {[
              "The 20-question intake is free",
              "Blueprints are reviewed and built by Bria",
              "130+ K-12 printables with your account",
            ].map((line) => (
              <li key={line} className="flex items-center gap-3">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                  <Check size={12} strokeWidth={3} className="text-[#d9c7a9]" />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div aria-hidden className="relative grid grid-cols-5 gap-2 opacity-90">
          {BLOCKS.map((tone, i) => (
            <div key={i} className={`h-9 rounded-md ${tone}`} />
          ))}
        </div>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center bg-den-cream px-6 py-14">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
            <span className="relative h-11 w-11 overflow-hidden rounded-full border border-den-border bg-white">
              <Image
                src="/beaver_mascot_logo.png"
                alt="The Beaver Den mascot"
                fill
                sizes="44px"
                className="object-contain p-1"
              />
            </span>
            <span className="font-display text-sm tracking-[0.08em] text-den-forest">
              THE BEAVER DEN
            </span>
          </Link>

          <h1 className="font-display text-2xl leading-snug tracking-[-0.02em] text-den-forest">
            {title}
          </h1>
          <p className="mt-3 text-base leading-7 text-den-muted">{subtitle}</p>

          <div className="mt-9">{children}</div>

          <div className="mt-9 border-t border-den-border pt-6 text-sm text-den-muted">{footer}</div>
        </div>
      </main>
    </div>
  );
}