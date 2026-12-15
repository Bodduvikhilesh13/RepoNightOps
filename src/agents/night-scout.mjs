import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE = new Set([
  "node_modules", ".git", "dist", "coverage", ".next"
]);

async function scanDirectory(directory, results = []) {
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORE.has(entry.name)) continue;

    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(ROOT, fullPath);

    if (entry.isDirectory()) {
      await scanDirectory(fullPath, results);
    } else if (entry.isFile()) {
      const stat = await fs.stat(fullPath);

      results.push({
        file: relativePath,
        sizeBytes: stat.size
      });
    }
  }

  return results;
}

async function main() {
  const files = await scanDirectory(ROOT);

  const report = {
    project: path.basename(ROOT),
    scannedAt: new Date().toISOString(),
    totalFiles: files.length,
    files
  };

  const filename = `scan-${Date.now()}.json`;
  const outputPath = path.join(ROOT, "runs", filename);

  await fs.writeFile(outputPath, JSON.stringify(report, null, 2));

  console.log("===== NIGHT SCOUT SCAN =====");
  console.log("Project:", report.project);
  console.log("Files found:", report.totalFiles);
  console.log("Report saved:", outputPath);
  console.log("\nFiles:");
  for (const file of files) console.log("-", file.file);
}

main().catch(error => {
  console.error("Scanner failed:", error);
  process.exitCode = 1;
});
