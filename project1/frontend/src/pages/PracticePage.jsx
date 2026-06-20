import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { startProctoring, stopProctoring, getStats, getStream } from '../services/ProctorService';
import ProctorSidebar from '../components/ProctorSidebar';

const TOPICS = [
  { key: 'dsa',      icon: '🔤', label: 'Data Structures & Algorithms', color: '#6366f1' },
  { key: 'python',   icon: '🐍', label: 'Python',                       color: '#10b981' },
  { key: 'java',     icon: '☕', label: 'Java',                          color: '#f59e0b' },
  { key: 'cpp',      icon: '⚙️', label: 'C++',                          color: '#ef4444' },
  { key: 'c',        icon: '🦾', label: 'C Programming',                color: '#64748b' },
  { key: 'dp',       icon: '🫐', label: 'Dynamic Programming',          color: '#f472b6' },
  { key: 'sql',      icon: '🗄️', label: 'SQL & Databases',              color: '#3b82f6' },
  { key: 'aptitude', icon: '🧮', label: 'Quantitative Aptitude',        color: '#8b5cf6' },
  { key: 'verbal',   icon: '📖', label: 'Verbal Ability',               color: '#ec4899' },
];

export default function PracticePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tests, setTests] = useState([]);
  const [activeTest, setActiveTest] = useState(null);   // test metadata
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Active quiz state
  const [current, setCurrent]     = useState(0);
  const [answers, setAnswers]     = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [score, setScore]         = useState(0);

  // Proctoring state
  const [proctorEvents, setProctorEvents] = useState([]);
  const [videoStream, setVideoStream] = useState(null);
  const [strikes, setStrikes] = useState(0);
  const [proctorAlert, setProctorAlert] = useState('');
  const [alertType, setAlertType] = useState('warn');

  useEffect(() => { api.getPracticeTests().then(r => setTests(r.data)); }, []);

  const openTest = async (test) => {
    setLoading(true);
    setActiveTest(test);
    setCurrent(0);
    setAnswers({});
    setSubmitted(false);
    setStartTime(Date.now());
    setProctorEvents([]);
    setStrikes(0);
    
    try {
      const r = await api.getPracticeTest(test._id);
      setQuestions(r.data.questions);
      
      // Start proctoring automatically for practice too
      await startProctoring((type, msg) => {
        setProctorEvents(p => [...p.slice(-25), { type, message: msg, time: new Date().toLocaleTimeString() }]);
        setProctorAlert(msg);
        setAlertType(type === 'auto_submit' ? 'danger' : 'warn');
        if (['tab_switch', 'auto_submit'].includes(type)) setStrikes(s => s + 1);
        setTimeout(() => setProctorAlert(''), 5000);
      }, handleSubmit);
      setVideoStream(getStream());
    } catch (err) {
      console.error("Failed to start practice:", err);
    } finally { setLoading(false); }
  };

  const handleSelect = (opt) => {
    if (submitted) return;
    setAnswers(a => ({ ...a, [current]: opt }));
  };

  const handleNext = () => {
    if (current < questions.length - 1) setCurrent(c => c + 1);
  };

  const handlePrev = () => {
    if (current > 0) setCurrent(c => c - 1);
  };

  const handleSubmit = async () => {
    stopProctoring();
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    let sc = 0;
    questions.forEach((q, i) => {
      if ((answers[i] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) sc++;
    });
    setScore(sc);
    setSubmitted(true);

    try {
      await api.addLeaderboardEntry({
        candidateName: user?.name || 'Anonymous',
        candidateEmail: user?.email || '',
        topic: activeTest.topic,
        score: sc,
        totalQuestions: questions.length,
        timeTaken
      });
    } catch {}
  };

  /* ── TOPIC SELECTION ── */
  if (!activeTest) {
    const topicMap = {};
    tests.forEach(t => { topicMap[t.topic] = t; });

    return (
      <div className="practice-page page-pad">
        <div className="page-header">
          <h1>🧠 Practice Hub</h1>
          <p className="text-muted">Select a topic to begin. One question at a time — no pressure!</p>
        </div>
        <div className="topic-grid">
          {TOPICS.map(({ key, icon, label, color }) => {
            const t = topicMap[key];
            return (
              <div
                key={key}
                className={`topic-card card ${t ? '' : 'disabled'}`}
                style={{ '--accent': color }}
                onClick={() => t && openTest(t)}
              >
                <div className="tc-icon">{icon}</div>
                <h3>{label}</h3>
                <p>{t ? `${t.questions?.length || 20} questions` : 'Coming soon'}</p>
                {t && <button className="btn btn-topic" style={{ background: color }}>Start →</button>}
              </div>
            );
          })}
        </div>
        <div className="lb-invite card">
          🏆 Scores are automatically added to the <strong>Leaderboard</strong> after each test!
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/leaderboard')}>View Leaderboard</button>
        </div>
      </div>
    );
  }

  if (loading) return <div className="full-center"><div className="loader" /></div>;

  const topicMeta = TOPICS.find(t => t.key === activeTest.topic) || { icon: '📋', label: activeTest.topic, color: '#6366f1' };
  const q = questions[current];

  /* ── POST-SUBMIT RESULTS ── */
  if (submitted) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="practice-page page-pad">
        <div className="page-header">
          <button className="btn btn-ghost btn-sm" onClick={() => setActiveTest(null)}>← Topics</button>
          <h2>{topicMeta.icon} {activeTest.title} — Results</h2>
        </div>
        <div className="results-banner card text-center">
          <div className={`score-circle ${pct >= 80 ? 'good' : pct >= 50 ? 'warn' : 'danger'}`}>
            {score}<span>/{questions.length}</span>
          </div>
          <p className="score-msg">{pct >= 80 ? '🎉 Excellent work!' : pct >= 50 ? '👍 Good effort! Keep it up.' : '📚 Need more practice? Try again!'}</p>
          <div className="score-sub-label">Score logged to leaderboard as <strong>{user?.name || 'Anonymous'}</strong></div>
          <div className="results-actions">
            <button className="btn btn-filled" onClick={() => navigate('/leaderboard')}>🏆 Leaderboard</button>
            <button className="btn btn-outline" onClick={() => { setSubmitted(false); setCurrent(0); setAnswers({}); setStartTime(Date.now()); }}>Retry</button>
            <button className="btn btn-ghost" onClick={() => setActiveTest(null)}>Other Topics</button>
          </div>
        </div>
        {/* Show all questions with correct/wrong */}
        <div className="review-list">
          {questions.map((q, i) => {
            const ua = answers[i] || '';
            const correct = ua.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
            return (
              <div className={`review-card card ${correct ? 'rq-correct' : 'rq-wrong'}`} key={i}>
                <div className="rq-header">
                  <span className="rq-num">Q{i + 1}</span>
                  <span className={`rq-result ${correct ? 'correct' : 'wrong'}`}>{correct ? '✅ Correct' : '❌ Wrong'}</span>
                </div>
                <p className="rq-text">{q.question}</p>
                {q.type === 'mcq' && (
                  <div className="rq-opts">
                    {q.options.map((opt, oi) => {
                      let cls = 'rq-opt';
                      if (opt === q.correctAnswer) cls += ' rq-correct-opt';
                      else if (opt === ua && !correct) cls += ' rq-wrong-opt';
                      return <span key={oi} className={cls}>{opt}</span>;
                    })}
                  </div>
                )}
                {q.explanation && <div className="rq-explanation">💡 {q.explanation}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── ONE QUESTION AT A TIME ── */
  if (!questions || questions.length === 0) return <div className="full-center"><div className="loader" /></div>;
  const userAns = answers[current] || '';
  const progress = ((current) / questions.length) * 100;
  const isLast = current === questions.length - 1;

  return (
    <div className="practice-page test-env">
      {proctorAlert && <div className={`proctor-banner ${alertType}`}>{proctorAlert}</div>}
      <div className="page-pad">
        <div className="practice-header">
        <button className="btn btn-ghost btn-sm" onClick={() => setActiveTest(null)}>← Topics</button>
        <div className="practice-title">{topicMeta.icon} {activeTest.title}</div>
        <div className="practice-prog-text">{current + 1} / {questions.length}</div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${progress}%`, background: topicMeta.color }} />
      </div>

      {/* Question card */}
      <div className="pq-card card">
        <div className="pq-header">
          <span className={`q-type-badge ${q.type}`}>{q.type.toUpperCase()}</span>
          <span className="pq-qnum">Question {current + 1}</span>
        </div>
        <p className="pq-text">{q.question}</p>

        {q.type === 'mcq' && (
          <div className="pq-opts">
            {q.options.map((opt, oi) => (
              <label key={oi} className={`pq-opt-card ${userAns === opt ? 'selected' : ''}`}>
                <input type="radio" name={`q${current}`} value={opt}
                  checked={userAns === opt} onChange={() => handleSelect(opt)} />
                <span className="pq-opt-letter">{String.fromCharCode(65 + oi)}</span>
                <span>{opt}</span>
              </label>
            ))}
          </div>
        )}

        {q.type === 'subjective' && (
          <textarea className="input pq-textarea" rows={5} placeholder="Write your answer..."
            value={userAns} onChange={e => setAnswers(a => ({ ...a, [current]: e.target.value }))} />
        )}

        {/* Navigation */}
        <div className="pq-nav-row">
          <button className="btn btn-ghost" disabled={current === 0} onClick={handlePrev}>← Previous</button>
          <div className="pq-dot-row">
            {questions.map((_, i) => (
              <span key={i} className={`pq-dot ${i === current ? 'active' : ''} ${answers[i] ? 'done' : ''}`} onClick={() => setCurrent(i)} />
            ))}
          </div>
          {isLast ? (
            <button className="btn btn-filled-green" onClick={handleSubmit}>Submit Test ✓</button>
          ) : (
            <button className="btn btn-filled" onClick={handleNext}>Save &amp; Next →</button>
          )}
        </div>
      </div>
      <ProctorSidebar videoStream={videoStream} events={proctorEvents} strikes={strikes} />
    </div>
  </div>
  );
}
