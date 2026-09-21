import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminFamilyPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile || !["admin", "staff"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: family, error: familyError } = await supabase
    .from("families")
    .select("*")
    .eq("id", id)
    .single();

  if (familyError || !family) {
    redirect("/admin");
  }

  const { data: children } = await supabase
    .from("children")
    .select("*")
    .eq("family_id", id)
    .order("created_at", { ascending: true });

  const childIds = (children ?? []).map((child) => child.id);

  const { data: assessments } =
    childIds.length > 0
      ? await supabase
          .from("assessments")
          .select("id, child_id, status")
          .in("child_id", childIds)
      : { data: [] };

  const { data: blueprints } =
    childIds.length > 0
      ? await supabase
          .from("blueprints")
          .select("id, child_id, status")
          .in("child_id", childIds)
      : { data: [] };

  const assessmentList = assessments ?? [];
  const blueprintList = blueprints ?? [];

  const getAssessment = (childId: string) =>
    assessmentList.find((item) => item.child_id === childId);

  const getBlueprint = (childId: string) =>
    blueprintList.find((item) => item.child_id === childId);

  const completedAssessments = assessmentList.filter(
    (assessment) => assessment.status === "submitted"
  ).length;

  const completedBlueprints = blueprintList.filter(
    (blueprint) => blueprint.status === "active"
  ).length;

  const completedChildren = (children ?? []).filter((child) => {
    const assessment = getAssessment(child.id);
    const blueprint = getBlueprint(child.id);

    return (
      assessment?.status === "submitted" &&
      blueprint?.status === "active"
    );
  }).length;

  return (
    <main className="min-h-screen bg-[#f8f4ec] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            href="/admin"
            className="text-sm font-medium text-[#59655e] hover:text-[#30483b]"
          >
            ← Back to Admin Dashboard
          </Link>

          <div className="mt-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Beaver Den Staff
            </p>

            <h1 className="mt-2 text-4xl font-bold text-[#30483b]">
              {family.name}
            </h1>

            <p className="mt-2 text-[#756d63]">
              Family workspace
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <StatCard
            label="Children"
            value={children?.length ?? 0}
          />

          <StatCard
            label="Assessments Complete"
            value={completedAssessments}
          />

          <StatCard
            label="Blueprints Complete"
            value={completedBlueprints}
          />

          <StatCard
            label="Fully Complete"
            value={completedChildren}
          />
        </div>

        <section className="mt-8 rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
              Family Workspace
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#30483b]">
              Children
            </h2>

            <p className="mt-1 text-[#756d63]">
              Manage each child&apos;s profile, assessment, and homeschool
              blueprint from here.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {children && children.length > 0 ? (
              children.map((child) => {
                const assessment = getAssessment(child.id);
                const blueprint = getBlueprint(child.id);

                const assessmentComplete =
                  assessment?.status === "submitted";

                const blueprintComplete =
                  blueprint?.status === "active";

                let overallStatus = "Needs Assessment";
                let statusClass =
                  "bg-[#f3e6d2] text-[#8a6a45]";

                if (assessmentComplete && !blueprintComplete) {
                  overallStatus = "Blueprint Needed";
                  statusClass =
                    "bg-[#e6eee8] text-[#30483b]";
                }

                if (assessmentComplete && blueprintComplete) {
                  overallStatus = "Complete";
                  statusClass =
                    "bg-[#dce9df] text-[#30483b]";
                }

                return (
                  <div
                    key={child.id}
                    className="rounded-2xl border border-[#ddd5c8] bg-[#faf8f3] p-5"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold text-[#30483b]">
                            {child.first_name} {child.last_name}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}
                          >
                            {overallStatus}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#756d63]">
                          {child.grade_level && (
                            <span>
                              Grade {child.grade_level}
                            </span>
                          )}

                          <span>
                            Assessment:{" "}
                            <strong className="text-[#59655e]">
                              {assessmentComplete
                                ? "Complete"
                                : assessment
                                  ? "In Progress"
                                  : "Not Started"}
                            </strong>
                          </span>

                          <span>
                            Blueprint:{" "}
                            <strong className="text-[#59655e]">
                              {blueprintComplete
                                ? "Complete"
                                : blueprint
                                  ? "In Progress"
                                  : "Not Started"}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Link
                          href={`/admin/children/${child.id}`}
                          className="rounded-xl border border-[#cdbd9f] bg-white px-4 py-2.5 text-sm font-semibold text-[#30483b] transition hover:border-[#8a6a45] hover:bg-[#f8f4ec]"
                        >
                          Open Child
                        </Link>

                        <Link
                          href={`/admin/children/${child.id}/assessment`}
                          className="rounded-xl border border-[#cdbd9f] bg-white px-4 py-2.5 text-sm font-semibold text-[#8a6a45] transition hover:border-[#8a6a45] hover:bg-[#f8f4ec]"
                        >
                          {assessmentComplete
                            ? "Review Assessment"
                            : assessment
                              ? "Continue Assessment"
                              : "Start Assessment"}
                        </Link>

                        <Link
                          href={`/admin/children/${child.id}/blueprint`}
                          className="rounded-xl bg-[#30483b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                        >
                          {blueprintComplete
                            ? "View Blueprint"
                            : blueprint
                              ? "Continue Blueprint"
                              : "Start Blueprint"}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed border-[#ddd5c8] p-10 text-center">
                <p className="font-semibold text-[#30483b]">
                  No children added yet
                </p>

                <p className="mt-2 text-sm text-[#756d63]">
                  Add a child to begin building their homeschool profile.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold text-[#30483b]">
            Planning Workflow
          </h2>

          <p className="mt-1 text-sm text-[#756d63]">
            Each child moves through the same Beaver Den planning process.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <WorkflowStep
              number="1"
              title="Child Profile"
              description="Understand the child."
            />

            <WorkflowStep
              number="2"
              title="Assessment"
              description="Capture needs and goals."
            />

            <WorkflowStep
              number="3"
              title="Blueprint"
              description="Build the homeschool plan."
            />

            <WorkflowStep
              number="4"
              title="Complete"
              description="Finalize the family plan."
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm">
      <p className="text-sm text-[#756d63]">{label}</p>

      <p className="mt-1 text-3xl font-bold text-[#30483b]">
        {value}
      </p>
    </div>
  );
}

function WorkflowStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[#ddd5c8] bg-[#faf8f3] p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#30483b] text-sm font-bold text-white">
          {number}
        </div>

        <div>
          <p className="font-bold text-[#30483b]">{title}</p>

          <p className="mt-1 text-sm text-[#756d63]">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
