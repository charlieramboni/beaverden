"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function CheckoutButton({
  pkg,
  label,
  variant = "solid",
  disabled = false,
  childId,
}: {
  pkg: "semester" | "annual";
  label: string;
  variant?: "solid" | "light";
  disabled?: boolean;
  childId?: string;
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
        body: JSON.stringify({ package: pkg, childId }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }

      // Send the parent to whichever step they still need.
      if (res.status === 401) {
        try {
          localStorage.setItem("beaver-selected-package", pkg);
        } catch {
          /* ignore */
        }
        window.location.href = "/signup";
        return;
      }
      if (data.code === "child_required") {
        window.location.href = pkg === "semester"
          ? "/homeschool/checkout?package=semester"
          : "/dashboard/children";
        return;
      }
      if (data.code === "intake_required") {
        window.location.href = data.childId
          ? `/homeschool/start-here?child=${data.childId}`
          : "/homeschool/start-here";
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

  const styles =
    variant === "light"
      ? "bg-white text-den-forest hover:bg-den-cream"
      : "bg-den-forest text-white hover:bg-den-dark";

  return (
    <div>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading || disabled}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold shadow-soft transition disabled:cursor-not-allowed disabled:opacity-60 ${styles}`}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Opening secure checkout...
          </>
        ) : (
          label
        )}
      </button>
      {error && (
        <p
          role="alert"
          className={`mt-3 text-center text-sm ${variant === "light" ? "text-red-200" : "text-red-700"}`}
        >
          {error}
        </p>
      )}
    </div>
  );
}