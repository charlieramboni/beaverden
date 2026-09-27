import fs from 'fs';
import path from 'path';

const pdfsDir = path.join(process.cwd(), 'public', 'pdfs');
const outputDir = path.join(process.cwd(), 'data');

// Ensure data folder exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Function to scan folders recursively
function getPdfsRecursively(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);

  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getPdfsRecursively(filePath));
    } else if (file.toLowerCase().endsWith('.pdf')) {
      results.push(filePath);
    }
  });
  return results;
}

const allPdfPaths = getPdfsRecursively(pdfsDir);

// Build formatted manifest
const manifest = allPdfPaths.map((fullPath, index) => {
  const relativeToPublic = path
    .relative(path.join(process.cwd(), 'public'), fullPath)
    .replace(/\\/g, '/');

  const pathParts = relativeToPublic.split('/');

  const grade = pathParts[1] ? pathParts[1].replace(/_/g, ' ') : 'General';
  const subject = pathParts[2] ? pathParts[2].replace(/_/g, ' ') : 'General';
  const fileName = pathParts[pathParts.length - 1];

  // Clean title: "math-worksheet_1.pdf" -> "Math Worksheet 1"
  const cleanTitle = fileName
    .replace(/\.pdf\$/i, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: String(index + 1),
    title: cleanTitle,
    filename: fileName,
    grade: grade,
    category: subject,
    description: `${grade} resource for ${subject}.`,
    url: `/${relativeToPublic}`,
  };
});

fs.writeFileSync(
  path.join(outputDir, 'pdfs-manifest.json'),
  JSON.stringify(manifest, null, 2)
);

console.log(`✅ Successfully generated data/pdfs-manifest.json with ${manifest.length} PDFs!`);
