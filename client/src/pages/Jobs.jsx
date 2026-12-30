import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const initialForm = {
  company: "",
  role: "",
  jobUrl: "",
  description: "",
  location: "",
  jobType: "Full-time",
  salary: "",
  status: "Saved",
  appliedDate: "",
  interviewDate: "",
  notes: "",
  skills: "",
  resumeVersion: "",
};

const statuses = [
  "Saved",
  "Applied",
  "OA",
  "Interview",
  "HR",
  "Offer",
  "Rejected",
];

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  async function fetchJobs() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
      });

      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);

      const response = await api.get(`/jobs?${params.toString()}`);

      setJobs(response.data.data.jobs);
      setPagination(response.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
  }, [currentPage, search, statusFilter]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(job) {
    setEditingId(job._id);
    setForm({
      company: job.company || "",
      role: job.role || "",
      jobUrl: job.jobUrl || "",
      description: job.description || "",
      location: job.location || "",
      jobType: job.jobType || "Full-time",
      salary: job.salary || "",
      status: job.status || "Saved",
      appliedDate: job.appliedDate
        ? new Date(job.appliedDate).toISOString().slice(0, 10)
        : "",
      interviewDate: job.interviewDate
        ? new Date(job.interviewDate).toISOString().slice(0, 10)
        : "",
      notes: job.notes || "",
      skills: Array.isArray(job.skills) ? job.skills.join(", ") : "",
      resumeVersion: job.resumeVersion || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        appliedDate: form.appliedDate || null,
        interviewDate: form.interviewDate || null,
      };

      if (editingId) {
        await api.patch(`/jobs/${editingId}`, payload);
        setSuccess("Job updated successfully.");
      } else {
        await api.post("/jobs", payload);
        setSuccess("Job added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      if (!editingId && currentPage !== 1) {
        setCurrentPage(1);
      } else {
        await fetchJobs();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save job.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(jobId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job application?",
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/jobs/${jobId}`);
      setSuccess("Job deleted successfully.");

      if (jobs.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await fetchJobs();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete job.");
    }
  }

  return (
    <div className="dashboard-layout jobs-page">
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
          <Link to="/analysis-history" className="nav-item">
            Analysis History
          </Link>
          <Link to="/jobs" className="nav-item active">
            Job Tracker
          </Link>
        </nav>
      </aside>

      <main className="dashboard-main jobs-main">
        <header className="dashboard-header jobs-header">
          <div>
            <p className="dashboard-eyebrow">YOUR JOB SEARCH</p>
            <h1>Job Application Tracker</h1>
            <p className="dashboard-subtitle">
              Keep track of your applications and hiring progress.
            </p>
          </div>

          <button className="jobs-primary-button" onClick={openCreateForm}>
            + Add Job
          </button>
        </header>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="jobs-success">{success}</p>}

        {showForm && (
          <section className="jobs-form-section">
            <div className="jobs-form-heading">
              <h2>{editingId ? "Edit Job" : "Add a Job"}</h2>
              <button
                type="button"
                className="jobs-close-button"
                onClick={() => setShowForm(false)}
              >
                Close
              </button>
            </div>

            <form className="jobs-form" onSubmit={handleSubmit}>
              <label>
                Company *
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                  maxLength={100}
                />
              </label>

              <label>
                Role *
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  required
                  maxLength={100}
                />
              </label>

              <label>
                Job URL
                <input
                  name="jobUrl"
                  type="url"
                  value={form.jobUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </label>
              <label className="jobs-full-width">
                Job Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Paste the job description here..."
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                />
              </label>

              <label>
                Job Type
                <select
                  name="jobType"
                  value={form.jobType}
                  onChange={handleChange}
                >
                  {[
                    "Full-time",
                    "Part-time",
                    "Internship",
                    "Contract",
                    "Remote",
                    "Other",
                  ].map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Salary
                <input
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="e.g. 8 LPA"
                />
              </label>

              <label>
                Applied Date
                <input
                  type="date"
                  name="appliedDate"
                  value={form.appliedDate}
                  onChange={handleChange}
                />
              </label>

              <label>
                Interview Date
                <input
                  type="date"
                  name="interviewDate"
                  value={form.interviewDate}
                  onChange={handleChange}
                />
              </label>

              <label>
                Resume Version
                <input
                  name="resumeVersion"
                  value={form.resumeVersion}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Resume v2"
                />
              </label>

              <label className="jobs-full-width">
                Skills
                <input
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB"
                />
              </label>

              <label className="jobs-full-width">
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                />
              </label>

              <div className="jobs-form-actions jobs-full-width">
                <button
                  type="button"
                  className="jobs-secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="jobs-primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingId ? "Update Job" : "Save Job"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="jobs-toolbar">
          <input
            type="search"
            placeholder="Search company or role..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </section>

        {loading ? (
          <p>Loading your job applications...</p>
        ) : jobs.length === 0 ? (
          <section className="jobs-empty">
            <h2>No job applications found</h2>
            <p>Add a job to start tracking your applications.</p>
            <button className="jobs-primary-button" onClick={openCreateForm}>
              + Add Your First Job
            </button>
          </section>
        ) : (
          <section className="jobs-list">
            {jobs.map((job) => (
              <article className="job-card" key={job._id}>
                <div className="job-card-top">
                  <div>
                    <h2>{job.role}</h2>
                    <p className="job-company">{job.company}</p>
                  </div>

                  <span
                    className={`job-status status-${job.status.toLowerCase()}`}
                  >
                    {job.status}
                  </span>
                </div>

                <div className="job-card-details">
                  {job.location && <span>{job.location}</span>}
                  {job.jobType && <span>{job.jobType}</span>}
                  {job.salary && <span>{job.salary}</span>}
                  {job.appliedDate && (
                    <span>
                      Applied: {new Date(job.appliedDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {job.description && (
                  <div className="job-description">
                    <strong>Job Description</strong>
                    <p>{job.description}</p>
                  </div>
                )}

                {job.skills?.length > 0 && (
                  <p className="job-skills">
                    <strong>Skills:</strong> {job.skills.join(", ")}
                  </p>
                )}

                {job.notes && <p className="job-notes">{job.notes}</p>}

                <div className="job-card-actions">
                  {job.jobUrl && (
                    <a href={job.jobUrl} target="_blank" rel="noreferrer">
                      View Job
                    </a>
                  )}

                  <button onClick={() => openEditForm(job)}>Edit</button>
                  <button
                    className="job-delete-button"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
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

export default Jobs;
