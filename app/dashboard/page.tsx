import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  Plus,
  Star,
  UserRound,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const isStaff = profile?.role === "admin" || profile?.role === "staff";

  // Fetch family membership
  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id, families(id, name)")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  const family = membership?.families as any;

  // Fetch children if family exists
  const { data: children } = family?.id
    ? await supabase
        .from("children")
        .select("id, first_name, last_name")
        .eq("family_id", family.id)
        .order("first_name", { ascending: true })
    : { data: [] };

  const childrenList = children || [];

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
      <header className="border-b border-[#E8DCC4] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold text-[#A0522D]">
              Family Dashboard
            </h1>
            <p className="text-xs text-[#A0522D]/70">
              {family?.name || "The Beaver Den Workspace"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isStaff && (
              <Link
                href="/admin"
                className="rounded-xl border border-[#A0522D] bg-[#A0522D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#844223]"
              >
                Admin Workspace →
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome Hero */}
        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
            Welcome Back
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-[#A0522D]">
            {profile?.full_name || "Homeschool Family"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#A0522D]/80">
            Track student assessments, view custom blueprints, follow daily homeschool schedules, and explore Bria's latest journal entries and Amazon finds.
          </p>
        </div>

        {/* Quick Action Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Link
            href="/assessments"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <ClipboardList size={20} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#A0522D]">
              Student Assessments →
            </h3>
            <p className="mt-1 text-xs text-[#A0522D]/70">
              Complete or update learning style assessments for your children.
            </p>
          </Link>

          <Link
            href="/journal"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <BookOpen size={20} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#A0522D]">
              Bria's Journal →
            </h3>
            <p className="mt-1 text-xs text-[#A0522D]/70">
              Read weekly family recaps, reflections, and homeschool tips.
            </p>
          </Link>

          <Link
            href="/finds"
            className="group rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm transition hover:bg-[#FDF5E6]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A0522D] text-white transition group-hover:scale-105">
              <Star size={20} fill="currentColor" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#A0522D]">
              Beaver Den Finds →
            </h3>
            <p className="mt-1 text-xs text-[#A0522D]/70">
              Explore curated homeschool, organization, and home favorites.
            </p>
          </Link>
        </div>

        {/* Children Management Section */}
        <div className="mt-10 rounded-2xl border border-[#E8DCC4] bg-white p-7 shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#E8DCC4] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#A0522D]/70">
                Students
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#A0522D]">
                Your Registered Children ({childrenList.length})
              </h3>
            </div>

            <Link
              href="/dashboard/children/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A0522D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#844223]"
            >
              <Plus size={16} /> Add Child Profile
            </Link>
          </div>

          {childrenList.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {childrenList.map((child) => (
                <div
                  key={child.id}
                  className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                      <GraduationCap size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#A0522D]">
                        {child.first_name} {child.last_name || ""}
                      </h4>
                      <p className="text-[10px] font-bold text-[#A0522D]/70">
                        Student Profile
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E8DCC4] pt-4">
                    <Link
                      href={`/dashboard/children/${child.id}/assessment`}
                      className="text-xs font-bold text-[#A0522D] hover:underline"
                    >
                      Assessment →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                <UserRound size={22} />
              </div>
              <h4 className="mt-4 font-bold text-[#A0522D]">
                No Children Added Yet
              </h4>
              <p className="mt-1 text-xs text-[#A0522D]/70">
                Click "Add Child Profile" above to get started with evaluations.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}