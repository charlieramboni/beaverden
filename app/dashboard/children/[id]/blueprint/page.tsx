import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, BookOpen, Compass, Sparkles, Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

type BlueprintData = {
  summary?: string;
  subjects?: string[];
  strengths_focus?: string;
  challenges_addressed?: string;
  notes?: string;
};

export default async function BlueprintPage({ params }: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) {
    redirect("/homeschool/family-setup");
  }

  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name")
    .eq("id", id)
    .eq("family_id", membership.family_id)
    .maybeSingle();

  if (!child) {
    notFound();
  }

  const { data: blueprint } = await supabase
    .from("blueprints")
    .select("*")
    .eq("child_id", child.id)
    .maybeSingle();

  const blueprintData = (blueprint?.blueprint_data as BlueprintData) || null;

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10 text-[#24352d]">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/dashboard/children/${child.id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {child.first_name}&apos;s Profile
        </Link>

        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b]">
              <Compass className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Educational Blueprint
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[#24352d]">
                {child.first_name}&apos;s Learning Plan
              </h1>
            </div>
          </div>
          <p className="mt-3 text-base leading-7 text-[#756d63]">
            A customized educational roadmap tailored around {child.first_name}&apos;s assessment results, learning styles, and core academic milestones.
          </p>
        </section>

        {blueprintData ? (
          <div className="mt-8 space-y-6">
            <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
              <div className="flex items-center gap-3 text-[#30483b]">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-xl font-bold">Core Focus & Objectives</h2>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#756d63]">
                {blueprintData.summary || "No custom summary available yet."}
              </p>
            </div>

            <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
              <div className="flex items-center gap-3 text-[#30483b]">
                <BookOpen className="h-5 w-5" />
                <h2 className="text-xl font-bold">Recommended Curriculum Focus</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {Array.isArray(blueprintData.subjects) && blueprintData.subjects.length > 0 ? (
                  blueprintData.subjects.map((item: string, idx: number) => (
                    <li
                      key={idx}
                      className="flex items-center gap-3 rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm font-medium text-[#24352d]"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef2ed] text-xs font-bold text-[#30483b]">
                        {idx + 1}
                      </span>
                      {item}
                    </li>
                  ))
                ) : (
                  <p className="text-sm text-[#756d63]">
                    No curriculum recommendations generated yet. Complete the assessment to update this section.
                  </p>
                )}
              </ul>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
                <div className="flex items-center gap-3 text-[#30483b]">
                  <Sparkles className="h-5 w-5 text-[#8a6a45]" />
                  <h2 className="text-xl font-bold">Strengths & Focus</h2>
                </div>
                <p className="mt-4 text-sm leading-6 text-[#756d63]">
                  {blueprintData.strengths_focus || "No strengths specified."}
                </p>
              </div>

              <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
                <div className="flex items-center gap-3 text-[#30483b]">
                  <Target className="h-5 w-5 text-[#8a6a45]" />
                  <h2 className="text-xl font-bold">Targeted Support Areas</h2>
                </div>
                <p className="mt-4 text-sm leading-6 text-[#756d63]">
                  {blueprintData.challenges_addressed || "No specific challenge areas highlighted."}
                </p>
              </div>
            </div>

            {blueprintData.notes && (
              <div className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-[#24352d]">Parent & Assessment Notes</h2>
                <p className="mt-4 text-sm leading-6 text-[#756d63]">
                  {blueprintData.notes}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-[#ddd5c8] bg-white p-10 text-center">
            <p className="text-base font-medium text-[#24352d]">
              No active blueprint generated for {child.first_name} yet.
            </p>
            <p className="mt-2 text-sm text-[#756d63]">
              Complete the initial assessment for this child to generate their personalized learning plan.
            </p>
            <Link
              href={`/dashboard/children/${child.id}/assessment`}
              className="mt-6 inline-flex items-center rounded-xl bg-[#30483b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24352d]"
            >
              Go to Assessment →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}