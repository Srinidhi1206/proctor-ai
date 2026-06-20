import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import ProctorSidebar from '../components/ProctorSidebar';
import CodeEditor from '../components/CodeEditor';
import socket from '../socket';
import { startProctoring, stopProctoring, getStats, getStream, getTimeTaken } from '../services/ProctorService';
import Timer from '../components/Timer';

/* ═══════════════════════════════════════
   SUB-COMPONENTS (Performance Isolation)
   ═══════════════════════════════════════ */

const QuestionContent = memo(({ q, currentQ, total, answer, onAnswer, codeLang, onLangChange }) => {
  return (
    <div className="q-content-card card animate-fade">
      <div className="qc-header">
        <div className="qc-badge-row">
          <span className={`q-type-badge ${q.type}`}>{q.type.toUpperCase()}</span>
          <span className="q-progress-label">Question {currentQ + 1} / {total}</span>
        </div>
      </div>
      <p className="q-text">{q.question}</p>

      {q.type === 'mcq' && (
        <div className="mcq-opts">
          {q.options.map((opt, oi) => (
            <label key={oi} className={`opt-card ${answer === opt ? 'selected' : ''}`}>
              <input type="radio" name={`q${currentQ}`} value={opt}
                checked={answer === opt}
                onChange={() => onAnswer(currentQ, opt)} />
              <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}

      {q.type === 'subjective' && (
        <textarea 
          className="input q-textarea" 
          rows={7} 
          placeholder="Write your detailed answer here..."
          value={answer || ''} 
          onChange={e => onAnswer(currentQ, e.target.value)} 
        />
      )}

      {q.type === 'coding' && (
        <CodeEditor
          value={answer !== undefined ? answer : (q.codeTemplate || '')}
          onChange={v => onAnswer(currentQ, v)}
          language={codeLang || 'python3'}
          onLanguageChange={l => onLangChange(currentQ, l)}
          availableLanguages={q.languages?.length ? q.languages : ['python3', 'java', 'cpp', 'c']}
          template={q.codeTemplate}
        />
      )}
    </div>
  );
});

const QNavigator = memo(({ questions, currentQ, answers, onJump, answeredCount }) => (
  <aside className="q-nav-panel">
    <div className="qnp-title">Questions</div>
    <div className="qnp-grid">
      {questions.map((_, i) => (
        <button
          key={i}
          className={`qnp-btn ${i === currentQ ? 'current' : ''} ${answers[i] ? 'answered' : ''}`}
          onClick={() => onJump(i)}
        >{i + 1}</button>
      ))}
    </div>
    <div className="qnp-progress">{answeredCount}/{questions.length} answered</div>
  </aside>
));

/* ═══════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════ */

export default function TestPage() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const [assessment, setAssessment] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading | identify | briefing | test | result
  const [guestInfo, setGuestInfo] = useState({ name: '', email: '' });
  const [guestError, setGuestError] = useState('');
  const [answers, setAnswers] = useState({});
  const [codeLangs, setCodeLangs] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [proctorEvents, setProctorEvents] = useState([]);
  const [videoStream, setVideoStream] = useState(null);
  const [strikes, setStrikes] = useState(0);
  const [proctorAlert, setProctorAlert] = useState('');
  const [alertType, setAlertType] = useState('warn');
  const isSubmitting = useRef(false);

  useEffect(() => {
    api.getPublicAssessment(assessmentId, user?.company)
      .then(r => {
        setAssessment(r.data);
        if (role === 'candidate' && user) setPhase('briefing');
        else setPhase('identify');
      })
      .catch((err) => {
        if (err.response?.status === 403) setPhase('unauthorized');
        else setPhase('notfound');
      });
  }, [assessmentId, user, role]);

  const doSubmit = useCallback(async () => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    stopProctoring();
    socket.disconnect();
    try { document.exitFullscreen(); } catch {}

    const stats = getStats();
    const timeTaken = getTimeTaken();
    const payload = {
      assessmentId: assessment.assessmentId,
      candidateName: user?.name || guestInfo.name,
      candidateEmail: user?.email || guestInfo.email,
      companyName: assessment.companyName,
      answers: assessment.questions.map((_, i) => answers[i] || ''),
      tabSwitchCount: stats.tabSwitchCount,
      eyeMovementWarnings: stats.eyeMovementWarnings,
      faceNotDetectedCount: stats.faceNotDetectedCount,
      multipleFaceDetected: stats.multipleFaceDetected,
      voiceWarnings: stats.voiceWarnings,
      suspiciousPastes: stats.suspiciousPastes,
      suspiciousLog: stats.suspiciousLog,
      sessionEvents: stats.sessionEvents,
      timeTaken
    };

    try { await api.submitTest(payload); } catch {}
    setPhase('result');
  }, [assessment, answers, user, guestInfo]);

  const startTest = async () => {
    try { await document.documentElement.requestFullscreen(); } catch {}
    socket.connect();
    socket.emit('join_assessment', assessment.assessmentId);

    await startProctoring((type, msg) => {
      setProctorEvents(p => [...p.slice(-25), { type, message: msg, time: new Date().toLocaleTimeString() }]);
      setProctorAlert(msg);
      setAlertType(type.includes('warning2') || type === 'auto_submit' || type === 'danger' ? 'danger' : 'warn');
      if (['tab_switch', 'tab_switch_warning2', 'auto_submit', 'multiple_faces'].includes(type)) setStrikes(s => Math.min(s + 1, 3));
      
      // Emit to WebSocket for live monitoring
      socket.emit('proctor_event', {
        assessmentId: assessment.assessmentId,
        event: { type, message: msg, candidateName: user?.name || guestInfo.name }
      });

      setTimeout(() => setProctorAlert(''), 5000);
    }, doSubmit);
    setVideoStream(getStream());
    setPhase('test');
  };

  const handleAnswer = useCallback((qIdx, val) => {
    setAnswers(prev => ({ ...prev, [qIdx]: val }));
  }, []);

  const handleLangChange = useCallback((qIdx, lang) => {
    setCodeLangs(prev => ({ ...prev, [qIdx]: lang }));
  }, []);

  if (phase === 'loading') return <div className="full-center"><div className="loader" /></div>;
  if (phase === 'unauthorized') return (
    <div className="full-center">
      <div className="auth-card text-center">
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚫</div>
        <h2>Access Denied</h2>
        <p className="text-muted">You are not authorized for this assessment. Company mismatch.</p>
        <Link to="/candidate" className="btn btn-filled mt-1">← Return to Dashboard</Link>
      </div>
    </div>
  );

  if (phase === 'notfound') return (
    <div className="full-center">
      <div className="auth-card text-center">
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
        <h2>Assessment Not Found</h2>
        <p className="text-muted">The assessment ID is invalid or has been removed.</p>
        <Link to="/" className="btn btn-filled mt-1">Return Home</Link>
      </div>
    </div>
  );

  if (phase === 'identify') return (
    <div className="full-center">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo text-gradient">TrustHire AI</div>
          <h2>Confirm Your Identity</h2>
          <p className="text-muted">You're opening: <strong>{assessment?.title}</strong></p>
        </div>
        {guestError && <div className="alert alert-error">{guestError}</div>}
        <form onSubmit={e => { e.preventDefault(); if (!guestInfo.name || !guestInfo.email) { setGuestError('Required.'); return; } setPhase('briefing'); }} className="auth-form">
          <div className="form-field"><label>Full Name</label><input className="input" value={guestInfo.name} onChange={e => setGuestInfo(g => ({ ...g, name: e.target.value }))} required /></div>
          <div className="form-field"><label>Email</label><input className="input" type="email" value={guestInfo.email} onChange={e => setGuestInfo(g => ({ ...g, email: e.target.value }))} required /></div>
          <button className="btn btn-filled btn-block mt-1" type="submit">Continue →</button>
        </form>
      </div>
    </div>
  );

  if (phase === 'briefing') return (
    <div className="full-center">
      <div className="briefing-card card">
        <div className="dash-page-header">
          <h2>Welcome back, {user?.name?.split(' ')?.[0] || 'Candidate'}! 👋</h2>
          <p className="text-muted">
            Company: <strong>{user?.company}</strong> | 
            Resume Skills: <span className="text-accent">{user?.skills && user.skills.length > 0 ? user.skills.join(', ') : 'No skills found. Please update your resume.'}</span>
          </p>
        </div>
        <h2>📋 {assessment.title}</h2>
        <p className="text-muted">by {assessment.companyName}</p>
        <div className="brief-grid">
          {[['Duration', `${assessment.duration} min`], ['Questions', assessment.questions.length], ['Types', [...new Set(assessment.questions.map(q => q.type))].join(', ')]].map(([k, v]) => (
            <div className="brief-item" key={k}><span>{k}</span><strong>{v}</strong></div>
          ))}
        </div>
        <div className="proctor-rules-list">
          <h4>⚠️ Assessment Protocol</h4>
          <ul><li>Camera and Microhone access required</li><li>Tab switches tracked (3 strikes)</li><li>Fullscreen enforcement enabled</li></ul>
        </div>
        <button 
          type="button" 
          className="btn btn-filled btn-large mt-1 btn-block" 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); startTest(); }}
        >
          ▶ Start Assessment
        </button>
      </div>
    </div>
  );

  if (phase === 'result') return (
    <div className="full-center">
      <div className="result-card card text-center p-3 animate-fade">
        <div className="result-icon-big text-accent mb-1">🎉</div>
        <h2>Assessment Submitted Successfully</h2>
        <p className="text-muted mt-1">Your responses and proctoring logs have been securely recorded.</p>
        <div className="alert alert-info mt-2">
          <strong>Note:</strong> Evaluation will be reviewed by the recruiter. You will be notified of the results.
        </div>
        <button className="btn btn-filled mt-2" onClick={() => navigate(role === 'candidate' ? '/candidate' : '/')}>Done</button>
      </div>
    </div>
  );

  if (!assessment || !assessment.questions) return <div className="full-center"><div className="loader" /></div>;

  const q = assessment.questions[currentQ];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="test-env">
      {proctorAlert && <div className={`proctor-banner ${alertType}`}>{proctorAlert}</div>}
      <header className="test-hdr">
        <div className="th-left"><span className="th-logo text-gradient">TrustHire AI</span><span className="th-divider">|</span><span className="th-title">{assessment.title}</span></div>
        <Timer durationMinutes={assessment.duration} onExpire={doSubmit} />
        <button className="btn btn-danger" onClick={doSubmit}>Finish</button>
      </header>
      <div className="test-body-grid">
        <QNavigator 
          questions={assessment.questions} 
          currentQ={currentQ} 
          answers={answers} 
          onJump={setCurrentQ} 
          answeredCount={answeredCount} 
        />
        <main className="q-area">
          <QuestionContent 
            q={q} 
            currentQ={currentQ} 
            total={assessment.questions.length}
            answer={answers[currentQ]} 
            onAnswer={handleAnswer}
            codeLang={codeLangs[currentQ]}
            onLangChange={handleLangChange}
          />
          <div className="q-nav-footer">
            <button className="btn btn-ghost" disabled={currentQ === 0} onClick={() => setCurrentQ(c => c - 1)}>← Previous</button>
            {currentQ < assessment.questions.length - 1 ? (
              <button className="btn btn-filled" onClick={() => setCurrentQ(c => c + 1)}>Save &amp; Next →</button>
            ) : (
              <button className="btn btn-danger" onClick={doSubmit}>Finish &amp; Submit ✓</button>
            )}
          </div>
        </main>
        <ProctorSidebar videoStream={videoStream} events={proctorEvents} strikes={strikes} />
      </div>
    </div>
  );
}
