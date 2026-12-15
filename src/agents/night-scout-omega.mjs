import fs from "node:fs/promises";
import path from "node:path";
import { agent, runAgent } from "@future-agi/omega-sdk";
import { createOllamaChatProvider } from "@future-agi/omega-core";

async function main() {
  const runsDir = path.join(process.cwd(), "runs");

  const reports = (await fs.readdir(runsDir))
    .filter(name => name.startsWith("scan-") && name.endsWith(".json"))
    .sort()
    .reverse();

  if (reports.length === 0) {
    throw new Error("No scan report found. Run the Night Scout scanner first.");
  }

  const report = await fs.readFile(
    path.join(runsDir, reports[0]),
    "utf8"
  );

  const model = createOllamaChatProvider({
    id: "ollama-local",
    model: "qwen2.5:3b",
    baseUrl: "http://localhost:11434"
  });

  const nightScout = agent({
    id: "night-scout",
    name: "RepoNightOps Night Scout",
    instructions: `
      You are a careful repository maintenance analyst.
      Analyze the supplied repository scan report.
      Identify missing important project files, possible maintenance risks,
      and sensible next steps.
      Distinguish confirmed facts from suspicions.
      Do not claim that you inspected source code or ran tests.
      Return a concise report with:
      1. Repository overview
      2. Findings
      3. Risk levels
      4. Recommended next actions
    `,
    model: model.id
  });

  const result = await runAgent(
    nightScout,
    `Analyze this repository scan report:\n${report}`,
    { providers: [model] }
  );

  const output = [
    "REPO NIGHT OPS - NIGHT SCOUT REPORT",
    `Generated: ${new Date().toISOString()}`,
    "",
    result.content
  ].join("\n");

  const filename = `night-scout-${Date.now()}.md`;
  await fs.writeFile(path.join(runsDir, filename), output);

  console.log("\n===== NIGHT SCOUT ANALYSIS =====\n");
  console.log(result.content);
  console.log("\nSaved report:", filename);
}

main().catch(error => {
  console.error("Night Scout failed:", error);
  process.exitCode = 1;
});
