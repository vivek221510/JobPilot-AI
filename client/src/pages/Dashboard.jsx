import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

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

        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link to="/" className="dashboard-brand">
          JobPilot AI
        </Link>

        <nav className="sidebar-nav">
          <a href="#overview" className="nav-item active">
            Dashboard
          </a>

          <Link to="/resumes" className="nav-item">
            My Resumes
          </Link>

          <a href="#job-analysis" className="nav-item">
            AI Job Analysis
          </a>

          <a href="#resume-matching" className="nav-item">
            Resume Matching
          </a>

          <a href="#history" className="nav-item">
            Analysis History
          </a>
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

        <section id="overview" className="dashboard-overview">
          <div className="overview-heading">
            <h2>Your workspace</h2>
            <p>Everything you need to get started.</p>
          </div>

          <div className="dashboard-cards">
            <div id="resumes" className="dashboard-card">
              <div className="card-icon">📄</div>
              <h3>My Resumes</h3>
              <p>Upload and manage your resumes in one place.</p>
              <span className="card-link">Manage resumes →</span>
            </div>

            <div id="job-analysis" className="dashboard-card">
              <div className="card-icon">🤖</div>
              <h3>AI Job Analysis</h3>
              <p>Understand job descriptions and identify required skills.</p>
              <span className="card-link">Analyze a job →</span>
            </div>

            <div id="resume-matching" className="dashboard-card">
              <div className="card-icon">🎯</div>
              <h3>Resume Matching</h3>
              <p>Compare your resume with a job description.</p>
              <span className="card-link">Match your resume →</span>
            </div>

            <div id="history" className="dashboard-card">
              <div className="card-icon">📊</div>
              <h3>Analysis History</h3>
              <p>Review your previous AI analyses and results.</p>
              <span className="card-link">View history →</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
