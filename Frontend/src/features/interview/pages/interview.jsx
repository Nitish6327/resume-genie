import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview";

const SECTIONS = [
  { key: "technical", label: "Technical Questions", icon: "</>" },
  { key: "behavioral", label: "Behavioral Questions", icon: "\u25C8" },
  { key: "roadmap", label: "Road Map", icon: "\u27A4" }
];

const getMatchLabel = (score) => {
  if (score >= 80) return "Strong match for this role";
  if (score >= 60) return "Good match for this role";
  if (score >= 40) return "Moderate match for this role";
  return "Needs improvement for this role";
};

const Interview = () => {
  const [activeSection, setActiveSection] = useState("technical");
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const { interviewId } = useParams();
  const { report, loading, error, getReportById } = useInterview();

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId, getReportById]);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const handleDownloadResume = async () => {
    if (!interviewId || downloadingResume) return;

    setDownloadingResume(true);
    setDownloadError(null);

    try {
        const response = await fetch(`${API_BASE_URL}/api/interview/resume/pdf/${interviewId}`, {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) {
        let message = `Request failed with status ${response.status}`;
        try {
          const errorBody = await response.json();
          if (errorBody?.message) message = errorBody.message;
        } catch {
          // response wasn't JSON, keep the default message
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `resume_${interviewId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Resume download failed:", err);
      setDownloadError(err.message || "Something went wrong while downloading your resume");
    } finally {
      setDownloadingResume(false);
    }
  };

  if (loading) {
    return (
      <main className="interview-page interview-page--status">
        <p>Loading your interview report...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="interview-page interview-page--status">
        <p className="error-text">{error}</p>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="interview-page interview-page--status">
        <p>No interview report found yet.</p>
      </main>
    );
  }

  const {
    matchScore = 0,
    technicalQuestions = [],
    behavioralQuestions = [],
    preparationPlan = [],
    skillGaps = []
  } = report;

  return (
    <main className="interview-page">
      {/* ============================= */}
      {/* LEFT SIDEBAR */}
      {/* ============================= */}
      <aside className="interview-sidebar">
        <span className="sidebar-label">Sections</span>

        {SECTIONS.map((section) => (
          <button
            key={section.key}
            className={activeSection === section.key ? "active" : ""}
            onClick={() => setActiveSection(section.key)}
          >
            <span className="nav-icon">{section.icon}</span>
            {section.label}
          </button>
        ))}

        <button
          className="download-resume-btn"
          onClick={handleDownloadResume}
          disabled={downloadingResume}
          style={{
            marginTop: "16px",
            width: "100%",
            padding: "10px 16px",
            backgroundColor: downloadingResume ? "#7a1f1f" : "#e11d2e",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600,
            fontSize: "14px",
            cursor: downloadingResume ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px"
          }}
        >
          <span className="nav-icon">{"\u2913"}</span>
          {downloadingResume ? "Generating..." : "Download Resume"}
        </button>

        {downloadError && (
          <p
            className="error-text download-error"
            style={{ color: "#e11d2e", marginTop: "8px", fontSize: "13px" }}
          >
            {downloadError}
          </p>
        )}
      </aside>

      {/* ============================= */}
      {/* MAIN CONTENT */}
      {/* ============================= */}
      <section className="interview-content">
        {/* TECHNICAL QUESTIONS */}
        {activeSection === "technical" && (
          <div className="content-section">
            <div className="section-header">
              <span className="section-icon">{"</>"}</span>
              <div>
                <h1>Technical Questions</h1>
                <p>Questions generated based on your resume and job description.</p>
              </div>
            </div>

            <hr className="section-divider" />

            {technicalQuestions.map((item, index) => (
              <div className="question-card" key={index}>
                <div className="question-number">
                  Question {String(index + 1).padStart(2, "0")}
                </div>
                <h2>{item.question}</h2>

                <div className="intention">
                  <h3>Interview Intention</h3>
                  <p>{item.intention}</p>
                </div>

                <div className="answer">
                  <h3>Expected Answer</h3>
                  <p>{item.answer}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* BEHAVIORAL QUESTIONS */}
        {activeSection === "behavioral" && (
          <div className="content-section">
            <div className="section-header">
              <span className="section-icon">{"\u25C8"}</span>
              <div>
                <h1>Behavioral Questions</h1>
                <p>Questions designed to evaluate communication and problem-solving skills.</p>
              </div>
            </div>

            <hr className="section-divider" />

            {behavioralQuestions.map((item, index) => (
              <div className="question-card" key={index}>
                <div className="question-number">
                  Question {String(index + 1).padStart(2, "0")}
                </div>
                <h2>{item.question}</h2>

                <div className="answer">
                  <h3>How to Approach</h3>
                  <p>{item.answer}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ROAD MAP */}
        {activeSection === "roadmap" && (
          <div className="content-section">
            <div className="section-header">
              <span className="section-icon">{"\u27A4"}</span>
              <div>
                <h1>
                  Preparation Road Map{" "}
                  <span className="section-badge">{preparationPlan.length}-day plan</span>
                </h1>
                <p>Focus on these areas to improve your interview performance.</p>
              </div>
            </div>

            <hr className="section-divider" />

            <div className="roadmap-timeline">
              {preparationPlan.map((item, index) => (
                <div className="timeline-item" key={index}>
                  <span className="timeline-dot" />
                  <div className="timeline-body">
                    <div className="timeline-header">
                      <span className="day-badge">{item.day}</span>
                      <h3>{item.title}</h3>
                    </div>
                    <ul>
                      {item.points?.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ============================= */}
      {/* RIGHT SIDEBAR */}
      {/* ============================= */}
      <aside className="skill-sidebar">
        <span className="sidebar-label">Match Score</span>

        <div className="score-circle-wrap">
          <div
            className="score-circle"
            style={{
              backgroundImage: `conic-gradient(#22c55e ${matchScore}%, #1c2534 0)`
            }}
          >
            <div className="score-circle-inner">
              <strong>{matchScore}</strong>
              <span>%</span>
            </div>
          </div>
        </div>

        <p className="score-caption">{getMatchLabel(matchScore)}</p>

        <span className="sidebar-label">Skill Gaps</span>

        <div className="skill-list">
          {skillGaps.map((skill, index) => (
            <span className={`skill-pill ${skill.severity}`} key={index}>
              {skill.label}
            </span>
          ))}
        </div>
      </aside>
    </main>
  );
};

export default Interview;