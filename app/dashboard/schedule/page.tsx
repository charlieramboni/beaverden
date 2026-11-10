import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Plus,
  BookOpen,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default async function SchedulePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) {
    redirect("/homeschool/family-setup");
  }

  const { data: family } = await supabase
    .from("families")
    .select("id, name")
    .eq("id", membership.family_id)
    .maybeSingle();

  const { data: children } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("family_id", membership.family_id)
    .order("first_name", { ascending: true });

  const childrenList = children || [];

  const daysOfWeek = [
    { key: "monday", label: "Monday", short: "Mon" },
    { key: "tuesday", label: "Tuesday", short: "Tue" },
    { key: "wednesday", label: "Wednesday", short: "Wed" },
    { key: "thursday", label: "Thursday", short: "Thu" },
    { key: "friday", label: "Friday", short: "Fri" },
  ];

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d] px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b]">
                  <CalendarDays size={24} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                    Homeschool Rhythm
                  </p>
                  <h1 className="font-display text-3xl font-bold tracking-tight text-[#24352d]">
                    Weekly Schedule
                  </h1>
                </div>
              </div>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#756d63]">
                Organize lessons, field trips, independent work, and daily family rhythms for {family?.name || "your family"}.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#eee7da] px-4 py-2 text-xs font-semibold text-[#8a6a45]">
                {childrenList.length} {childrenList.length === 1 ? "Child" : "Children"} Active
              </span>
            </div>
          </div>
        </section>

        {/* Children Quick Switch Filter */}
        {childrenList.length > 0 && (
          <section className="mt-8 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8a6a45]">
              Filter View:
            </span>
            <span className="rounded-full bg-[#30483b] px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer">
              All Children
            </span>
            {childrenList.map((child) => (
              <span
                key={child.id}
                className="rounded-full border border-[#ddd5c8] bg-white px-4 py-2 text-xs font-semibold text-[#59655e] transition hover:border-[#8a6a45] hover:text-[#30483b] cursor-pointer"
              >
                {child.first_name}
              </span>
            ))}
          </section>
        )}

        {/* Weekly Schedule Grid */}
        <section className="mt-8 grid gap-6 md:grid-cols-5">
          {daysOfWeek.map((day) => (
            <div
              key={day.key}
              className="rounded-2xl border border-[#ddd5c8] bg-white p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#eee8de] pb-4">
                  <h2 className="font-display font-bold text-[#30483b] text-base">
                    {day.label}
                  </h2>
                  <span className="text-xs text-[#8a8c83] font-medium">
                    {day.short}
                  </span>
                </div>

                {/* Sample Blocks */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-[#e6dfd4] bg-[#fcfaf7] p-3 transition hover:border-[#c8bba9]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8a6a45]">
                      <span>Morning</span>
                      <span className="flex items-center gap-1 text-[#59655e]">
                        <Clock size={11} /> 9:00 AM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#24352d]">
                      Math & Reading Focus
                    </p>
                    <p className="mt-1 text-[11px] text-[#756d63]">
                      Core skill practice
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#e6dfd4] bg-[#fcfaf7] p-3 transition hover:border-[#c8bba9]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8a6a45]">
                      <span>Mid-day</span>
                      <span className="flex items-center gap-1 text-[#59655e]">
                        <Clock size={11} /> 11:30 AM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#24352d]">
                      Hands-on Science & Nature
                    </p>
                    <p className="mt-1 text-[11px] text-[#756d63]">
                      Exploration & outdoor study
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#e6dfd4] bg-[#fcfaf7] p-3 transition hover:border-[#c8bba9]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8a6a45]">
                      <span>Afternoon</span>
                      <span className="flex items-center gap-1 text-[#59655e]">
                        <Clock size={11} /> 2:00 PM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#24352d]">
                      Independent Project
                    </p>
                    <p className="mt-1 text-[11px] text-[#756d63]">
                      Art, building, or reading
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#d8d0c4] bg-[#fcfaf7] py-2.5 text-xs font-semibold text-[#30483b] transition hover:border-[#30483b] hover:bg-white"
              >
                <Plus size={14} /> Add Activity
              </button>
            </div>
          ))}
        </section>

        {/* Weekly Tips / Rhythm Overview */}
        <section className="mt-8 rounded-3xl border border-[#ddd5c8] bg-[#30483b] p-8 text-white shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#d9c7a9]" />
                <h3 className="font-display text-xl font-bold">
                  Flexibility is Key
                </h3>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                Your Beaver Den schedule is built to adapt to your family&apos;s daily rhythm—not tie you down. Adjust times and subjects as needed to fit your child&apos;s energy levels.
              </p>
            </div>
            <Link
              href="/dashboard/plans"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#d9c7a9] px-6 py-3 text-sm font-semibold text-[#30483b] transition hover:bg-white"
            >
              View Learning Plans <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}