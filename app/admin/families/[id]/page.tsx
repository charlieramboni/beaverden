import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Trash2, GraduationCap, ClipboardList } from "lucide-react";

export default async function AdminFamilyDetailPage({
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

  const { data: family } = await supabase
    .from("families")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!family) {
    redirect("/admin");
  }

  const { data: children } = await supabase
    .from("children")
    .select("*")
    .eq("family_id", family.id)
    .order("first_name", { ascending: true });

  async function deleteChild(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const childId = String(formData.get("child_id"));
    const familyId = String(formData.get("family_id"));

    // Remove child and associated student data
    await supabase.from("assessments").delete().eq("child_id", childId);
    await supabase.from("blueprints").delete().eq("child_id", childId);
    await supabase.from("children").delete().eq("id", childId);

    revalidatePath(`/admin/families/${familyId}`);
    revalidatePath("/admin");
    redirect(`/admin/families/${familyId}`);
  }

  return (
    <main className="min-h-screen bg-[#FDF5E6] text-[#24352d]">
      <header className="border-b border-[#E8DCC4] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#A0522D] hover:underline"
          >
            <ArrowLeft size={16} /> Back to Admin Dashboard
          </Link>
          <span className="rounded-full bg-[#A7C7E7]/30 px-3 py-1 text-xs font-bold text-[#A0522D]">
            Family ID: {family.id.slice(0, 8)}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="rounded-3xl border border-[#E8DCC4] bg-white p-8 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#A0522D]/70">
            Homeschool Family
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#A0522D]">
            {family.name}
          </h1>
        </div>

        {/* Registered Children */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-[#A0522D]">
            Children & Student Workflows ({children?.length || 0})
          </h2>

          <div className="mt-6 space-y-4">
            {children && children.length > 0 ? (
              children.map((child) => (
                <div
                  key={child.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E8DCC4] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A7C7E7] text-[#A0522D]">
                      <GraduationCap size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#A0522D]">
                        {child.first_name} {child.last_name || ""}
                      </h3>
                      <p className="text-xs text-[#A0522D]/70">
                        Student profile active
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/assessments/${child.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DCC4] bg-[#FDF5E6] px-3.5 py-2 text-xs font-bold text-[#A0522D] hover:bg-[#77DD77]/20"
                    >
                      <ClipboardList size={14} /> View Assessment
                    </Link>

                    {/* Delete Child Button */}
                    <form action={deleteChild}>
                      <input type="hidden" name="child_id" value={child.id} />
                      <input type="hidden" name="family_id" value={family.id} />
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        title="Delete child profile"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E8DCC4] bg-white p-10 text-center text-sm text-[#A0522D]/70">
                No children registered under this family yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
