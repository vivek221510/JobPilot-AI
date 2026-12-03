import fs from "node:fs/promises";
import { extractPdfText } from "../utils/extractPdfText.js";

const main = async () => {
  const fileBuffer = await fs.readFile("./test-resume.pdf");
  const text = await extractPdfText(fileBuffer);

  console.log("Extracted resume text:\n");
  console.log(text);
};

main().catch((error) => {
  console.error("PDF extraction failed:", error.message);
});
