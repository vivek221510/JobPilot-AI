import "dotenv/config";
import { analyzeJobDescription } from "../services/ai.service.js";

const jobDescription = `
We are looking for a Software Engineer to develop reliable,
maintainable software features and components.

Responsibilities:
- Develop software features and write clean, maintainable code.
- Write unit tests and follow coding standards.
- Integrate AI and machine learning services into applications.
- Work with REST APIs and web services.
- Troubleshoot and debug software issues.
- Participate in code reviews.
- Contribute to automated testing and deployment pipelines.
- Collaborate with senior engineers and other team members.

Qualifications:
- Bachelor's degree in Computer Science, Engineering, or a related field.
- Proficiency in at least one programming language, such as Java,
  Python, or JavaScript.
- Basic knowledge of relational databases and SQL.
- Familiarity with REST APIs and web services.
- Understanding of version control, testing, and debugging.
- Strong problem-solving and communication skills.
- Familiarity with AI APIs is a plus.
`;

const main = async () => {
  try {
    const result = await analyzeJobDescription(jobDescription);

    console.log("Job Description Analysis:\n");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Job analysis failed:", error.message);
  }
};

main();
