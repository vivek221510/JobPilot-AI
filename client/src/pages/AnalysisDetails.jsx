import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

function AnalysisDetails() {
  const { analysisId } = useParams();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        setLoading(true);
        setError("");

        const res = await api.get(`/ai/history/${analysisId}`);
        setAnalysis(res.data.data);
      } catch (err) {
        console.error("ANALYSIS DETAILS ERROR:", err);

        setError(
          err.response?.data?.message || "Failed to load analysis details.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAnalysis();
  }, [analysisId]);

  async function handleDeleteAnalysis() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/ai/history/${analysisId}`);

      navigate("/analysis-history", { replace: true });
    } catch (err) {
      console.error("DELETE ANALYSIS ERROR:", err);

      setError(err.response?.data?.message || "Failed to delete analysis.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <p>Loading analysis details...</p>;
  }

  if (error && !analysis) {
    return <p className="form-error">{error}</p>;
  }

  if (!analysis) {
    return <p>Analysis not found.</p>;
  }

  return (
    <div className="dashboard-layout analysis-details-page">
      <aside className="sidebar">
        <Link to="/dashboard" className="dashboard-brand">
          JobPilot AI
        </Link>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item">
            Dashboard
          </Link>

          <Link to="/resumes" className="nav-item">
            My Resumes
          </Link>

          <Link to="/ai-analysis" className="nav-item">
            AI Career Analysis
          </Link>

          <Link to="/analysis-history" className="nav-item active">
            Analysis History
          </Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">SAVED ANALYSIS</p>
            <h1>Analysis Details</h1>

            <p className="dashboard-subtitle">
              Review your previous resume matching results.
            </p>
          </div>
        </header>

        {error && <p className="form-error">{error}</p>}

        <section className="analysis-section">
          <h2>{analysis.resume?.title || "Resume"}</h2>

          <p className="analysis-date">
            Analyzed on:{" "}
            {analysis.createdAt
              ? new Date(analysis.createdAt).toLocaleDateString()
              : "Date unavailable"}
          </p>

          <div className="detail-group job-description-group">
            <h3>Job Description</h3>
            <p>{analysis.jobDescription || "No job description available."}</p>
          </div>

          <div className="match-score">
            <h3>Resume Match Score</h3>
            <p>{analysis.matchScore}%</p>
          </div>

          <div className="detail-results-grid">
            <div className="detail-group matched-group">
              <h3>Matched Skills</h3>
              <ul>
                {(analysis.matchedSkills || []).map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="detail-group missing-group">
              <h3>Missing Skills</h3>
              <ul>
                {(analysis.missingSkills || []).map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="detail-group strengths-group">
              <h3>Strengths</h3>
              <ul>
                {(analysis.strengths || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="detail-group suggestions-group">
              <h3>Improvement Suggestions</h3>
              <ul>
                {(analysis.improvementSuggestions || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="analysis-details-actions">
          <Link to="/analysis-history" className="back-button">
            ← Back to Analysis History
          </Link>

          <button
            type="button"
            className="delete-analysis-button"
            onClick={handleDeleteAnalysis}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete Analysis"}
          </button>
        </div>
      </main>
    </div>
  );
}

export default AnalysisDetails;
