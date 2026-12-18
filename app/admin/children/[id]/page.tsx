import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, GraduationCap, Sparkles, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminChildDetailPage({ params }: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Admin verification
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin" && profile?.role !== "staff") {
    redirect("/dashboard");
  }

  const { id } = await params;

  const { data: child } = await supabase
    .from("children")
    .select("id, family_id, first_name, last_name, date_of_birth, families(name)")
    .eq("id", id)
    .maybeSingle();

  if (!child) {
    notFound();
  }

  const [{ data: childProfile }, { data: assessment }, { data: blueprint }] = await Promise.all([
    supabase.from("child_profiles").select("*").eq("child_id", child.id).maybeSingle(),
    supabase.from("assessments").select("*").eq("child_id", child.id).maybeSingle(),
    supabase.from("blueprints").select("*").eq("child_id", child.id).maybeSingle(),
  ]);

  const familyName = (child.families as any)?.name || "Family";

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d] px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href={`/admin/families/${child.family_id}`}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to {familyName}
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-bold text-[#A0522D]">
              <UserRound size={14} /> Admin Child Overview
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#A0522D]">
              {child.first_name} {child.last_name || ""}
            </h1>
            <p className="mt-1 text-xs text-[#59655e]">
              Family: <span className="font-bold">{familyName}</span>
            </p>
          </div>

          <Link
            href={`/admin/children/${child.id}/blueprint`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A0522D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#804020]"
          >
            <Sparkles size={16} /> AI Blueprint Builder
          </Link>
        </section>

        {/* Status Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-[#A0522D]">Parent Profile Status</h3>
            <p className="text-xs text-[#59655e]">
              Status: <span className="font-bold capitalize">{childProfile?.status || "Not Started"}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-[#A0522D]">Assessment Status</h3>
            <p className="text-xs text-[#59655e]">
              Status: <span className="font-bold capitalize">{assessment?.status || "Not Started"}</span>
            </p>
            {assessment && (
              <Link
                href={`/admin/children/${child.id}/assessment`}
                className="inline-block mt-2 text-xs font-bold text-[#A0522D] hover:underline"
              >
                View Assessment Answers →
              </Link>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-[#A0522D]">Blueprint Status</h3>
            <p className="text-xs text-[#59655e]">
              Status: <span className="font-bold capitalize">{blueprint?.status || "Draft / Unassigned"}</span>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}