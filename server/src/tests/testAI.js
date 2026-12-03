import "dotenv/config";
import { analyzeWithGemini } from "../services/ai.service.js";

const main = async () => {
  const prompt = `
        Explain what a REST API is in two simple sentences.
    `;

  const result = await analyzeWithGemini(prompt);

  console.log("Gemini response:\n");
  console.log(result);
};

main().catch((error) => {
  console.error("AI test failed:", error.message);
  process.exitCode = 1;
});
