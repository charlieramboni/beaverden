// Returns a family-level package for general dashboard gating.
// Child-specific entitlement must be checked against purchases.child_id.
export async function getPaidPurchase(supabase: any, familyId: string) {
  const { data } = await supabase
    .from("purchases")
    .select("id, package, child_id, created_at")
    .eq("family_id", familyId)
    .eq("status", "paid")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data as { id: string; package: string; child_id: string | null; created_at: string } | null;
}
