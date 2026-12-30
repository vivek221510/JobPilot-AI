import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [jobStats, setJobStats] = useState(null);

  const [totalResumes, setTotalResumes] = useState(0);
  const [totalAnalyses, setTotalAnalyses] = useState(0);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);

  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const results = await Promise.allSettled([
        api.get("/resumes"),
        api.get("/ai/history?page=1&limit=5"),
        api.get("/jobs/stats"),
      ]);

      if (results[0].status === "fulfilled") {
        setTotalResumes(results[0].value.data.data.length);
      }

      if (results[1].status === "fulfilled") {
        const history = results[1].value.data.data;

        setTotalAnalyses(history.pagination.totalAnalyses);
        setRecentAnalyses(history.analyses);
      }

      if (results[2].status === "fulfilled") {
        setJobStats(results[2].value.data.data);
      }
    } catch (error) {
      console.error("Dashboard data error:", error);
    }
  };

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      localStorage.removeItem("accessToken");
      navigate("/login", { replace: true });
    }
  }

  useEffect(() => {
    async function fetchUser() {
      try {
        const token = localStorage.getItem("accessToken");

        const response = await api.get("/auth/me");

        setUser(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [resumeResponse, historyResponse, jobStatsResponse] =
          await Promise.all([
            api.get("/resumes"),
            api.get("/ai/history?page=1&limit=5"),
            api.get("/jobs/stats"),
          ]);

        const resumes = resumeResponse.data.data;
        const history = historyResponse.data.data;

        setTotalResumes(resumes.length);
        setTotalAnalyses(history.pagination.totalAnalyses);
        setRecentAnalyses(history.analyses);
        setJobStats(jobStatsResponse.data.data);
      } catch (err) {
        console.error("DASHBOARD DATA ERROR:", err);
      } finally {
        setStatsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <div className="dashboard-layout main-dashboard-page">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link to="/" className="dashboard-brand">
          JobPilot AI
        </Link>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active">
            Dashboard
          </Link>

          <Link to="/resumes" className="nav-item">
            My Resumes
          </Link>

          <Link to="/ai-analysis" className="nav-item">
            AI Career Analysis
          </Link>

          <Link to="/analysis-history" className="nav-item">
            Analysis History
          </Link>

          <Link to="/jobs" className="nav-item">
            Job Tracker
          </Link>
        </nav>

        <button type="button" className="logout-button" onClick={handleLogout}>
          Log out
        </button>

        <div className="sidebar-bottom">
          <p>Your career journey starts here.</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">YOUR WORKSPACE</p>
            <h1>
              {loading
                ? "Loading your dashboard..."
                : error
                  ? "Welcome to JobPilot AI 👋"
                  : `Welcome back, ${user?.fullName || user?.username || "there"}! 👋`}
            </h1>

            {user && (
              <p className="dashboard-subtitle">Logged in as {user.email}</p>
            )}

            {error && <p className="form-error">{error}</p>}
            <p className="dashboard-subtitle">
              Your personal space to prepare, improve, and get hired.
            </p>
          </div>
        </header>

        {/* General Statistics */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-card-top">
              <p>Total Resumes</p>
              <span className="stat-icon resume-icon">📄</span>
            </div>
            <h2>{statsLoading ? "..." : totalResumes}</h2>
            <span>Resumes uploaded</span>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <p>Total Analyses</p>
              <span className="stat-icon analysis-icon">🤖</span>
            </div>
            <h2>{statsLoading ? "..." : totalAnalyses}</h2>
            <span>Resume matches analyzed</span>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <p>Recent Activity</p>
              <span className="stat-icon activity-icon">📊</span>
            </div>
            <h2>{statsLoading ? "..." : recentAnalyses.length}</h2>
            <span>Latest analyses</span>
          </div>
        </section>

        {/* Job Application Statistics */}
        <section className="job-stats-section">
          <div className="job-stats-heading">
            <div>
              <h2>Application Overview</h2>
              <p>Track your job search progress.</p>
            </div>

            <Link to="/jobs">View all applications →</Link>
          </div>

          <div className="job-stats-grid">
            <div className="job-stat-card applications-card">
              <span className="job-stat-icon">💼</span>
              <div>
                <p>Total Applications</p>
                <h2>{statsLoading ? "..." : (jobStats?.totalJobs ?? 0)}</h2>
              </div>
            </div>

            <div className="job-stat-card interviews-card">
              <span className="job-stat-icon">📅</span>
              <div>
                <p>Interviews</p>
                <h2>{statsLoading ? "..." : (jobStats?.interviews ?? 0)}</h2>
              </div>
            </div>

            <div className="job-stat-card offers-card">
              <span className="job-stat-icon">🎉</span>
              <div>
                <p>Offers</p>
                <h2>{statsLoading ? "..." : (jobStats?.offers ?? 0)}</h2>
              </div>
            </div>

            <div className="job-stat-card rejected-card">
              <span className="job-stat-icon">📉</span>
              <div>
                <p>Rejected</p>
                <h2>{statsLoading ? "..." : (jobStats?.rejections ?? 0)}</h2>
              </div>
            </div>
          </div>
        </section>

        <section id="overview" className="dashboard-overview">
          <div className="overview-heading">
            <h2>Your workspace</h2>
            <p>Everything you need to get started.</p>
          </div>

          <div className="dashboard-cards">
            {/* Resume Management */}
            <Link to="/resumes" className="dashboard-card">
              <div className="card-icon">📄</div>
              <h3>My Resumes</h3>
              <p>Upload, manage and organize your resumes.</p>
              <span className="card-link">Manage resumes →</span>
            </Link>

            {/* AI Career Analysis */}
            <Link to="/ai-analysis" className="dashboard-card">
              <div className="card-icon">🤖</div>
              <h3>AI Career Analysis</h3>
              <p>
                Analyze job descriptions and discover how well your resume
                matches.
              </p>
              <span className="card-link">Start analysis →</span>
            </Link>

            {/* Analysis History */}
            <Link to="/analysis-history" className="dashboard-card">
              <div className="card-icon">📊</div>
              <h3>Analysis History</h3>
              <p>
                Review your previous resume matching results and
                recommendations.
              </p>
              <span className="card-link">View history →</span>
            </Link>

            <Link to="/jobs" className="dashboard-card">
              <div className="card-icon">💼</div>
              <h3>Job Tracker</h3>
              <p>
                Track applications, interviews, offers, and job opportunities.
              </p>
              <span className="card-link">Manage applications →</span>
            </Link>
          </div>
        </section>

        <section className="recent-activity">
          <div className="activity-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest resume matching analyses.</p>
            </div>

            <Link to="/analysis-history">View all →</Link>
          </div>

          {statsLoading ? (
            <p>Loading recent activity...</p>
          ) : recentAnalyses.length === 0 ? (
            <div className="activity-empty">
              <p>No analyses yet.</p>
              <Link to="/ai-analysis">Start your first analysis →</Link>
            </div>
          ) : (
            <div className="activity-list">
              {recentAnalyses.map((analysis) => (
                <Link
                  to={`/analysis-history/${analysis._id}`}
                  className="activity-item"
                  key={analysis._id}
                >
                  <div className="activity-information">
                    <h3>{analysis.resume?.title || "Resume"}</h3>

                    <p>
                      {analysis.createdAt
                        ? new Date(analysis.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <span className="activity-score">{analysis.matchScore}%</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
