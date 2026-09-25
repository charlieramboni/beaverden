import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Plus,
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
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] transition hover:underline"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A7C7E7] text-[#A0522D]">
                  <CalendarDays size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                    Homeschool Rhythm
                  </p>
                  <h1 className="text-3xl font-extrabold tracking-tight text-[#A0522D]">
                    Weekly Schedule
                  </h1>
                </div>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-[#A0522D]/80">
                Organize lessons, field trips, independent work, and daily family rhythms for {family?.name || "your family"}.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#A7C7E7]/30 px-4 py-2 text-xs font-bold text-[#A0522D]">
                {childrenList.length} {childrenList.length === 1 ? "Child" : "Children"} Active
              </span>
            </div>
          </div>
        </section>

        {/* Children Quick Switch Filter */}
        {childrenList.length > 0 && (
          <section className="mt-8 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
              Filter View:
            </span>
            <span className="rounded-full bg-[#A0522D] px-4 py-2 text-xs font-bold text-white shadow-sm cursor-pointer">
              All Children
            </span>
            {childrenList.map((child) => (
              <span
                key={child.id}
                className="rounded-full border border-[#E8DCC4] bg-white px-4 py-2 text-xs font-bold text-[#A0522D] transition hover:bg-[#FDF5E6] cursor-pointer"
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
              className="rounded-2xl border border-[#E8DCC4] bg-white p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-4">
                  <h2 className="font-bold text-[#A0522D] text-base">
                    {day.label}
                  </h2>
                  <span className="text-xs text-[#A0522D]/60 font-bold">
                    {day.short}
                  </span>
                </div>

                {/* Sample Blocks */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] p-3 transition hover:border-[#A0522D]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#A0522D]">
                      <span>Morning</span>
                      <span className="flex items-center gap-1 text-[#A0522D]/70">
                        <Clock size={11} /> 9:00 AM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#A0522D]">
                      Math & Reading Focus
                    </p>
                    <p className="mt-1 text-[11px] text-[#A0522D]/70">
                      Core skill practice
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] p-3 transition hover:border-[#A0522D]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#A0522D]">
                      <span>Mid-day</span>
                      <span className="flex items-center gap-1 text-[#A0522D]/70">
                        <Clock size={11} /> 11:30 AM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#A0522D]">
                      Hands-on Science & Nature
                    </p>
                    <p className="mt-1 text-[11px] text-[#A0522D]/70">
                      Exploration & outdoor study
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] p-3 transition hover:border-[#A0522D]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#A0522D]">
                      <span>Afternoon</span>
                      <span className="flex items-center gap-1 text-[#A0522D]/70">
                        <Clock size={11} /> 2:00 PM
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#A0522D]">
                      Independent Project
                    </p>
                    <p className="mt-1 text-[11px] text-[#A0522D]/70">
                      Art, building, or reading
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] py-2.5 text-xs font-bold text-[#A0522D] transition hover:border-[#A0522D] hover:bg-white"
              >
                <Plus size={14} /> Add Activity
              </button>
            </div>
          ))}
        </section>

        {/* Weekly Tips / Rhythm Overview */}
        <section className="mt-8 rounded-3xl border border-[#E8DCC4] bg-[#A0522D] p-8 text-white shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#FFD700]" />
                <h3 className="text-xl font-bold">Flexibility is Key</h3>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                Your Beaver Den schedule is built to adapt to your family's daily rhythm—not tie you down. Adjust times and subjects as needed to fit your child's energy levels.
              </p>
            </div>
            <Link
              href="/plans"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FFD700] px-6 py-3 text-xs font-bold text-[#A0522D] transition hover:bg-white"
            >
              View Learning Plans <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}