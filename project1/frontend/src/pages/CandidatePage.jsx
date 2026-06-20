import { useState, useEffect, useRef } from 'react';
import AceEditor from 'react-ace';
import "ace-builds/src-noconflict/mode-javascript";
import "ace-builds/src-noconflict/theme-monokai";

import { getAssessments, getAssessment, submitAnswers } from '../api';
import {
  startProctoring,
  stopProctoring,
  getStats,
  getStream,
} from '../services/ProctorService';

export default function CandidatePage() {
  const [assessments, setAssessments] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [testStarted, setTestStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submissionResult, setSubmissionResult] = useState(null);
  const [proctorEvents, setProctorEvents] = useState([]);
  const [candidateName, setCandidateName] = useState('');
  
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);

  useEffect(() => {
    getAssessments().then(res => setAssessments(res.data));
  }, []);

  const handleStart = async (testId) => {
    if (!candidateName) return alert("Please enter your name first.");
    
    // Security: Request Fullscreen
    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {
      console.warn("Fullscreen denied");
    }

    const res = await getAssessment(testId);
    setActiveTest(res.data);
    setAnswers({});
    setProctorEvents([]);
    setTestStarted(true);

    // Start ML Proctoring
    await startProctoring(
      (type, msg) => {
        setProctorEvents(prev => [...prev.slice(-4), { type, msg, time: new Date().toLocaleTimeString() }]);
      },
      () => handleSubmit() // Auto-submit callback
    );
    setStream(getStream());
  };

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleSubmit = async () => {
    stopProctoring();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    const { tabSwitchCount, eyeMovementWarnings, faceNotDetectedCount, multipleFaceDetected, suspiciousLog } = getStats();
    
    const res = await submitAnswers({
      assessmentId: activeTest.assessmentId,
      candidateName,
      answers: Object.values(answers),
      tabSwitchCount,
      eyeMovementWarnings,
      faceNotDetectedCount,
      multipleFaceDetected,
      suspiciousLog
    });

    setSubmissionResult(res.data);
    setTestStarted(false);
  };

  if (submissionResult) {
    return (
      <div className="page candidate-result animate-fade">
        <div className="card text-center">
          <h1>Assessment Submitted! ✅</h1>
          <div className="integrity-meter">
            <div className="liquid" style={{ width: `${submissionResult.integrityScore}%` }}></div>
            <span className="label">Integrity: {submissionResult.integrityScore}%</span>
          </div>
          <p className="mt-1">Thank you, <strong>{candidateName}</strong>. Your response has been recorded.</p>
          <button className="btn btn-primary mt-1" onClick={() => { setSubmissionResult(null); setActiveTest(null); }}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  if (testStarted && activeTest) {
    return (
      <div className="assessment-env">
        <nav className="test-nav">
          <div className="test-info">
            <h2>{activeTest.title}</h2>
            <span>Candidate: {candidateName}</span>
          </div>
          <button className="btn btn-danger" onClick={handleSubmit}>Finish & Submit</button>
        </nav>

        <div className="test-layout">
          {/* Main Question Area */}
          <main className="test-content">
            {activeTest.questions.map((q, idx) => (
              <div key={idx} className="card question-card mb-2">
                <h3>Question {idx + 1}</h3>
                <p className="q-text">{q.question}</p>
                
                {q.type === 'mcq' && (
                  <div className="options">
                    {q.options.map((opt, oIdx) => (
                      <label key={oIdx} className="option-row">
                        <input 
                          type="radio" 
                          name={`q-${idx}`} 
                          onChange={() => setAnswers({...answers, [idx]: opt})} 
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'subjective' && (
                  <textarea 
                    className="input text-area" 
                    placeholder="Type your answer here..."
                    onChange={e => setAnswers({...answers, [idx]: e.target.value})}
                  />
                )}

                {q.type === 'coding' && (
                  <div className="code-editor-container">
                    <AceEditor
                      mode="javascript"
                      theme="monokai"
                      name={`editor-${idx}`}
                      onChange={val => setAnswers({...answers, [idx]: val})}
                      fontSize={14}
                      width="100%"
                      height="300px"
                      value={answers[idx] || q.codeTemplate || ""}
                      setOptions={{ useWorker: false }}
                    />
                  </div>
                )}
              </div>
            ))}
          </main>

          {/* Sticky Proctor Sidebar */}
          <aside className="proctor-sidebar">
            <div className="card proctor-cam">
              <video ref={videoRef} autoPlay playsInline muted className="cam-feed" />
              <div className="cam-overlay">LIVE MONITORING</div>
            </div>

            <div className="card event-logger">
              <h4>Activity Feed</h4>
              <div className="events">
                {proctorEvents.length === 0 ? <p className="msg-info">System optimal. Keep eyes on screen.</p> : proctorEvents.map((ev, i) => (
                  <div key={i} className={`event-msg ${ev.type}`}>
                    <small>{ev.time}</small>
                    <p>{ev.msg}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rules card">
              <h4>Rules</h4>
              <ul>
                <li>Fullscreen is required.</li>
                <li>Tab switching = Strike! (Limit: 3)</li>
                <li>Stay in frame at all times.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="page candidate-dashboard animate-fade">
      <header className="page-header">
        <h1>🧑‍💻 Candidate Dashboard</h1>
        <div className="user-profile card-sm">
          <input 
            className="input no-border" 
            placeholder="Enter Full Name to Begin" 
            value={candidateName}
            onChange={e => setCandidateName(e.target.value)}
          />
        </div>
      </header>

      <section className="section">
        <h3>Available Assessments</h3>
        <div className="assessments-grid">
          {assessments.length === 0 ? <p>No assessments available currenty.</p> : assessments.map(a => (
            <div key={a._id} className="card a-card">
              <div className="a-header">
                <span className="company">{a.companyName || "Global Corp"}</span>
                <h4>{a.title}</h4>
              </div>
              <div className="a-meta">
                <span>⏱️ {a.duration} mins</span>
                <span>❓ {a.questions.length} Questions</span>
              </div>
              <button className="btn btn-primary btn-block mt-1" onClick={() => handleStart(a._id)}>Start Assessment</button>
            </div>
          ))}
        </div>
      </section>

      <div className="card info-banner">
        <h4>💡 Pro-Tip</h4>
        <p>You can also try <strong>Practice Tests</strong> to sharpen your skills before the real thing!</p>
        <button className="btn btn-secondary btn-sm mt-1" onClick={() => window.location.href='/practice'}>Take Practice Test</button>
      </div>
    </div>
  );
}
