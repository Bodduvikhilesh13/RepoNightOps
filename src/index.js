async function main() {
  const response = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qwen2.5:3b",
      messages: [
        { role: "user", content: "You are RepoNightOps. Reply with one short sentence introducing yourself." }
      ],
      stream: false
    })
  });

  const data = await response.json();
  console.log("\nAI RESPONSE:");
  console.log(data.message.content);
}

main().catch(console.error);
