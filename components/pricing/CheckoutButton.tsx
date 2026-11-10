"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

export default function CheckoutButton({
  pkg,
  label,
  featured = false,
  disabled = false,
}: {
  pkg: "semester" | "annual";
  label: string;
  featured?: boolean;
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ package: pkg }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }

      // Send the parent to whichever step they still need.
      if (res.status === 401) {
        window.location.href = "/signup";
        return;
      }
      if (data.code === "intake_required") {
        window.location.href = "/homeschool/start-here";
        return;
      }
      if (data.code === "family_required") {
        window.location.href = "/homeschool/family-setup";
        return;
      }
      if (data.code === "already_paid") {
        window.location.href = "/dashboard";
        return;
      }

      setError(data.error || "Something went wrong. Please try again.");
    } catch {
      setError("Network error. Please try again.");
    }

    setLoading(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading || disabled}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
          featured ? "bg-den-forest hover:bg-den-dark" : "bg-den-gold hover:opacity-90"
        }`}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Opening secure checkout...
          </>
        ) : (
          <>
            {label} <ArrowRight size={15} />
          </>
        )}
      </button>
      {error && <p className="mt-3 text-center text-sm text-red-700">{error}</p>}
    </div>
  );
}
