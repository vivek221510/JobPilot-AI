import { useEffect, useState } from "react";
import api from "../api/axios";

function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");

  async function fetchResumes() {
    try {
      setError("");

      const token = localStorage.getItem("accessToken");

      const response = await api.get("/resumes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setResumes(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load resumes.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    if (!selectedFile || !title.trim()) {
      setError("Please enter a resume title and select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", selectedFile);
    formData.append("title", title.trim());

    try {
      setUploading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      await api.post("/resumes/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSelectedFile(null);
      setTitle("");

      await fetchResumes();
    } catch (err) {
      setError(err.response?.data?.message || "Resume upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSetDefault(resumeId) {
    try {
      setError("");

      await api.patch(`/resumes/${resumeId}/default`, {});

      await fetchResumes();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update default resume.",
      );
    }
  }

  async function handleViewResume(resumeId) {
    const newWindow = window.open("about:blank", "_blank");

    if (!newWindow) {
      setError("Please allow pop-ups to view your resume.");
      return;
    }

    newWindow.opener = null;

    try {
      const response = await api.get(`/resumes/${resumeId}/view-url`);

      newWindow.location.href = response.data.data.fileUrl;
    } catch (err) {
      newWindow.close();

      setError(err.response?.data?.message || "Unable to open resume.");
    }
  }

  async function handleDelete(resumeId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resume?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/resumes/${resumeId}`);

      await fetchResumes();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete resume.");
    }
  }

  useEffect(() => {
    fetchResumes();
  }, []);

  return (
    <div className="dashboard-layout resumes-workspace">
      {/* Sidebar */}

      <aside className="sidebar">
        <a href="/dashboard" className="dashboard-brand">
          JobPilot AI
        </a>

        <nav className="sidebar-nav">
          <a href="/dashboard" className="nav-item">
            Dashboard
          </a>

          <a href="/resumes" className="nav-item active">
            My Resumes
          </a>

          <a href="/ai-analysis" className="nav-item">
            AI Career Analysis
          </a>

          <a href="/analysis-history" className="nav-item">
            Analysis History
          </a>
        </nav>

        <div className="sidebar-bottom">Your career workspace</div>
      </aside>

      {/* Main Workspace */}

      <main className="dashboard-main resumes-main">
        {/* Page Header */}

        <header className="resume-page-header">
          <div>
            <p className="resume-eyebrow">DOCUMENT WORKSPACE</p>

            <h1>My Resume Library</h1>

            <p>Your professional documents, organized in one place.</p>
          </div>

          <div className="resume-count">
            <span>{resumes.length}</span>
            <small>RESUMES</small>
          </div>
        </header>

        {error && <div className="resume-error">{error}</div>}

        {/* Upload Workspace */}

        <section className="resume-upload-workspace">
          <div className="upload-heading">
            <div>
              <span className="upload-eyebrow">ADD DOCUMENT</span>
              <h2>Upload a new resume</h2>
              <p>
                Keep your professional documents ready for your next
                opportunity.
              </p>
            </div>

            <div className="upload-icon">PDF</div>
          </div>

          <div className="upload-fields">
            <div className="resume-field">
              <label htmlFor="resume-title">Resume title</label>

              <input
                id="resume-title"
                type="text"
                placeholder="e.g. Software Engineer Resume"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>

            <div className="resume-file-area">
              <label htmlFor="resume-file">
                <span className="file-upload-icon">↑</span>

                <strong>
                  {selectedFile ? selectedFile.name : "Choose your PDF resume"}
                </strong>

                <small>
                  {selectedFile
                    ? "File selected successfully"
                    : "PDF files only"}
                </small>
              </label>

              <input
                id="resume-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => {
                  setSelectedFile(event.target.files[0] || null);
                }}
              />
            </div>
          </div>

          <div className="upload-footer">
            <span>Supported format: PDF</span>

            <button
              type="button"
              disabled={!selectedFile || !title.trim() || uploading}
              onClick={handleUpload}
            >
              {uploading ? "Uploading..." : "Upload Resume →"}
            </button>
          </div>
        </section>

        {/* Resume Library */}

        <section className="resume-library">
          <div className="library-heading">
            <div>
              <p className="resume-eyebrow">YOUR DOCUMENTS</p>
              <h2>Saved Resumes</h2>
            </div>

            <span>{resumes.length} documents</span>
          </div>

          {loading ? (
            <div className="resume-empty-state">
              <p>Loading your resume library...</p>
            </div>
          ) : resumes.length === 0 ? (
            <div className="resume-empty-state">
              <div className="empty-document-icon">PDF</div>

              <h3>Your library is empty</h3>

              <p>
                Upload your first resume to start using AI-powered job matching.
              </p>
            </div>
          ) : (
            <div className="resume-library-list">
              {resumes.map((resume) => (
                <article
                  className={`resume-list-item ${
                    resume.isDefault ? "primary-resume" : ""
                  }`}
                  key={resume._id}
                >
                  <div className="resume-list-icon">PDF</div>

                  <div className="resume-list-info">
                    <h3>{resume.title || resume.fileName}</h3>
                    <p>{resume.fileName}</p>

                    {resume.isDefault && (
                      <span className="primary-badge">★ Primary Resume</span>
                    )}
                  </div>

                  <div className="resume-list-actions">
                    <button
                      type="button"
                      className="document-view-button"
                      onClick={() => handleViewResume(resume._id)}
                    >
                      View ↗
                    </button>

                    {!resume.isDefault && (
                      <button
                        type="button"
                        className="document-default-button"
                        onClick={() => handleSetDefault(resume._id)}
                      >
                        Set as Primary
                      </button>
                    )}

                    <button
                      type="button"
                      className="document-delete-button"
                      onClick={() => handleDelete(resume._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Resumes;
