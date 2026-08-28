import React, { useState } from "react";
import "../style/home.scss";
import { useInterview } from "../hooks/useInterview";
import { useNavigate } from "react-router";

const Home = () => {
  const { loading, error, generateReport } = useInterview(); // ✅ CHANGE 1: added `error`
  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resume, setResume] = useState();

  const navigate = useNavigate();

  const handleGenerateReport = async () => {
    if (!jobDescription.trim()) {
      return;
    }
    if (!resume && !selfDescription.trim()) {
      return;
    }

    const data = await generateReport({
      jobDescription,
      selfDescription,
      resumeFile: resume
    });

    if (data?._id) {
      navigate(`/interview/${data._id}`);
    }
  };

  if (loading) {
    return (
      <main className="loading-screen ">
        <h1>Loading your interview plan..</h1>
      </main>
    );
  }

  return (
    <main className="home">
      {/* Header */}
      <section className="home-header">
        <h1>
          Create Your Custom <span>Interview Plan</span>
        </h1>

        <p>
          Let our AI analyze the job requirements and your unique profile to
          build a winning strategy.
        </p>
      </section>

      {/* Main Form */}
      <section className="interview-card">

        {/* ✅ CHANGE 2: error display, added here */}
        {error && (
          <div className="error-message" style={{ color: "red", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <div className="interview-input-group">
          {/* LEFT SIDE */}
          <div className="left">
            <div className="section-heading">
              <div className="heading-title">
                <span className="heading-icon">💼</span>

                <h2>Target Job Description</h2>

                <span className="required-badge">REQUIRED</span>
              </div>
            </div>

            <textarea
              name="jobDescription"
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder={`Paste the full job description here...
e.g. "Senior Frontend Engineer at Google requires
proficiency in React, TypeScript, and large-scale system
design..."`}
              maxLength={5000}
            />

            <div className="character-count">
              {jobDescription.length} / 5000 chars
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="right">
            {/* Resume */}
            <div className="input-group">
              <div className="profile-heading">
                <span className="profile-icon">♙</span>
                <h2>Your Profile</h2>
              </div>

              <div className="label-row">
                <label htmlFor="resume">Upload Resume</label>

                <span className="best-results">BEST RESULTS</span>
              </div>

              <label htmlFor="resume" className="upload-box">
                <div className="upload-icon">☁</div>

                <strong>Click to upload or drag & drop</strong>

                <small>PDF or DOCX (Max 5MB)</small>

                <input
                  type="file"
                  name="resume"
                  id="resume"
                  accept=".pdf,.docx"
                  onChange={(e) => setResume(e.target.files[0])}
                />
              </label>

              {resume && <p className="selected-file">Selected: {resume.name}</p>}
            </div>

            <div className="or-divider">
              <span>OR</span>
            </div>

            {/* Self Description */}
            <div className="input-group">
              <label htmlFor="selfDescription">Quick Self-Description</label>

              <textarea
                name="selfDescription"
                id="selfDescription"
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
              />
            </div>

            {/* Information */}
            <div className="info-box">
              <span>●</span>

              <p>
                Either a <strong>Resume</strong> or a{" "}
                <strong>Self Description</strong> is required to generate a
                personalized plan.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="card-footer">
          <div className="ai-info">
            <span>AI-Powered Strategy Generation</span>
            <span>• Approx 30s</span>
          </div>

          <button onClick={handleGenerateReport} className="generate-btn">
            <span>★</span>
            Generate My Interview Strategy
          </button>
        </div>
      </section>

      {/* Footer Links */}
      <footer className="home-footer">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
        <a href="#">Help Center</a>
      </footer>
    </main>
  );
};

export default Home;