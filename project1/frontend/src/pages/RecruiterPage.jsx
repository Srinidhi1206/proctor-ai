import { useState, useEffect } from 'react';
import { createAssessment, getAssessments, getSubmissions } from '../api';

export default function RecruiterPage() {
  const [assessments, setAssessments] = useState([]);
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    const res = await getAssessments();
    setAssessments(res.data);
  };

  const loadSubmissions = async (id) => {
    setLoading(true);
    const res = await getSubmissions(id);
    setSubmissions(res.data);
    setLoading(false);
  };

  const addQuestion = (type) => {
    setQuestions([...questions, { 
      question: '', 
      type, 
      options: type === 'mcq' ? ['', '', '', ''] : [],
      codeTemplate: type === 'coding' ? '// Write your code here' : ''
    }]);
  };

  const updateQuestion = (idx, field, value) => {
    const q = [...questions];
    q[idx][field] = value;
    setQuestions(q);
  };

  const updateOption = (qIdx, oIdx, val) => {
    const q = [...questions];
    q[qIdx].options[oIdx] = val;
    setQuestions(q);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await createAssessment({ companyName, title, duration, questions });
    alert("Assessment Created Successfully!");
    setTitle('');
    setCompanyName('');
    setDuration('');
    setQuestions([]);
    loadAssessments();
  };

  return (
    <div className="page recruiter-page page-pad animate-fade">
      <header className="page-header">
        <h1 className="text-gradient">TrustHire AI • Recruiter Terminal</h1>
        <div className="stats-row">
          <div className="badge-premium frosted-blur">Deploying: Enterprise Security v4.2</div>
        </div>
      </header>

      <div className="grid-2-1">
        {/* Left: Dashboard & Submissions */}
        <div className="glass-card list-card">
          <div className="tabs">
            <button className={`tab-btn ${!activeAssessment ? 'active' : ''}`} onClick={() => setActiveAssessment(null)}>Active Assessments ({assessments.length})</button>
            {activeAssessment && <button className="tab-btn active">Reports: {activeAssessment.title}</button>}
          </div>

          {!activeAssessment ? (
            <div className="table-container mt-1">
              <table>
                <thead>
                  <tr>
                    <th>Terminal ID</th>
                    <th>Assessment Title</th>
                    <th>Questions</th>
                    <th>Completion</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map(a => (
                    <tr key={a._id}>
                      <td><code className="text-accent">{a.assessmentId}</code></td>
                      <td><strong>{a.title}</strong></td>
                      <td>{a.questions.length}</td>
                      <td>{a.submissionsCount || 0}</td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => { setActiveAssessment(a); loadSubmissions(a.assessmentId); }}>Analyze Results</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="submissions-view animate-fade">
              <button className="btn btn-ghost mb-1" onClick={() => setActiveAssessment(null)}>← Return to Monitor</button>
              {loading ? <div className="loader" /> : (
                <div className="submission-cards">
                  {submissions.length === 0 ? <p className="text-center py-2 text-muted">No candidate cycles detected for this ID.</p> : submissions.map(s => (
                    <div className="glass-card submission-item frosted-blur" key={s._id} style={{ marginBottom: '1rem', borderLeft: `4px solid ${s.riskLevel === 'High' ? 'var(--red)' : s.riskLevel === 'Medium' ? 'var(--yellow)' : 'var(--accent)'}` }}>
                      <div className="sub-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ margin: 0 }}>{s.candidateName}</h4>
                          <small className="text-muted">{s.candidateEmail}</small>
                        </div>
                        <div className={`int-badge ${s.riskLevel?.toLowerCase() || 'good'}`}>
                          Risk: {s.riskLevel || 'Low'}
                        </div>
                      </div>
                      <div className="sub-stats mt-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.5rem', fontSize: '.85rem' }}>
                        <span>🚫 Tab Sw: {s.tabSwitchCount}</span>
                        <span>👥 Multi-Face: {s.multipleFaceDetected || 0}</span>
                        <span>🎤 Voice Warn: {s.voiceWarnings || 0}</span>
                        <span>📋 Suspicious Paste: {s.suspiciousPastes || 0}</span>
                        <span> 👀 Eye Warn: {s.eyeMovementWarnings || 0}</span>
                        <span> ⏳ Time: {Math.floor(s.timeTaken/60)}m {s.timeTaken%60}s</span>
                      </div>
                      
                      {s.aiFeedback && (
                        <div className="ai-summary-pill mt-1" style={{ background: 'var(--glass)', padding: '.75rem', borderRadius: '8px', fontSize: '.85rem', border: '1px solid var(--glass-border)' }}>
                          <strong className="text-accent">🤖 AI Synthesis:</strong>
                          <p className="text-muted" style={{ margin: '.3rem 0 0' }}>{s.aiFeedback.length > 120 ? s.aiFeedback.substring(0, 120) + '...' : s.aiFeedback}</p>
                        </div>
                      )}

                      <div className="sub-log-preview mt-1 text-muted" style={{ fontSize: '.75rem' }}>
                        <strong>Latest Incident:</strong> {s.suspiciousLog[s.suspiciousLog.length-1] || 'Session Integrity Verified ✅'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Creator Form */}
        <div className="card form-card">
          <div className="section-header">
            <h3>✨ Create Assessment</h3>
          </div>
          <form onSubmit={handleCreate} className="form">
            <input className="input" placeholder="Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
            <input className="input" placeholder="Assessment Title" value={title} onChange={e => setTitle(e.target.value)} required />
            <input className="input" placeholder="Duration (min)" type="number" value={duration} onChange={e => setDuration(e.target.value)} required />
            
            <div className="question-builder">
              <h4>Questions ({questions.length})</h4>
              {questions.map((q, idx) => (
                <div key={idx} className="builder-item card">
                  <header>
                    <span>Q{idx+1} ({q.type.toUpperCase()})</span>
                    <button type="button" className="btn-close" onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}>×</button>
                  </header>
                  <textarea 
                    className="input" 
                    placeholder="Enter question text..." 
                    value={q.question} 
                    onChange={e => updateQuestion(idx, 'question', e.target.value)} 
                    required 
                  />
                  {q.type === 'mcq' && (
                    <div className="options-grid">
                      {q.options.map((opt, oIdx) => (
                        <input 
                          key={oIdx} 
                          className="input sm" 
                          placeholder={`Option ${oIdx+1}`} 
                          value={opt} 
                          onChange={e => updateOption(idx, oIdx, e.target.value)} 
                          required 
                        />
                      ))}
                    </div>
                  )}
                  {q.type === 'coding' && (
                    <div className="code-template">
                      <label>Starting Code Template:</label>
                      <textarea 
                        className="input code-area" 
                        value={q.codeTemplate} 
                        onChange={e => updateQuestion(idx, 'codeTemplate', e.target.value)}
                      />
                    </div>
                  )}
                </div>
              ))}
              
              <div className="btn-group-row">
                <button type="button" className="btn btn-outline" onClick={() => addQuestion('mcq')}>+ MCQ</button>
                <button type="button" className="btn btn-outline" onClick={() => addQuestion('subjective')}>+ Subjective</button>
                <button type="button" className="btn btn-outline" onClick={() => addQuestion('coding')}>+ Coding</button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block mt-1">Deploy Assessment</button>
          </form>
        </div>
      </div>
    </div>
  );
}
