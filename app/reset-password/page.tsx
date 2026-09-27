"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";


export default function ResetPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password/update`,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Check your email for a password reset link. If you don't see it, check your spam folder."
    );

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#f8f4ec] text-[#30483b]">
      <Header />

      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-3xl items-center px-6 py-16">
        <section className="w-full rounded-3xl border border-[#d9c7a9] bg-white/60 p-8 shadow-sm sm:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Account Access
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#30483b]">
              Reset your password
            </h1>

            <p className="mt-4 leading-7 text-[#59655e]">
              Enter the email address connected to your Beaver Den account and
              we'll send you a secure password reset link.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                  {error}
                </div>
              )}

              {message && (
                <div className="rounded-xl border border-[#b8c9bd] bg-[#edf3ee] px-4 py-3 text-sm leading-6 text-[#30483b]">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#30483b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#24352d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending reset link..." : "Send Reset Link"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="font-semibold text-[#30483b] transition hover:text-[#8a6a45]"
              >
                ← Back to Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
