import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, BookOpen, CheckCircle2, GraduationCap, Sparkles } from "lucide-react";

export default async function ChildBlueprintViewPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name, family_id")
    .eq("id", params.id)
    .single();

  if (!child) {
    redirect("/dashboard");
  }

  const { data: blueprint } = await supabase
    .from("blueprints")
    .select("*")
    .eq("child_id", child.id)
    .maybeSingle();

  const bpData = (blueprint?.blueprint_data || blueprint?.blueprint || {}) as Record<
    string,
    any
  >;

  return (
    <main className="min-h-screen bg-[#FDF5E6] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/plans"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#A0522D] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Learning Plans
        </Link>

        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A7C7E7] text-[#A0522D]">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                  Educational Blueprint
                </p>
                <h1 className="text-2xl font-extrabold text-[#A0522D]">
                  {child.first_name}'s Learning Plan
                </h1>
              </div>
            </div>

            {blueprint?.status === "active" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#77DD77] bg-[#77DD77]/20 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                <CheckCircle2 size={14} /> Active Blueprint
              </span>
            ) : (
              <span className="rounded-full bg-[#A7C7E7]/30 px-3.5 py-1.5 text-xs font-bold text-[#A0522D]">
                In Preparation
              </span>
            )}
          </div>

          {blueprint ? (
            <div className="mt-8 space-y-6">
              <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                  Blueprint Overview
                </p>
                <p className="mt-2 text-sm leading-7 font-bold text-[#A0522D]">
                  {bpData.summary ||
                    `Tailored homeschool recommendations and core subject goals built for ${child.first_name}.`}
                </p>
              </div>

              {bpData.subjects && bpData.subjects.length > 0 && (
                <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                    Curriculum Focus
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {bpData.subjects.map((s: string, idx: number) => (
                      <span
                        key={idx}
                        className="rounded-xl border border-[#E8DCC4] bg-white px-4 py-2 text-xs font-bold text-[#A0522D]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                    Strengths Focus
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#A0522D]">
                    {bpData.strengths_focus || "Creative problem solving & hands-on projects"}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                    Target Support Areas
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#A0522D]">
                    {bpData.challenges_addressed || "Custom learning pacing"}
                  </p>
                </div>
              </div>

              {bpData.notes && (
                <div className="rounded-2xl border border-[#E8DCC4] bg-[#FDF5E6] p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
                    Bria's Personal Notes
                  </p>
                  <p className="mt-2 text-xs leading-6 font-bold text-[#A0522D]">
                    {bpData.notes}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-[#E8DCC4] bg-[#FDF5E6] p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#FFD700]" />
              <p className="mt-3 text-sm font-bold text-[#A0522D]">
                Blueprint Under Construction
              </p>
              <p className="mt-1 text-xs text-[#A0522D]/70">
                Bria is reviewing {child.first_name}'s assessment and preparing their custom blueprint. Check back soon!
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}