"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");
    setErrorMsg("");

    try {
      // ✅ Instantiate inside handler so it only runs on button click in browser
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setMessage("Password updated successfully! You can now log in.");
      }
    } catch (err: any) {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FDF5E6] px-6 py-12 text-[#24352d]">
      <div className="w-full max-w-md rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
        <Link
          href="/login"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Login
        </Link>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A7C7E7]/30 text-[#A0522D]">
          <KeyRound size={24} />
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-[#A0522D]">
          Set New Password
        </h1>
        <p className="mt-2 text-xs text-[#A0522D]/80">
          Enter your new password below.
        </p>

        {message && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#77DD77] bg-[#77DD77]/20 p-4 text-xs font-bold text-[#A0522D]">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-600">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleUpdate} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-xs font-bold text-[#A0522D]">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-[#A0522D]">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-4 py-3 text-xs text-[#A0522D] outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#A0522D] py-3 text-xs font-bold text-white transition hover:bg-[#844223] disabled:opacity-50"
          >
            {loading ? "Updating password..." : "Update Password"}
          </button>
        </form>
      </div>
    </main>
  );
}