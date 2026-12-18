import { NextResponse } from "next/server";

// Retired. This route used to return only a short summary, four recommendations
// and a one-line-per-day rhythm. The full curriculum engine is now
// POST /api/curriculum/generate-step (year plan, every week, summer track).
export async function POST() {
  return NextResponse.json(
    { error: "This endpoint has been replaced by /api/curriculum/generate-step." },
    { status: 410 }
  );
}
