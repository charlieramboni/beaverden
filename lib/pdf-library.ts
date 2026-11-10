import { readdir, stat } from "fs/promises";
import path from "path";

export const LIBRARY_DIR = path.join(process.cwd(), "private", "BeaverDenFTS_K12_130_PDF_Library");

export type LibraryItem = {
  file: string; // path inside the library folder, forward slashes
  title: string;
  grade: string;
  subject: string;
  size: string;
};

function clean(name: string) {
  return name
    .replace(/^\d+[\s._-]+/, "") // drop ordering prefixes like "01_"
    .replace(/_+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function gradeRank(grade: string) {
  const g = grade.toLowerCase();
  if (g.includes("pre")) return 0;
  if (g.includes("kinder") || /^k\b/.test(g)) return 1;
  const m = g.match(/\d+/);
  if (m) return 1 + Number(m[0]);
  return 100;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function walk(dir: string, rel: string[] = []): Promise<string[][]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[][] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    if (entry.isDirectory()) {
      out.push(...(await walk(path.join(dir, entry.name), [...rel, entry.name])));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      out.push([...rel, entry.name]);
    }
  }
  return out;
}

export async function listLibrary(): Promise<LibraryItem[]> {
  let files: string[][];
  try {
    files = await walk(LIBRARY_DIR);
  } catch (err) {
    console.error("PDF library folder not readable:", LIBRARY_DIR, err);
    return [];
  }

  const items = await Promise.all(
    files.map(async (segments) => {
      const filename = segments[segments.length - 1];
      const folders = segments.slice(0, -1);

      const grade = folders[0] ? clean(folders[0]) : "General";
      const subject = folders.length >= 2 ? folders.slice(1).map(clean).join(" / ") : "General";
      const title = clean(filename.replace(/\.pdf$/i, ""));

      let size = "";
      try {
        size = formatSize((await stat(path.join(LIBRARY_DIR, ...segments))).size);
      } catch {
        /* ignore */
      }

      return { file: segments.join("/"), title, grade, subject, size };
    })
  );

  return items.sort(
    (a, b) =>
      gradeRank(a.grade) - gradeRank(b.grade) ||
      a.grade.localeCompare(b.grade, undefined, { numeric: true }) ||
      a.subject.localeCompare(b.subject, undefined, { numeric: true }) ||
      a.title.localeCompare(b.title, undefined, { numeric: true })
  );
}