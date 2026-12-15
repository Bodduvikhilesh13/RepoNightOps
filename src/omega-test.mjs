import { agent, runAgent } from "@future-agi/omega-sdk";
import { createOllamaChatProvider } from "@future-agi/omega-core";

async function main() {
  const model = createOllamaChatProvider({
    id: "ollama-local",
    model: "qwen2.5:3b",
    baseUrl: "http://localhost:11434"
  });

  const nightScout = agent({
    id: "night-scout",
    name: "RepoNightOps Night Scout",
    instructions: `
      You are the Night Scout for RepoNightOps.
      You help inspect software repositories and identify maintenance risks.
      Be honest. Never claim to have inspected files or run tests unless you actually have.
      Give clear, concise answers.
    `,
    model: model.id
  });

  const result = await runAgent(
    nightScout,
    "Introduce yourself and explain your role in RepoNightOps in two sentences.",
    { providers: [model] }
  );

  console.log("\n===== OMEGA AGENT RESPONSE =====\n");
  console.log(result.content);
  console.log("\n===== OMEGA TEST SUCCESSFUL =====");
}

main().catch((error) => {
  console.error("\nOMEGA TEST FAILED:");
  console.error(error);
  process.exitCode = 1;
});
