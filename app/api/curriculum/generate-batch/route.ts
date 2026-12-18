import { NextResponse } from "next/server";

// Retired. The two-weeks-at-a-time batch generator was replaced by
// POST /api/curriculum/generate-step, which plans the whole year first and then
// writes every week (and the summer track) one resumable step at a time.
export async function POST() {
  return NextResponse.json(
    { error: "This endpoint has been replaced by /api/curriculum/generate-step." },
    { status: 410 }
  );
}
