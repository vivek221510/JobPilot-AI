import "dotenv/config";
import { readFile } from "node:fs/promises";

import { extractPdfText } from "../utils/extractPdfText.js";
import { matchResumeToJob } from "../services/ai.service.js";

const main = async () => {
  try {
    // Step 1: Read your existing test resume PDF
    const pdfBuffer = await readFile("./test-resume.pdf");

    // Step 2: Extract the resume text
    const resumeText = await extractPdfText(pdfBuffer);

    // Step 3: Provide a sample job description
    const jobDescription = `
        Software Development Engineer

        Requirements:
        - Proficiency in Java or Python.
        - Knowledge of Data Structures and Algorithms.
        - Experience with REST APIs and backend development.
        - Knowledge of SQL and relational databases.
        - Understanding of testing and debugging.

        Responsibilities:
        - Develop and maintain backend services.
        - Design and implement REST APIs.
        - Write unit tests and debug applications.
        - Collaborate with the engineering team.

        Qualifications:
        - Bachelor's degree in Computer Science or a related field.
        - Strong problem-solving and communication skills.
        `;

    // Step 4: Compare the resume with the job description
    const result = await matchResumeToJob(resumeText, jobDescription);

    // Step 5: Display the result
    console.log("Resume–Job Matching Result:\n");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Resume matching failed:", error.message);
  }
};

main();
