
"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }

    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    let hasPendingIntake = false;
    let selectedPackage: "semester" | "annual" | null = null;

    try {
      hasPendingIntake =
        localStorage.getItem("beaver-intake-pending") === "1";

      const savedPackage = localStorage.getItem("beaver-selected-package");

      if (savedPackage === "semester" || savedPackage === "annual") {
        selectedPackage = savedPackage;
      }
    } catch {
      /* ignore */
    }

    const familySetupPath = selectedPackage
      ? `/homeschool/family-setup?package=${selectedPackage}`
      : "/homeschool/family-setup";

    const next = hasPendingIntake
      ? selectedPackage
        ? `/homeschool/start-here?package=${selectedPackage}`
        : "/homeschool/start-here"
      : familySetupPath;

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          full_name: `${firstName} ${lastName}`.trim(),
        },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data?.session) {
      router.push(next);
      router.refresh();
      return;
    }

    setCheckEmail(true);
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-den-cream px-6 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-den-border bg-white p-8 shadow-xl">
        <div className="text-center">
          <Link
            href="/"
            className="font-display text-lg font-bold uppercase tracking-wider text-den-terracotta"
          >
            THE BEAVER DEN
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-den-dark">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-den-muted">
            Start your family intake and get a blueprint built by Bria.
          </p>
        </div>

        {checkEmail ? (
          <div className="rounded-2xl border border-[#b8c9bd] bg-[#edf3ee] p-5 text-sm leading-6 text-den-forest">
            <p className="font-semibold">Check your email.</p>
            <p className="mt-1">
              We sent a confirmation link to <strong>{email}</strong>. Open it to finish setting up
              your account. If you do not see it, check your spam folder.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold">First name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">Last name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">Email address</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">Password</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">Confirm password</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-den-forest py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-den-dark disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-den-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-den-forest hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
