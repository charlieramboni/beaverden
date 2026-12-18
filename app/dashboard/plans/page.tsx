import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Sparkles, UserRound } from "lucide-react";

export default async function DashboardPlansPage() {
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

  // Fetch children and their blueprint status
  const { data: children } = await supabase
    .from("children")
    .select("id, first_name, last_name, date_of_birth")
    .eq("family_id", membership.family_id)
    .order("first_name", { ascending: true });

  const childrenWithPlans = await Promise.all(
    (children || []).map(async (child) => {
      const [{ data: assessment }, { data: blueprint }] = await Promise.all([
        supabase.from("assessments").select("status").eq("child_id", child.id).maybeSingle(),
        supabase.from("blueprints").select("id, status, blueprint_data").eq("child_id", child.id).maybeSingle(),
      ]);

      return {
        ...child,
        assessmentStatus: assessment?.status || "not_started",
        blueprintStatus: blueprint?.status || "none",
        blueprintData: blueprint?.blueprint_data || null,
      };
    })
  );

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d] px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8a6a45] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header Hero */}
        <section className="rounded-3xl border border-[#ddd5c8] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b]">
              <BookOpen size={26} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Custom Learning Packages
              </p>
              <h1 className="font-display text-3xl font-bold text-[#24352d]">
                Bria&apos;s Custom Setups &amp; Blueprints
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#756d63]">
            Track the status of Bria&apos;s personalized homeschool build for each of your children.
          </p>
        </section>

        {/* Children Status Cards */}
        <div className="space-y-4">
          {childrenWithPlans.map((child) => (
            <div
              key={child.id}
              className="rounded-3xl border border-[#ddd5c8] bg-white p-7 shadow-sm space-y-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#eee7da] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2ed] text-[#30483b]">
                    <UserRound size={20} />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base text-[#24352d]">
                      {child.first_name} {child.last_name || ""}
                    </h2>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {child.blueprintStatus === "active" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3.5 py-1 text-xs font-bold text-green-800">
                      <CheckCircle2 size={14} /> Custom Package Active
                    </span>
                  ) : child.assessmentStatus === "submitted" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-800">
                      <Clock size={14} /> Bria is Crafting Blueprint...
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1 text-xs font-bold text-gray-700">
                      Assessment Needed
                    </span>
                  )}
                </div>
              </div>

              {/* Status Content Description */}
              <div>
                {child.blueprintStatus === "active" ? (
                  <div className="space-y-3">
                    <p className="text-xs leading-6 text-[#59655e]">
                      {child.blueprintData?.summary || "Custom educational setup published."}
                    </p>
                    <Link
                      href={`/dashboard/children/${child.id}/blueprint`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#30483b] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#24352d]"
                    >
                      View Published Blueprint →
                    </Link>
                  </div>
                ) : child.assessmentStatus === "submitted" ? (
                  <div className="rounded-2xl bg-[#f8f4ec] p-4 text-xs text-[#8a6a45] space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <Sparkles size={14} /> Assessment Received!
                    </p>
                    <p className="text-[#59655e]">
                      Bria has received {child.first_name}&apos;s assessment answers and is currently crafting their custom educational blueprint and subject pacing.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-[#59655e]">
                      Complete {child.first_name}&apos;s intake assessment to request your custom package from Bria.
                    </p>
                    <Link
                      href={`/dashboard/children/${child.id}/assessment`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#8a6a45] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#6e5335]"
                    >
                      Complete Assessment →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}