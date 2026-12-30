import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

function AnalysisHistory() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchHistory() {
      try {
        setLoading(true);
        const res = await api.get(`/ai/history?page=${currentPage}&limit=10`);
        setAnalyses(res.data.data.analyses);
        setPagination(res.data.data.pagination);
      } catch (err) {
        console.error("HISTORY FETCH ERROR:", err);

        setError(
          err.response?.data?.message || "Failed to load analysis history.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [currentPage]);

  async function handleDeleteAnalysis(event, analysisId) {
    event.stopPropagation();

    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(analysisId);
      setError("");

      await api.delete(`/ai/history/${analysisId}`);

      const remainingAnalyses = analyses.filter(
        (analysis) => analysis._id !== analysisId,
      );

      setAnalyses(remainingAnalyses);

      setPagination((prev) => ({
        ...prev,
        totalAnalyses: Math.max(0, prev.totalAnalyses - 1),
        totalPages: Math.ceil(
          Math.max(0, prev.totalAnalyses - 1) / prev.pageSize,
        ),
      }));

      // If the last record on this page was deleted,
      // move to the previous page.
      if (remainingAnalyses.length === 0 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      }
    } catch (err) {
      console.error("DELETE ANALYSIS ERROR:", err);

      setError(err.response?.data?.message || "Failed to delete analysis.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleViewAnalysis(analysisId) {
    navigate(`/analysis-history/${analysisId}`);
  }

  return (
    <div className="dashboard-layout analysis-history-page">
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

          <a href="/ai-analysis" className="nav-item">
            AI Career Analysis
          </a>

          <a href="/analysis-history" className="nav-item active">
            Analysis History
          </a>
        </nav>
      </aside>

      <main className="dashboard-main history-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">YOUR ACTIVITY</p>
            <h1>Analysis History</h1>

            <p className="dashboard-subtitle">
              Review your previous resume matching results.
            </p>
          </div>
        </header>

        {loading && <p>Loading analysis history...</p>}

        {error && <p className="form-error">{error}</p>}

        {!loading && !error && analyses.length === 0 && (
          <section className="analysis-section">
            <h2>No analysis history yet</h2>
            <p>Your saved resume matching results will appear here.</p>
          </section>
        )}

        {!loading && !error && analyses.length > 0 && (
          <section className="analysis-section">
            <h2>Previous Analyses</h2>

            {analyses.map((analysis) => (
              <div
                className="history-card"
                key={analysis._id}
                onClick={() => handleViewAnalysis(analysis._id)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    handleViewAnalysis(analysis._id);
                  }
                }}
              >
                <div className="history-card-header">
                  <div>
                    <h3>{analysis.resume?.title || "Resume"}</h3>
                    <p>
                      {analysis.createdAt
                        ? new Date(analysis.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="history-score">{analysis.matchScore}%</div>
                </div>

                <div className="history-details">
                  <div>
                    <strong>Matched Skills</strong>
                    <p>{analysis.matchedSkills?.length || 0}</p>
                  </div>

                  <div>
                    <strong>Missing Skills</strong>
                    <p>{analysis.missingSkills?.length || 0}</p>
                  </div>
                </div>
                <div className="history-job-description">
                  <strong>Job Description</strong>
                  <p>
                    {analysis.jobDescription?.length > 150
                      ? `${analysis.jobDescription.slice(0, 150)}...`
                      : analysis.jobDescription ||
                        "No job description available"}
                  </p>
                </div>
                <button
                  type="button"
                  className="delete-analysis-button"
                  disabled={deletingId === analysis._id}
                  onClick={(event) => handleDeleteAnalysis(event, analysis._id)}
                >
                  {deletingId === analysis._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
            {pagination && pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AnalysisHistory;
