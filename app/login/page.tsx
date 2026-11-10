
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "auth_callback") {
      setError("That confirmation link is invalid or has expired. Please log in or sign up again.");
    }
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    let destination = "/dashboard";

    if (data?.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profile?.role === "admin" || profile?.role === "staff") {
        destination = "/admin";
      } else {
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

        if (hasPendingIntake) {
          destination = selectedPackage
            ? `/homeschool/start-here?package=${selectedPackage}`
            : "/homeschool/start-here";
        } else if (selectedPackage) {
          destination = `/homeschool/family-setup?package=${selectedPackage}`;
        }
      }
    }

    router.push(destination);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-den-cream px-6 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-den-border bg-white p-8 text-center shadow-xl">
        <div>
          <Link
            href="/"
            className="font-display text-lg font-bold uppercase tracking-wider text-den-terracotta"
          >
            THE BEAVER DEN
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-den-dark">Welcome Back</h1>
          <p className="mt-2 text-sm text-den-muted">Sign in to access your dashboard.</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label className="mb-1 block text-sm font-semibold">Email Address</label>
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-den-border bg-den-cream p-3 text-sm outline-none focus:border-den-forest"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-den-forest py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-den-dark disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Log In"}
          </button>
        </form>

        <div className="space-y-2 text-sm text-den-muted">
          <div>
            <Link href="/reset-password" className="hover:underline">
              Forgot password?
            </Link>
          </div>
          <div>
            New here?{" "}
            <Link href="/signup" className="font-semibold text-den-forest hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
