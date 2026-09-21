import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { childId } = body;

    if (!childId) {
      return NextResponse.json(
        { error: "Child ID is required" },
        { status: 400 }
      );
    }

    // Verify family membership and child ownership
    const { data: membership } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("profile_id", user.id)
      .limit(1)
      .maybeSingle();

    if (!membership?.family_id) {
      return NextResponse.json(
        { error: "Family setup incomplete" },
        { status: 403 }
      );
    }

    const { data: child } = await supabase
      .from("children")
      .select("id, first_name")
      .eq("id", childId)
      .eq("family_id", membership.family_id)
      .maybeSingle();

    if (!child) {
      return NextResponse.json(
        { error: "Child profile not found" },
        { status: 404 }
      );
    }

    // Fetch assessment and child profile details
    const [{ data: assessment }, { data: childProfile }] = await Promise.all([
      supabase
        .from("assessments")
        .select("assessment_data")
        .eq("child_id", child.id)
        .maybeSingle(),
      supabase
        .from("child_profiles")
        .select("profile_data")
        .eq("child_id", child.id)
        .maybeSingle(),
    ]);

    const assessmentData =
      (assessment?.assessment_data as Record<string, string>) || {};
    const profileData =
      (childProfile?.profile_data as Record<string, string>) || {};

    // Construct tailored educational blueprint data
    const generatedBlueprint = {
      summary: `Tailored educational blueprint for ${child.first_name}, emphasizing ${
        assessmentData.learning_style || "visual and practical"
      } learning methodologies.`,
      subjects: [
        `Mathematics: Target level - ${
          assessmentData.math_level || "Grade appropriate standard"
        }`,
        `Language Arts & Reading: ${
          assessmentData.reading_level || "Independent reading and literacy focus"
        }`,
        `Science & Discovery: Applied concepts through ${
          profileData.interests || "hands-on projects"
        }`,
        `Social Studies: Custom themes aligned with key goals`,
      ],
      strengths_focus: profileData.strengths || "Creative problem solving and critical thinking",
      challenges_addressed: assessmentData.challenges || "Targeted support for identified subject hurdles",
      notes: assessmentData.notes || "",
    };

    // Upsert into blueprints table
    const { data: existingBlueprint } = await supabase
      .from("blueprints")
      .select("id")
      .eq("child_id", child.id)
      .maybeSingle();

    if (existingBlueprint) {
      await supabase
        .from("blueprints")
        .update({
          blueprint_data: generatedBlueprint,
          status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingBlueprint.id);
    } else {
      await supabase.from("blueprints").insert({
        child_id: child.id,
        blueprint_data: generatedBlueprint,
        status: "active",
      });
    }

    return NextResponse.json({ success: true, blueprint: generatedBlueprint });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to generate blueprint" },
      { status: 500 }
    );
  }
}