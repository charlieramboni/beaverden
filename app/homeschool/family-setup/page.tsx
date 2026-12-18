
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowRight, Home, Users } from "lucide-react";

type PackageName = "semester" | "annual";

function getPackage(value: FormDataEntryValue | string | null | undefined): PackageName | null {
  return value === "semester" || value === "annual" ? value : null;
}

async function createFamily(formData: FormData) {
  "use server";

  const packageName = getPackage(formData.get("package"));
  const packageQuery = packageName ? `?package=${packageName}` : "";

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const familyName = String(formData.get("family_name") || "").trim();
  const postalCode = String(formData.get("postal_code") || "").trim();
  const travelRadius = Number(formData.get("travel_radius_miles") || 25);

  if (!familyName) {
    redirect(`/homeschool/family-setup${packageQuery}${packageName ? "&" : "?"}error=name_required`);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    console.error("Error finding profile:", profileError);
    redirect(`/homeschool/family-setup${packageQuery}${packageName ? "&" : "?"}error=profile_missing`);
  }

  const { data: existingMembership, error: membershipError } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", profile.id)
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    console.error("Error checking family membership:", membershipError);
    redirect(`/homeschool/family-setup${packageQuery}${packageName ? "&" : "?"}error=membership_check`);
  }

  if (existingMembership?.family_id) {
    redirect(
      packageName
        ? `/homeschool/checkout?package=${packageName}`
        : "/dashboard"
    );
  }

  const { data: family, error: familyError } = await supabase
    .from("families")
    .insert({
      name: familyName,
      created_by: user.id,
      postal_code: postalCode || null,
      travel_radius_miles: Number.isInteger(travelRadius) && travelRadius >= 1 && travelRadius <= 250 ? travelRadius : 25,
    })
    .select("id")
    .single();

  if (familyError || !family) {
    console.error("Error creating family:", familyError);
    redirect(`/homeschool/family-setup${packageQuery}${packageName ? "&" : "?"}error=family_create`);
  }

  const { error: memberError } = await supabase
    .from("family_members")
    .insert({
      family_id: family.id,
      profile_id: profile.id,
      relationship: "parent",
    });

  if (memberError) {
    console.error("Error creating family membership:", memberError);
    await supabase.from("families").delete().eq("id", family.id);
    redirect(`/homeschool/family-setup${packageQuery}${packageName ? "&" : "?"}error=member_create`);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/children");

  redirect(
    packageName
      ? `/homeschool/checkout?package=${packageName}`
      : "/dashboard"
  );
}

export default async function FamilySetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; package?: string }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    redirect("/login");
  }

  const params = await searchParams;
  const packageName = getPackage(params.package);

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("profile_id", profile.id)
    .limit(1)
    .maybeSingle();

  if (membership?.family_id) {
    redirect(
      packageName
        ? `/homeschool/checkout?package=${packageName}`
        : "/dashboard"
    );
  }

  let errorMessage = "";

  switch (params.error) {
    case "name_required":
      errorMessage = "Please enter a name for your homeschool family.";
      break;
    case "profile_missing":
      errorMessage = "We couldn't find your account profile. Please sign out and sign back in.";
      break;
    case "membership_check":
      errorMessage = "We couldn't verify your family membership. Please try again.";
      break;
    case "family_create":
      errorMessage = "We couldn't create your family. Please try again.";
      break;
    case "member_create":
      errorMessage = "Your family was created, but we couldn't connect your account to it. Please try again.";
      break;
  }

  return (
    <main className="min-h-screen bg-[#f8f4ec] text-[#24352d]">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 py-12">
        <div className="grid w-full overflow-hidden rounded-3xl border border-[#ddd5c8] bg-white shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
          <div className="hidden bg-[#30483b] p-12 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                <Home size={24} />
              </div>

              <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-[#d8c5a8]">
                Beaver Den
              </p>

              <h1 className="mt-4 text-4xl font-semibold leading-tight">
                Build your homeschool around your family.
              </h1>

              <p className="mt-5 max-w-md text-base leading-7 text-[#d9e0da]">
                Your family is the foundation of everything we&apos;ll build in
                Beaver Den. Start by giving your homeschool a name.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-3">
                <Users size={20} className="text-[#d8c5a8]" />
                <span className="text-sm font-medium">What&apos;s next?</span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#d9e0da]">
                Once your family is created, you&apos;ll be able to add your
                children, build their profiles, complete assessments, and
                create personalized learning plans.
              </p>
            </div>
          </div>

          <div className="p-8 sm:p-12 lg:p-14">
            <div className="mx-auto max-w-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef2ed] text-[#30483b] lg:hidden">
                <Home size={24} />
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6a45] lg:mt-0">
                Step 1 of your setup
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                Create Your Homeschool
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#756d63]">
                Give your homeschool family a name. This is the space where
                you&apos;ll manage your children, learning plans, assessments, and
                progress.
              </p>

              {errorMessage && (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm leading-6 text-red-700">
                  {errorMessage}
                </div>
              )}

              <form action={createFamily} className="mt-8 space-y-6">
                <input
                  type="hidden"
                  name="package"
                  value={packageName ?? ""}
                />

                <div>
                  <label
                    htmlFor="family_name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Homeschool family name
                  </label>

                  <input
                    id="family_name"
                    name="family_name"
                    type="text"
                    required
                    autoFocus
                    placeholder="The Smith Family"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a39a8e] focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  />

                  <p className="mt-2 text-xs leading-5 text-[#8a8278]">
                    You can change this later.
                  </p>
                </div>

                <div className="mt-6">
                  <label htmlFor="postal_code" className="mb-2 block text-sm font-medium">
                    ZIP code / postal code
                  </label>
                  <input
                    id="postal_code"
                    name="postal_code"
                    type="text"
                    maxLength={12}
                    placeholder="e.g. 02720"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3.5 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  />
                  <p className="mt-2 text-xs leading-5 text-[#8a8278]">
                    Used to suggest nearby libraries, parks, museums, nature areas, and other learning opportunities. A street address is not needed.
                  </p>
                </div>

                <div className="mt-5">
                  <label htmlFor="travel_radius_miles" className="mb-2 block text-sm font-medium">
                    How far are you comfortable traveling?
                  </label>
                  <select
                    id="travel_radius_miles"
                    name="travel_radius_miles"
                    defaultValue="25"
                    className="w-full rounded-xl border border-[#d8d0c4] bg-[#fcfaf7] px-4 py-3.5 text-sm outline-none transition focus:border-[#8a6a45] focus:ring-2 focus:ring-[#8a6a45]/10"
                  >
                    <option value="5">Within 5 miles</option>
                    <option value="10">Within 10 miles</option>
                    <option value="25">Within 25 miles</option>
                    <option value="50">Within 50 miles</option>
                    <option value="100">Within 100 miles</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#30483b] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#24352d]"
                >
                  Create My Homeschool
                  <ArrowRight size={18} />
                </button>
              </form>

              <p className="mt-6 text-center text-xs leading-5 text-[#8a8278]">
                Your account will automatically become a parent member of
                this family.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
