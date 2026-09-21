import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  Baby,
  CalendarDays,
  Plus,
  UserRound,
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
      errorMessage = "Please enter the child's first name.";
      break;

    case "no_family":
      errorMessage =
        "Your account is not connected to a family yet. Please complete your family setup first.";
      break;

    case "insert_failed":
      errorMessage = "We couldn't add the child. Please try again.";
      break;
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
      <header className="border-b border-[#ddd5c8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <Link
              href="/dashboard"
              className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-[#8a6a45] transition hover:text-[#30483b]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-semibold tracking-tight">
              My Children
            </h1>

            <p className="mt-1 text-sm text-[#756d63]">
              Manage the children in your homeschool family.
            </p>
          </div>

          <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ed] text-[#30483b] sm:flex">
            <UsersIcon />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Your Family
              </p>

              <h2 className="mt-1 text-2xl font-semibold">Children</h2>

              <p className="mt-2 text-sm leading-6 text-[#756d63]">
                These children are connected to your homeschool family.
              </p>
            </div>

            {children.length > 0 ? (
              <div className="space-y-4">
                {children.map((child) => (
                  <Link
                    key={child.id}
                    href={`/dashboard/children/${child.id}`}
                    className="group block rounded-2xl border border-[#ddd5c8] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#c8bba9] hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eef2ed] text-[#30483b] transition group-hover:bg-[#e5ebe5]">
                        <UserRound size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-semibold text-[#24352d]">
                          {child.first_name} {child.last_name || ""}
                        </h3>

                        {child.date_of_birth ? (
                          <p className="mt-1 flex items-center gap-2 text-sm text-[#756d63]">
                            <CalendarDays size={15} />
                            {new Date(
                              `${child.date_of_birth}T00:00:00`
                            ).toLocaleDateString()}
                          </p>
                        ) : (
                          <p className="mt-1 text-sm text-[#756d63]">
                            Date of birth not added
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-sm font-semibold text-[#8a6a45] transition group-hover:text-[#30483b]">
                        View Profile →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d8d0c4] bg-white p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef2ed] text-[#30483b]">
                  <Baby size={27} />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  No children yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#756d63]">
                  Add your first child using the form. Once they're added,
                  we'll build out their personalized homeschool profile.
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="rounded-2xl border border-[#ddd5c8] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ed] text-[#30483b]">
                <Plus size={22} />
              </div>

              <h2 className="mt-5 text-xl font-semibold">Add a Child</h2>

              <p className="mt-2 text-sm leading-6 text-[#756d63]">
                Start with the basics. We can add assessments, learning goals,
                and a personalized blueprint afterward.
              </p>

              <form action={addChild} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="first_name"
                    className="mb-2 block text-sm font-medium"
                  >
                    First name
                  </label>

                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    required
                    placeholder="First name"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition placeholder:text-[#a39a8e] focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="last_name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Last name
                  </label>

                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    placeholder="Last name"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition placeholder:text-[#a39a8e] focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="date_of_birth"
                    className="mb-2 block text-sm font-medium"
                  >
                    Date of birth
                  </label>

                  <input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24352d]"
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

function UsersIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}