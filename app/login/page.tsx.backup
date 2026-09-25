"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, Star, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const supabase = createClient();

      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        // Create profile entry
        if (data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: fullName,
            role: "parent",
          });
        }

        router.push("/dashboard");
        router.refresh();
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-12 text-[#24352d] flex flex-col justify-center items-center">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Homepage
        </Link>

        {/* Login Card */}
        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          {/* Brand Logo & Header */}
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#A0522D]/30 bg-[#FDF5E6] p-2 shadow-sm overflow-hidden">
              <img
                src="/beaver-logo.png"
                alt="The Beaver Den Logo"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FFD700]">
              The Beaver Den
            </p>

            <h1 className="mt-1 text-2xl font-extrabold text-[#A0522D]">
              {isSignUp ? "Create Your Account" : "Welcome Back"}
            </h1>

            <p className="mt-1 text-xs text-[#A0522D]/80">
              {isSignUp
                ? "Join The Beaver Den community and access your homeschool workspace."
                : "Sign in to access your family dashboard, assessments, and blueprints."}
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            {isSignUp && (
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A0522D]">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Bria Smith"
                    className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] pl-10 pr-4 py-3 text-xs text-[#A0522D] outline-none"
                  />
                  <UserCheck
                    size={16}
                    className="absolute left-3.5 top-3.5 text-[#A0522D]/60"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#A0522D]">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="bria@thebeaverden.com"
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] pl-10 pr-4 py-3 text-xs text-[#A0522D] outline-none"
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-3.5 text-[#A0522D]/60"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#A0522D]">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] pl-10 pr-4 py-3 text-xs text-[#A0522D] outline-none"
                />
                <Lock
                  size={16}
                  className="absolute left-3.5 top-3.5 text-[#A0522D]/60"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#A0522D] py-3 text-xs font-bold text-white transition hover:bg-[#844223] disabled:opacity-50"
            >
              {loading
                ? "Processing..."
                : isSignUp
                ? "Create Account"
                : "Sign In"}
            </button>
          </form>

          {/* Mode Switcher */}
          <div className="mt-6 border-t border-[#E8DCC4] pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg("");
              }}
              className="text-xs font-bold text-[#A0522D] hover:underline"
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
