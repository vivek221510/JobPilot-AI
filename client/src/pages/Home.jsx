import "../App.css";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="app">
      {/* Navigation */}
      <nav className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">J</span>
          <span>
            JobPilot<span className="brand-ai"> AI</span>
          </span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">
            Log in
          </Link>
          <Link to="/register" className="signup-btn">
            Get Started ↗
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="hero">
        <section className="hero-content">
          <div className="announcement">
            <span className="announcement-dot"></span>
            YOUR PERSONAL AI CAREER COMPANION
          </div>

          <h1>
            Stop guessing.
            <br />
            <span>Start preparing.</span>
          </h1>

          <p className="hero-description">
            Your next opportunity deserves more than a generic resume. Analyze
            job descriptions, discover skill gaps, and prepare smarter with AI.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-btn">
              Get Started for Free <span>→</span>
            </Link>

            <a href="#how-it-works" className="secondary-btn">
              See how it works
            </a>
          </div>

          <div className="hero-note">
            <span>✓</span> Analyze job descriptions
            <span>✓</span> Find your skill gaps
          </div>
        </section>

        {/* Product preview */}
        <section className="preview-wrapper">
          <div className="preview-glow"></div>

          <div className="dashboard-preview">
            <div className="preview-header">
              <div>
                <p className="preview-eyebrow">YOUR CAREER OVERVIEW</p>
                <h3>Resume Match Analysis</h3>
              </div>

              <span className="ai-badge">✦ AI Powered</span>
            </div>

            <div className="job-summary">
              <div className="company-logo">S</div>

              <div className="job-info">
                <h4>Software Development Engineer</h4>
                <p>Sample job description · Entry Level</p>
              </div>

              <span className="job-status">Preview</span>
            </div>

            <div className="match-section">
              <div className="match-score">
                <div className="score-circle">
                  <div className="score-inner">
                    <strong>85%</strong>
                    <span>Match</span>
                  </div>
                </div>

                <div className="score-description">
                  <h4>Your resume, evaluated.</h4>
                  <p>
                    A sample preview of how JobPilot AI can help you understand
                    your job readiness.
                  </p>
                </div>
              </div>

              <div className="skills-section">
                <div className="skills-heading">
                  <h4>Skill breakdown</h4>
                  <span>Sample data</span>
                </div>

                <div className="skill-row">
                  <div className="skill-label">
                    <span>Java</span>
                    <span>95%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: "95%" }}
                    ></div>
                  </div>
                </div>

                <div className="skill-row">
                  <div className="skill-label">
                    <span>Data Structures</span>
                    <span>85%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: "85%" }}
                    ></div>
                  </div>
                </div>

                <div className="skill-row">
                  <div className="skill-label">
                    <span>SQL</span>
                    <span>70%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: "70%" }}
                    ></div>
                  </div>
                </div>

                <div className="skill-row">
                  <div className="skill-label">
                    <span>System Design</span>
                    <span>45%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: "45%" }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="insight-box">
                <span className="insight-icon">✦</span>
                <div>
                  <strong>Your next step</strong>
                  <p>
                    Focus on System Design to strengthen your preparation for
                    this role.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-card">
            <span className="floating-icon">↗</span>
            <div>
              <strong>Know your gaps</strong>
              <p>Prepare with purpose</p>
            </div>
          </div>
        </section>
      </main>

      {/* Features */}
      <section id="features" className="features-section">
        <div className="section-heading">
          <span className="section-label">BUILT FOR YOUR NEXT MOVE</span>
          <h2>
            Your job search, <span>made smarter.</span>
          </h2>
          <p>
            Everything you need to understand job requirements and prepare a
            stronger application.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon purple-icon">✦</div>
            <h3>AI Job Analysis</h3>
            <p>
              Break down job descriptions into required skills, qualifications,
              and responsibilities.
            </p>
            <a href="#how-it-works">Explore feature ↗</a>
          </article>

          <article className="feature-card">
            <div className="feature-icon blue-icon">◎</div>
            <h3>Resume Matching</h3>
            <p>
              Compare your resume with a target role and discover strengths and
              potential skill gaps.
            </p>
            <a href="#how-it-works">Explore feature ↗</a>
          </article>

          <article className="feature-card">
            <div className="feature-icon green-icon">↗</div>
            <h3>Career Insights</h3>
            <p>
              Turn analysis into practical recommendations for your next career
              opportunity.
            </p>
            <a href="#how-it-works">Explore feature ↗</a>
          </article>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="how-section">
        <span className="section-label">A CLEARER PATH FORWARD</span>
        <h2>Three steps to a smarter application.</h2>

        <div className="steps-grid">
          <div className="step">
            <span className="step-number">01</span>
            <h3>Upload your resume</h3>
            <p>
              Give JobPilot AI your resume to understand your experience and
              skills.
            </p>
          </div>

          <div className="step">
            <span className="step-number">02</span>
            <h3>Choose a target role</h3>
            <p>Provide a job description that matches your career goals.</p>
          </div>

          <div className="step">
            <span className="step-number">03</span>
            <h3>Discover your next step</h3>
            <p>Review your analysis and identify areas to improve.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#" className="brand">
          <span className="brand-icon">J</span>
          <span>
            JobPilot<span className="brand-ai"> AI</span>
          </span>
        </a>

        <p>Navigate your career with confidence.</p>
        <span className="copyright">© 2026 JobPilot AI</span>
      </footer>
    </div>
  );
}

export default Home;
