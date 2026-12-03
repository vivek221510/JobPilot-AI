import { useEffect, useState } from "react";
import api from "../api/axios";

function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");

  async function handleUpload() {
    if (!selectedFile) {
      return;
    }

    const formData = new FormData();

    formData.append("resume", selectedFile);
    formData.append("title", title);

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

      // Refresh the resume list after uploading.
      await fetchResumes();
    } catch (err) {
      setError(err.response?.data?.message || "Resume upload failed.");
    } finally {
      setUploading(false);
    }
  }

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
  async function handleSetDefault(resumeId) {
    try {
      setError("");
      const token = localStorage.getItem("accessToken");
      await api.patch(
        `/resumes/${resumeId}/default`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await fetchResumes();
    } catch (error) {
      error.response?.data?.message || "Failed to update default resume.";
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

  if (loading) {
    return <p>Loading your resumes...</p>;
  }

  return (
    <div className="resumes-page">
      <h1>My Resumes</h1>

      <p className="dashboard-subtitle">Manage your resumes in one place.</p>

      {error && <p className="form-error">{error}</p>}

      <div className="resume-upload">
        <h2>Upload a new resume</h2>
        <input
          type="text"
          placeholder="Enter resume title (e.g., Software Engineer Resume)"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => {
            setSelectedFile(event.target.files[0] || null);
          }}
        />

        {selectedFile && <p>Selected file: {selectedFile.name}</p>}

        <button
          type="button"
          disabled={!selectedFile || uploading}
          onClick={handleUpload}
        >
          {uploading ? "Uploading..." : "Upload Resume"}
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="empty-resumes">
          <h2>No resumes yet</h2>
          <p>
            Upload your first resume to get started with AI-powered job
            matching.
          </p>
        </div>
      ) : (
        <div className="resume-list">
          {resumes.map((resume) => (
            <div className="resume-card" key={resume._id}>
              <div>
                <h3>{resume.title || resume.fileName}</h3>

                <p>{resume.fileName}</p>

                {resume.isDefault && (
                  <span className="default-badge">Default Resume</span>
                )}
              </div>

              <a
                href={resume.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Resume ↗
              </a>
              <button
                type="button"
                disabled={resume.isDefault}
                onClick={() => handleSetDefault(resume._id)}
              >
                {resume.isDefault ? "Current Default" : "Set as Default"}
              </button>
              <button type="button" onClick={() => handleDelete(resume._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Resumes;
