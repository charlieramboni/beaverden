import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Clock, Edit3, FileText, Home, LogOut, ShoppingBag, Sparkles } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, first_name, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin" && profile?.role !== "staff") {
    redirect("/dashboard");
  }

  const [{ data: submitted }, { data: blueprints }, { data: families }, { data: paidRows }, { data: notifications }] =
    await Promise.all([
      supabase
        .from("intake_responses")
        .select(
          "id, child_id, status, created_at, children(first_name, last_name, family_id, families(name))"
        )
        .eq("status", "submitted")
        .not("child_id", "is", null)
        .order("created_at", { ascending: false }),
      supabase.from("blueprints").select("child_id, status"),
      supabase
        .from("families")
        .select("id, name, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("purchases").select("family_id").eq("status", "paid"),
      supabase.from("admin_notifications").select("id, child_id, title, message, created_at, read_at").is("read_at", null).order("created_at", { ascending: false }).limit(10),
    ]);

  // A setup is "pending" until its blueprint is published (active).
  const statusByChild = new Map<string, string>(
    (blueprints || []).map((b: any) => [b.child_id, b.status])
  );
  const pending = (submitted || []).filter((a: any) => statusByChild.get(a.child_id) !== "active");
  const pendingCount = pending.length;
  const paidFamilies = new Set((paidRows || []).map((r: any) => r.family_id));

  const greeting = profile?.first_name || profile?.full_name || "Bria";

  return (
    <main className="min-h-screen bg-den-paper px-6 py-10 text-den-dark">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-den-terracotta/10 px-3 py-1 text-xs font-bold text-den-terracotta">
              <Sparkles size={14} /> {greeting}&apos;s Admin Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-den-forest sm:text-3xl">
              Admin Command Center
            </h1>
            <p className="mt-2 text-sm text-den-muted">
              Review assessments, build and publish blueprints, and manage the Journal and Finds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/journal"
              className="inline-flex items-center gap-2 rounded-xl bg-den-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-den-dark"
            >
              <Edit3 size={16} /> Journal Hub
            </Link>
            <Link
              href="/admin/finds"
              className="inline-flex items-center gap-2 rounded-xl bg-den-terracotta px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              <ShoppingBag size={16} /> Finds Hub
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-den-border bg-den-cream px-5 py-3 text-sm font-bold text-den-terracotta transition hover:bg-den-sand"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </form>
          </div>
        </div>

        <section className="space-y-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-den-border pb-4">
            <h2 className="text-lg font-bold text-den-forest">New Intake Notifications ({notifications?.length || 0})</h2>
          </div>
          {notifications && notifications.length > 0 ? (
            <div className="space-y-3">
              {notifications.map((notice: any) => (
                <Link key={notice.id} href={notice.child_id ? `/admin/children/${notice.child_id}/blueprint` : "/admin"} className="block rounded-xl border border-den-border bg-den-paper p-4 hover:border-den-forest">
                  <p className="text-sm font-bold text-den-forest">{notice.title}</p>
                  <p className="mt-1 text-sm text-den-muted">{notice.message}</p>
                  <p className="mt-2 text-xs text-den-gold">{new Date(notice.created_at).toLocaleString()} · Review questionnaire →</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm italic text-den-muted">No unread intake notifications.</p>
          )}
        </section>

        <section className="space-y-4 rounded-3xl border border-den-terracotta/30 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-den-border pb-4">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-den-terracotta" />
              <h2 className="text-lg font-bold text-den-forest">
                Pending Questionnaire Reviews ({pendingCount})
              </h2>
            </div>
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Action Needed
              </span>
            )}
          </div>

          {pendingCount > 0 ? (
            <div className="space-y-3">
              {pending.map((item: any) => {
                const bpStatus = statusByChild.get(item.child_id);
                const child = Array.isArray(item.children) ? item.children[0] : item.children;
                const family = Array.isArray(child?.families) ? child.families[0] : child?.families;
                const isPaid = paidFamilies.has(child?.family_id);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl border border-den-border bg-den-paper p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-den-forest">
                        {child?.first_name} {child?.last_name || ""}
                        {bpStatus === "draft" ? (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                            Draft ready to publish
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            New
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-den-muted">
                        Family:{" "}
                        <span className="font-semibold">{family?.name || "Homeschool Family"}</span>{" "}
                        · Submitted {new Date(item.created_at).toLocaleDateString()} ·{" "}
                        <span
                          className={
                            isPaid
                              ? "font-semibold text-green-700"
                              : "font-semibold text-amber-700"
                          }
                        >
                          {isPaid ? "Paid" : "Not paid"}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/children/${item.child_id}/blueprint`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-den-border bg-white px-3 py-2 text-sm font-bold text-den-muted hover:bg-den-paper"
                      >
                        <FileText size={14} /> Review Intake
                      </Link>
                      <Link
                        href={`/admin/children/${item.child_id}/blueprint`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-den-forest px-4 py-2 text-sm font-bold text-white hover:bg-den-dark"
                      >
                        <Sparkles size={14} />
                        {bpStatus === "draft" ? "Review & Publish →" : "Build Blueprint →"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-4 text-center text-sm italic text-den-muted">
              All submitted questionnaires have been reviewed and published.
            </p>
          )}
        </section>

        <section className="space-y-4 rounded-3xl border border-den-border bg-white p-8 shadow-sm">
          <h2 className="text-base font-bold text-den-forest">All Homeschool Families</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {families && families.length > 0 ? (
              families.map((fam: any) => (
                <Link
                  key={fam.id}
                  href={`/admin/families/${fam.id}`}
                  className="group rounded-2xl border border-den-border bg-den-paper p-5 transition hover:border-den-forest hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <Home size={18} className="text-den-gold" />
                    <span className="text-xs font-bold text-den-forest group-hover:underline">
                      View Family →
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-den-dark">
                    {fam.name || "Homeschool Family"}
                  </h3>
                  <p className="mt-1 text-xs text-den-muted">
                    Joined {new Date(fam.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-sm italic text-den-muted">No families registered yet.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}