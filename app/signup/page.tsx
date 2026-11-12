"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/auth/AuthShell";

const inputClass =
  "w-full rounded-xl border border-den-border bg-white px-4 py-3.5 text-base outline-none transition placeholder:text-[#a39a8e] focus:border-den-forest focus:ring-4 focus:ring-den-forest/10";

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
      hasPendingIntake = localStorage.getItem("beaver-intake-pending") === "1";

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
    <AuthShell
      title="Create your account"
      subtitle="Start your family intake and get a blueprint built by Bria."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-den-forest underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      {checkEmail ? (
        <div
          role="status"
          className="rounded-2xl border border-[#b8c9bd] bg-[#edf3ee] p-6 text-sm leading-7 text-den-forest"
        >
          <p className="text-base font-semibold">Check your email.</p>
          <p className="mt-2">
            We sent a confirmation link to <strong>{email}</strong>. Open it to finish setting up
            your account. If you do not see it, check your spam folder.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSignup} className="space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="first-name" className="mb-2 block text-sm font-semibold text-den-dark">
                First name
              </label>
              <input
                id="first-name"
                type="text"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="last-name" className="mb-2 block text-sm font-semibold text-den-dark">
                Last name
              </label>
              <input
                id="last-name"
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-den-dark">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-den-dark">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="confirm" className="mb-2 block text-sm font-semibold text-den-dark">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-den-forest py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark disabled:opacity-50"
          >
            {loading ? "Creating your account..." : "Create account"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}