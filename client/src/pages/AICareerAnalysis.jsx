import { useEffect, useState } from "react";
import api from "../api/axios";

function AICareerAnalysis() {
  const [jobDescription, setJobDescription] = useState("");
  const [selectedResume, setSelectedResume] = useState("");

  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);

  const [jobAnalysis, setJobAnalysis] = useState(null);
  const [analyzingJob, setAnalyzingJob] = useState(false);
  const [error, setError] = useState("");

  const [matchResult, setMatchResult] = useState(null);
  const [matchingResume, setMatchingResume] = useState(false);
  const [matchError, setMatchError] = useState("");

  async function handleMatchResume() {
    try {
      setMatchError("");
      setMatchResult(null);
      setMatchingResume(true);

      const res = await api.post("/ai/match-resume", {
        resumeId: selectedResume,
        jobDescription,
      });

      setMatchResult(res.data.data);
    } catch (error) {
      console.error("RESUME MATCHING ERROR:", error);
      setMatchError(
        error.response?.data?.message ||
          error.message ||
          "Failed to match resume.",
      );
    } finally {
      setMatchingResume(false);
    }
  }

  async function handleAnaylzeJob() {
    try {
      setError("");
      setJobAnalysis(null);
      setAnalyzingJob(true);

      const res = await api.post("/ai/analyze-job", {
        jobDescription,
      });

      setJobAnalysis(res.data.data);
    } catch (err) {
      console.error("AI ANALYSIS ERROR:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "---------Failed to analyze job description",
      );
    } finally {
      setAnalyzingJob(false);
    }
  }

  useEffect(() => {
    async function fetchResumes() {
      try {
        const response = await api.get("/resumes");
        setResumes(response.data.data);
      } catch (err) {
        console.error("Failed to fetch resumes:", err);
      } finally {
        setLoadingResumes(false);
      }
    }
    fetchResumes();
  }, []);

  return (
    <div className="dashboard-layout ai-analysis-page">
      {/* Sidebar */}
      <aside className="sidebar">
        <a href="/dashboard" className="dashboard-brand">
          JobPilot AI
        </a>

        <nav className="sidebar-nav">
          <a href="/dashboard" className="nav-item">
            Dashboard
          </a>

          <a href="/resumes" className="nav-item">
            My Resumes
          </a>

          <a href="/ai-analysis" className="nav-item active">
            AI Career Analysis
          </a>

          <a href="/analysis-history" className="nav-item">
            Analysis History
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">AI POWERED CAREER TOOLS</p>
            <h1>AI Career Analysis</h1>
            <p className="dashboard-subtitle">
              Understand job requirements and discover how well your resume
              matches.
            </p>
          </div>
        </header>

        {/* Job Description Input */}
        <section className="analysis-section">
          <div className="overview-heading">
            <h2>Job Description</h2>
            <p>Paste the job description you want to analyze.</p>
          </div>

          <textarea
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
            placeholder="Paste the complete job description here..."
            maxLength={20000}
            rows={10}
          />

          <p className="character-count">
            {jobDescription.length}/20000 characters
          </p>
        </section>

        {/* Resume Selection */}
        <section className="analysis-section">
          <div className="overview-heading">
            <h2>Select Your Resume</h2>
            <p>Choose the resume you want to compare against this job.</p>
          </div>

          <select
            value={selectedResume}
            onChange={(event) => setSelectedResume(event.target.value)}
            disabled={loadingResumes}
          >
            <option value="">
              {loadingResumes ? "Loading resumes..." : "Select a resume"}
            </option>

            {resumes.map((resume) => (
              <option key={resume._id} value={resume._id}>
                {resume.title}
              </option>
            ))}
          </select>

          <p className="form-hint">Your uploaded resumes will appear here.</p>
        </section>

        {/* Analysis Actions */}
        <section className="analysis-actions">
          <button
            type="button"
            onClick={handleAnaylzeJob}
            disabled={!jobDescription.trim() || analyzingJob}
          >
            {analyzingJob ? "Analyzing..." : "Analyze Job Description"}
          </button>
          {error && <p className="form-error">{error}</p>}

          <button
            type="button"
            onClick={handleMatchResume}
            disabled={
              !jobDescription.trim() || !selectedResume || matchingResume
            }
          >
            {matchingResume ? "Matching.." : "Match My Resume"}
          </button>
          {matchError && <p className="form-error">{matchError}</p>}
        </section>

        {jobAnalysis && (
          <section className="analysis-section">
            <div className="overview-heading">
              <h2>Job Analysis Results</h2>
              <p>AI-generated insights from the job description.</p>
            </div>

            <div className="skill-group">
              <h3>Required Skills</h3>

              <div className="skill-badges">
                {jobAnalysis.requiredSkills.map((skill, index) => (
                  <span className="skill-badge required" key={index}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3>Qualification</h3>
              <p>{jobAnalysis.qualification}</p>
            </div>

            <div>
              <h3>Experience Requirement</h3>
              <p>{jobAnalysis.experienceRequirement}</p>
            </div>

            <div>
              <h3>Responsibilities</h3>
              <ul>
                {jobAnalysis.responsibilities.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3>Other Requirements</h3>
              <ul>
                {jobAnalysis.otherRequirements.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {matchResult && (
          <section className="analysis-section">
            <div className="overview-heading">
              <h2>Resume Matching Results</h2>
              <p>How well your resume matches this job.</p>
            </div>

            <div className="match-score">
              <h3>Resume Match Score</h3>

              <div
                className="score-circle"
                style={{
                  "--score": `${matchResult.matchScore}%`,
                  "--score-color":
                    matchResult.matchScore >= 75
                      ? "#16a34a"
                      : matchResult.matchScore >= 50
                        ? "#f59e0b"
                        : "#dc2626",
                  "--score-bg":
                    matchResult.matchScore >= 75
                      ? "#dcfce7"
                      : matchResult.matchScore >= 50
                        ? "#fef3c7"
                        : "#fee2e2",
                }}
              >
                <div className="score-circle-inner">
                  <span>{matchResult.matchScore}%</span>
                  <small>Match</small>
                </div>
              </div>

              <p className="score-description">
                Your resume matches {matchResult.matchScore}% of the job
                requirements.
              </p>
            </div>

            <div className="skill-group">
              <h3>Matched Skills</h3>

              <div className="skill-badges">
                {matchResult.matchedSkills.map((skill, index) => (
                  <span className="skill-badge matched" key={index}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <h3>Missing Skills</h3>

              <div className="skill-badges">
                {matchResult.missingSkills.map((skill, index) => (
                  <span className="skill-badge missing" key={index}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="insight-group strengths-group">
              <h3>Strengths</h3>

              <ul>
                {matchResult.strengths.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="insight-group suggestions-group">
              <h3>Improvement Suggestions</h3>

              <ul>
                {matchResult.improvementSuggestions.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AICareerAnalysis;
