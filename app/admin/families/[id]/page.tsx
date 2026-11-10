import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  AlertCircle,
  ArrowLeft,
  Baby,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Home,
  User,
  Users,
} from "lucide-react";

type PageProps = {
  params: Promise<{ id: string }>;
};

type IntakeAnswer = {
  id?: number;
  category?: string;
  question?: string;
  answer?: string[];
};

export default async function AdminFamilyDetailPage({ params }: PageProps) {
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
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["admin", "staff"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: family } = await supabase
    .from("families")
    .select("id, name, created_at, created_by")
    .eq("id", id)
    .maybeSingle();

  if (!family) {
    notFound();
  }

  const [{ data: members }, { data: children }, { data: purchases }] =
    await Promise.all([
      supabase
        .from("family_members")
        .select("id, relationship, profile_id, profiles(full_name, first_name, role)")
        .eq("family_id", family.id),
      supabase
        .from("children")
        .select("id, first_name, last_name, date_of_birth, created_at")
        .eq("family_id", family.id)
        .order("first_name", { ascending: true }),
      supabase
        .from("purchases")
        .select("package, status, amount_total, currency, created_at")
        .eq("family_id", family.id)
        .order("created_at", { ascending: false }),
    ]);

  const childList = children || [];
  const childIds = childList.map((c) => c.id);

  let intakes: any[] = [];
  if (childIds.length > 0) {
    const { data: intakeData } = await supabase
      .from("intake_responses")
      .select("*")
      .in("child_id", childIds);

    intakes = intakeData || [];
  }

  const paidPurchase = (purchases || []).find((p) => p.status === "paid");
  const latestPurchase = purchases?.[0];

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
      <div className="mx-auto max-w-6xl space-y-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-den-forest hover:underline"
        >
          <ArrowLeft size={16} /> Back to Admin Dashboard
        </Link>

        {/* Family Header */}
        <section className="flex flex-col gap-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-terracotta/10 px-3 py-1 text-xs font-bold text-den-terracotta">
              <Home size={14} /> Family Management
            </span>
            <h1 className="mt-3 font-display text-xl leading-snug text-den-forest sm:text-2xl">
              {family.name || "Homeschool Family"}
            </h1>
            <p className="mt-2 text-sm text-den-muted">
              Created on {new Date(family.created_at).toLocaleDateString()}
            </p>
          </div>

          <div className="rounded-2xl border border-den-border bg-den-paper px-5 py-4 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-den-gold">Payment</p>
            {paidPurchase ? (
              <p className="mt-1 font-semibold text-green-700">
                Paid: {paidPurchase.package === "annual" ? "Annual" : "Semester"}
                {paidPurchase.amount_total
                  ? ` ($${(paidPurchase.amount_total / 100).toFixed(0)})`
                  : ""}
              </p>
            ) : latestPurchase ? (
              <p className="mt-1 font-semibold capitalize text-amber-700">
                {latestPurchase.status} ({latestPurchase.package})
              </p>
            ) : (
              <p className="mt-1 font-semibold text-den-muted">No package chosen yet</p>
            )}
          </div>
        </section>

        {/* Parent / Guardian Section */}
        <section className="rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-den-border pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-den-forest">
              <Users size={18} /> Parents & Guardians
            </h2>
            <span className="text-sm font-bold text-den-muted">
              {members?.length || 0} member(s)
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {members && members.length > 0 ? (
              members.map((member: any) => {
                const prof = Array.isArray(member.profiles)
                  ? member.profiles
                  : member.profiles;

                const name =
                  prof?.first_name || prof?.full_name || "Parent User";

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-2xl border border-den-border bg-den-paper p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-den-forest">
                        <User size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-den-dark">{name}</p>
                        <p className="text-xs capitalize text-den-muted">
                          {member.relationship || "Parent"}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm italic text-den-muted">
                No parent members linked yet.
              </p>
            )}
          </div>
        </section>

        {/* Children & Per-Child Intake Questionnaires */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-den-border pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-den-forest">
              <Baby size={18} /> Children & Intakes
            </h2>
            <span className="text-sm font-bold text-den-muted">
              {childList.length} child(ren)
            </span>
          </div>

          {childList.length > 0 ? (
            childList.map((child: any) => {
              const childIntake = intakes.find((i) => i.child_id === child.id);
              const answers: IntakeAnswer[] = Array.isArray(childIntake?.answers)
                ? childIntake.answers
                : [];

              return (
                <article
                  key={child.id}
                  className="overflow-hidden rounded-3xl border border-den-border bg-white shadow-sm"
                >
                  {/* Child Top Bar */}
                  <div className="flex flex-col gap-4 border-b border-den-border bg-den-paper p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-den-forest">
                        {child.first_name} {child.last_name || ""}
                      </h3>
                      {child.date_of_birth && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-den-muted">
                          <CalendarDays size={13} />
                          Born {new Date(`${child.date_of_birth}T00:00:00`).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {childIntake?.status === "submitted" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800">
                          <CheckCircle2 size={14} /> Intake Submitted
                        </span>
                      ) : childIntake ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
                          <Clock size={14} /> Intake In Progress
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600">
                          Intake Not Started
                        </span>
                      )}

                      <Link
                        href={`/admin/children/${child.id}`}
                        className="rounded-xl border border-den-border bg-white px-4 py-2 text-xs font-bold text-den-forest hover:bg-den-paper"
                      >
                        Manage Child →
                      </Link>
                    </div>
                  </div>

                  {/* Child Questionnaire Accordion / Details */}
                  <div className="p-6">
                    {childIntake ? (
                      <>
                        <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-den-muted">
                          <span>
                            Questions answered: <strong>{answers.length}</strong>
                          </span>
                          {childIntake.updated_at && (
                            <span>
                              Last updated:{" "}
                              <strong>
                                {new Date(childIntake.updated_at).toLocaleString()}
                              </strong>
                            </span>
                          )}
                        </div>

                        {answers.length > 0 ? (
                          <div className="space-y-4">
                            {answers.map((item, index) => {
                              const filled = (item.answer || []).filter(
                                (v) => v && v.trim()
                              );

                              return (
                                <div
                                  key={item.id ?? index}
                                  className="rounded-2xl border border-den-border bg-den-paper p-5"
                                >
                                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-den-gold">
                                      Question {item.id ?? index + 1}
                                    </span>
                                    {item.category && (
                                      <span className="text-xs font-semibold text-den-muted">
                                        {item.category}
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="text-sm font-bold text-den-dark">
                                    {item.question || `Question ${index + 1}`}
                                  </h4>

                                  <div className="mt-3">
                                    {filled.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {filled.map((value, i) => (
                                          <span
                                            key={i}
                                            className="rounded-lg bg-white px-3 py-2 text-sm text-den-dark shadow-xs"
                                          >
                                            {value}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-sm italic text-den-muted">
                                        No answer provided.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="rounded-xl bg-den-paper p-5 text-sm text-den-muted">
                            An intake record exists for {child.first_name}, but contains no answers yet.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#D8C9B0] bg-den-paper p-6 text-center">
                        <ClipboardList size={26} className="mx-auto text-den-gold" />
                        <p className="mt-3 font-semibold text-den-dark">
                          No intake questionnaire submitted for {child.first_name} yet.
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          ) : (
            <p className="rounded-2xl border border-dashed border-den-border bg-white p-6 text-sm italic text-den-muted">
              No children registered for this family yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}