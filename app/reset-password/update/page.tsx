"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (password.length < 6) {
      setError("Your new password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setPassword("");
    setConfirmPassword("");
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#f8f4ec] text-[#30483b]">
      <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6 py-16">
        <section className="w-full max-w-md">
          <div className="rounded-3xl border border-[#d9c7a9] bg-white/70 p-8 shadow-sm sm:p-10">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
                Account Security
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#30483b]">
                Create a new password
              </h1>

              <p className="mt-3 leading-7 text-[#59655e]">
                Choose a new password for your Beaver Den account.
              </p>
            </div>

            {success ? (
              <div>
                <div className="rounded-xl border border-[#b8c9bd] bg-[#edf3ee] px-4 py-4 text-sm leading-6 text-[#30483b]">
                  Your password has been updated successfully.
                </div>

                <Link
                  href="/login"
                  className="mt-6 block w-full rounded-xl bg-[#30483b] px-5 py-3.5 text-center font-semibold text-white transition hover:bg-[#24352d]"
                >
                  Return to Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-[#30483b]"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full rounded-xl border border-[#cdbd9f] bg-white px-4 py-3 pr-12 text-[#30483b] outline-none transition placeholder:text-[#8a918b] focus:border-[#30483b] focus:ring-2 focus:ring-[#b8c9bd]"
                      placeholder="Enter your new password"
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

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-[#30483b]"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      className="w-full rounded-xl border border-[#cdbd9f] bg-white px-4 py-3 pr-12 text-[#30483b] outline-none transition placeholder:text-[#8a918b] focus:border-[#30483b] focus:ring-2 focus:ring-[#b8c9bd]"
                      placeholder="Confirm your new password"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((current) => !current)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#59655e] transition hover:text-[#30483b]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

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
                  {loading ? "Updating password..." : "Update Password"}
                </button>
              </form>
            )}

            {!success && (
              <div className="mt-8 text-center">
                <Link
                  href="/login"
                  className="font-semibold text-[#30483b] transition hover:text-[#8a6a45]"
                >
                  ← Back to Sign In
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
