"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/auth/AuthShell";

const inputClass =
  "w-full rounded-xl border border-den-border bg-white px-4 py-3.5 text-base outline-none transition placeholder:text-[#a39a8e] focus:border-den-forest focus:ring-4 focus:ring-den-forest/10";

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
          hasPendingIntake = localStorage.getItem("beaver-intake-pending") === "1";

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
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your dashboard, your family's intake, and your blueprint."
      footer={
        <>
          New to The Beaver Den?{" "}
          <Link href="/signup" className="font-semibold text-den-forest underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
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
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-semibold text-den-dark">
              Password
            </label>
            <Link
              href="/reset-password"
              className="text-sm font-medium text-den-gold underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-den-forest py-4 text-sm font-semibold text-white shadow-soft transition hover:bg-den-dark disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}