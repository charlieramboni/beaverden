"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/site/Header";

export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (!data.user) {
      setError("Login succeeded, but no user account was returned.");
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileError) {
      setError(
        "You signed in successfully, but we couldn't determine your account role."
      );
      setLoading(false);
      return;
    }

    if (profile?.role === "admin" || profile?.role === "staff") {
      window.location.href = "/admin";
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <div className="min-h-screen bg-[#f8f4ec] text-[#30483b]">
      <Header />

      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center justify-center px-6 py-16">
        <section className="w-full max-w-md">
          <div className="rounded-3xl border border-[#d9c7a9] bg-white/70 p-8 shadow-sm sm:p-10">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
                Welcome Back
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#30483b]">
                Sign in
              </h1>

              <p className="mt-3 leading-7 text-[#59655e]">
                Sign in to continue building your homeschool with The Beaver
                Den.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#30483b]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-[#cdbd9f] bg-white px-4 py-3 text-[#30483b] outline-none transition placeholder:text-[#8a918b] focus:border-[#30483b] focus:ring-2 focus:ring-[#b8c9bd]"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-[#30483b]"
                  >
                    Password
                  </label>

                  <Link
                    href="/reset-password"
                    className="text-sm font-semibold text-[#30483b] transition hover:text-[#8a6a45]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-xl border border-[#cdbd9f] bg-white px-4 py-3 pr-12 text-[#30483b] outline-none transition placeholder:text-[#8a918b] focus:border-[#30483b] focus:ring-2 focus:ring-[#b8c9bd]"
                    placeholder="Enter your password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#59655e] transition hover:text-[#30483b]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm text-[#59655e]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-[#cdbd9f] accent-[#30483b]"
                />

                <span>Remember me</span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#30483b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#24352d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 border-t border-[#d9c7a9] pt-6 text-center">
              <p className="text-sm text-[#59655e]">
                Don't have an account?
              </p>

              <Link
                href="/homeschool/start-here"
                className="mt-2 inline-block font-semibold text-[#30483b] transition hover:text-[#8a6a45]"
              >
                Create Your Account
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
