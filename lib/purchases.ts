// Shared helper: has this family paid for a package?
export async function getPaidPurchase(supabase: any, familyId: string) {
  const { data } = await supabase
    .from("purchases")
    .select("id, package, created_at")
    .eq("family_id", familyId)
    .eq("status", "paid")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data as { id: string; package: string; created_at: string } | null;
}