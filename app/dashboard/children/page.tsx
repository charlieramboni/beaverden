import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  Baby,
  CalendarDays,
  ClipboardList,
  Plus,
  UserRound,
  Users,
} from "lucide-react";

async function addChild(formData: FormData) {
  "use server";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const firstName = String(formData.get("first_name") || "").trim();
  const lastName = String(formData.get("last_name") || "").trim();
  const dateOfBirth = String(formData.get("date_of_birth") || "").trim();

  if (!firstName) {
    redirect("/dashboard/children?error=first_name_required");
  }

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.family_id) {
    redirect("/dashboard/children?error=no_family");
  }

  const { error } = await supabase.from("children").insert({
    family_id: membership.family_id,
    first_name: firstName,
    last_name: lastName || null,
    date_of_birth: dateOfBirth || null,
  });

  if (error) {
    console.error("Error adding child:", error);
    redirect("/dashboard/children?error=insert_failed");
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/children");
  redirect("/dashboard/children");
}

export default async function ChildrenPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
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

  let children: {
    id: string;
    first_name: string;
    last_name: string | null;
    date_of_birth: string | null;
  }[] = [];

  if (membership?.family_id) {
    const { data } = await supabase
      .from("children")
      .select("id, first_name, last_name, date_of_birth")
      .eq("family_id", membership.family_id)
      .order("first_name", { ascending: true });

    children = data || [];
  }

  const params = await searchParams;
  let errorMessage = "";

  switch (params.error) {
    case "first_name_required":
      errorMessage = "Please enter your child's first name.";
      break;
    case "no_family":
      errorMessage =
        "Your account is not connected to a family yet. Please complete your family setup first.";
      break;
    case "insert_failed":
      errorMessage = "We couldn't add your child profile. Please try again.";
      break;
  }

  return (
    <main className="min-h-screen bg-den-paper text-den-dark">
      <header className="border-b border-den-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div>
            <Link
              href="/dashboard"
              className="mb-2 inline-flex items-center gap-2 text-xs font-semibold text-den-gold transition hover:text-den-forest"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
            <h1 className="font-display text-2xl font-bold tracking-tight text-den-forest">
              My Children
            </h1>
            <p className="mt-1 text-sm text-den-muted">
              Manage student profiles and learning assessments in your family.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-den-sand text-den-forest sm:flex">
            <Users size={22} />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Children List */}
          <div>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-den-gold">
                Your Family
              </p>
              <h2 className="mt-1 font-display text-xl text-den-forest">
                Children ({children.length})
              </h2>
              <p className="mt-1 text-sm text-den-muted">
                Each child has an individual profile, 20-question intake, and personalized blueprint.
              </p>
            </div>

            {children.length > 0 ? (
              <div className="space-y-4">
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="rounded-3xl border border-den-border bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-den-sand text-den-forest">
                          <UserRound size={22} />
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-den-dark">
                            {child.first_name} {child.last_name || ""}
                          </h3>

                          {child.date_of_birth ? (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-den-muted">
                              <CalendarDays size={14} />
                              Born{" "}
                              {new Date(
                                `${child.date_of_birth}T00:00:00`
                              ).toLocaleDateString()}
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-den-muted">
                              Date of birth not set
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/homeschool/start-here?child=${child.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-den-border bg-den-paper px-3.5 py-2 text-xs font-bold text-den-gold hover:bg-white"
                        >
                          <ClipboardList size={14} /> Intake Questionnaire
                        </Link>

                        <Link
                          href={`/dashboard/children/${child.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-den-forest px-4 py-2 text-xs font-bold text-white transition hover:bg-den-dark"
                        >
                          View Profile →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#D8C9B0] bg-white p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-den-sand text-den-forest">
                  <Baby size={28} />
                </div>
                <h3 className="mt-5 font-display text-lg text-den-forest">
                  No children added yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-den-muted">
                  Add your child using the form on the right. Once added, Bria will build out their individual intake and learning blueprint.
                </p>
              </div>
            )}
          </div>

          {/* Add Child Form */}
          <div>
            <div className="rounded-3xl border border-den-border bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-den-sand text-den-forest">
                <Plus size={22} />
              </div>

              <h2 className="mt-5 font-display text-lg text-den-forest">
                Add a Child
              </h2>
              <p className="mt-1 text-xs leading-5 text-den-muted">
                Start with basic details to unlock their personalized intake questionnaire and blueprint.
              </p>

              <form action={addChild} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="first_name"
                    className="block text-xs font-bold uppercase tracking-wider text-den-gold"
                  >
                    First name
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    required
                    placeholder="Child's first name"
                    className="mt-2 w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm text-den-dark outline-none focus:border-den-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="last_name"
                    className="block text-xs font-bold uppercase tracking-wider text-den-gold"
                  >
                    Last name
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    placeholder="Child's last name"
                    className="mt-2 w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm text-den-dark outline-none focus:border-den-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="date_of_birth"
                    className="block text-xs font-bold uppercase tracking-wider text-den-gold"
                  >
                    Date of birth
                  </label>
                  <input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    className="mt-2 w-full rounded-xl border border-den-border bg-den-paper px-4 py-3 text-sm text-den-dark outline-none focus:border-den-forest"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-den-forest px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-den-dark"
                >
                  <Plus size={18} />
                  Add Child
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}