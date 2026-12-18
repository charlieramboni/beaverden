import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

// PDFs live in /private (NOT /public), so they can only be reached through this route.
const BASE_DIR = path.join(process.cwd(), "private", "BeaverDenFTS_K12_130_PDF_Library");

function safeDecode(segment: string) {
  if (!segment.includes("%")) return segment;
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  // Must be signed in
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { path: rawSegments } = await params;
  const segments = (rawSegments || []).map(safeDecode);

  // Block path traversal
  if (
    segments.length === 0 ||
    segments.some(
      (s) => s === "." || s === ".." || s.includes("/") || s.includes("\\") || s.includes("\0")
    )
  ) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const filePath = path.join(BASE_DIR, ...segments);

  if (!filePath.startsWith(BASE_DIR + path.sep) || !filePath.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const file = await readFile(filePath);
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${encodeURIComponent(path.basename(filePath))}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}