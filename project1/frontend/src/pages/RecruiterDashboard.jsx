import { useState, useEffect, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import socket from '../socket';
import SessionReplay from '../components/SessionReplay';

/* ═══════════════════════════════════════
   SUB-COMPONENTS (Performance Isolation)
   ═══════════════════════════════════════ */

// Question Block refactored to prevent full-dash re-renders
const QuestionBlock = memo(({ q, index, onUpdate, onRemove }) => {
  return (
    <div className="q-block card animate-fade">
      <div className="qb-row">
        <span className={`q-type-badge ${q.type}`}>{q.type.toUpperCase()} Q{index + 1}</span>
        <button type="button" className="q-del" onClick={() => onRemove(index)}>✕</button>
      </div>
      <textarea 
        className="input" 
        rows={2} 
        placeholder="Question text..." 
        value={q.question} 
        onChange={e => onUpdate(index, 'question', e.target.value)} 
        required 
      />
      {q.type === 'mcq' && (
        <div className="opts-grid">
          {q.options.map((o, oi) => (
            <input 
              key={oi} 
              className="input sm" 
              placeholder={`Option ${oi + 1}`} 
              value={o} 
              onChange={e => {
                const newOpts = [...q.options];
                newOpts[oi] = e.target.value;
                onUpdate(index, 'options', newOpts);
              }} 
            />
          ))}
          <input 
            className="input sm highlight" 
            placeholder="Correct Answer" 
            value={q.correctAnswer} 
            onChange={e => onUpdate(index, 'correctAnswer', e.target.value)} 
          />
        </div>
      )}
      {q.type === 'coding' && (
        <textarea 
          className="input code-textarea" 
          rows={4} 
          placeholder="Starting code template..." 
          value={q.codeTemplate} 
          onChange={e => onUpdate(index, 'codeTemplate', e.target.value)} 
        />
      )}
    </div>
  );
});

// isolated Create Tab to prevent re-renders of the entire dashboard while typing
const CreateTab = memo(({ user, onCreated }) => {
  const [form, setForm] = useState({ companyName: user?.company || '', title: '', duration: 60, scheduledAt: '' });
  const [questions, setQuestions] = useState([]);
  const [creating, setCreating] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTopic, setAiTopic] = useState('');

  const addQ = (type) => setQuestions(q => [...q, {
    type, question: '', options: type === 'mcq' ? ['', '', '', ''] : [],
    correctAnswer: '', codeTemplate: type === 'coding' ? '# Your code here\n' : '',
    languages: ['python3', 'java', 'cpp', 'c']
  }]);

  const handleAiGen = async (type) => {
    if (!aiTopic) return alert('Enter a topic first (e.g. React Hooks)');
    setAiLoading(true);
    try {
      const res = await api.aiGenerateQuestions(aiTopic, type, 3, 'Medium');
      setQuestions(prev => [...prev, ...res.data.questions]);
    } catch (err) { alert('AI Gen failed. Check your API key.'); }
    finally { setAiLoading(false); }
  };

  const updateQuestion = useCallback((i, field, val) => {
    setQuestions(prev => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: val };
      return next;
    });
  }, []);

  const removeQuestion = useCallback((i) => {
    setQuestions(prev => prev.filter((_, j) => j !== i));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!questions.length) { alert('Add at least one question.'); return; }
    setCreating(true);
    try {
      await api.createAssessment({ ...form, questions, recruiterEmail: user?.email });
      alert('✅ Assessment deployed!');
      onCreated();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setCreating(false); }
  };

  return (
    <div className="dash-content animate-fade">
      <div className="dph"><h2>Construct Assessment</h2><p className="text-muted">Pro logic + AI assisted generation</p></div>
      
      <div className="glass-card frosted-blur mb-2" style={{padding: '1rem'}}>
        <h4 className="text-accent mb-1">🤖 AI Question Generator</h4>
        <div className="form-row-3" style={{alignItems: 'flex-end'}}>
          <div className="form-field" style={{flex: 2}}>
            <label>Topic / Skill</label>
            <input className="input" placeholder="e.g. Node.js, Python Data Science, SQL Joins" value={aiTopic} onChange={e => setAiTopic(e.target.value)} />
          </div>
          <div className="qb-add-btns" style={{gap: '.5rem'}}>
            <button type="button" className="btn btn-outline btn-sm" disabled={aiLoading} onClick={() => handleAiGen('mcq')}>Gen MCQ</button>
            <button type="button" className="btn btn-outline btn-sm" disabled={aiLoading} onClick={() => handleAiGen('coding')}>Gen Code</button>
            <button type="button" className="btn btn-outline btn-sm" disabled={aiLoading} onClick={() => handleAiGen('subjective')}>Gen Subj</button>
          </div>
        </div>
        {aiLoading && <div className="loader mt-1" style={{width: '20px', height: '20px'}} />}
      </div>

      <form onSubmit={handleCreate} className="create-form glass-card frosted-blur">
        <div className="form-row-3">
          <div className="form-field">
            <label>Title</label>
            <input className="input" placeholder="Frontend Dev" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="form-field">
            <label>Duration</label>
            <input className="input" type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))} required />
          </div>
          <div className="form-field">
            <label>Schedule</label>
            <input className="input" type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
          </div>
        </div>

        <div className="q-builder-area">
          <div className="qb-header">
            <h4>Questions ({questions.length})</h4>
            <div className="qb-add-btns">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => addQ('mcq')}>＋ MCQ</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => addQ('subjective')}>＋ Subjective</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => addQ('coding')}>＋ Coding</button>
            </div>
          </div>
          <div className="q-list-scroll">
            {questions.map((q, i) => (
              <QuestionBlock 
                key={i} 
                q={q} 
                index={i} 
                onUpdate={updateQuestion} 
                onRemove={removeQuestion} 
              />
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-filled btn-block mt-2" disabled={creating}>
          {creating ? 'Deploying...' : '🚀 Deploy Assessment'}
        </button>
      </form>
    </div>
  );
});

const TestsTab = memo(({ assessments, loading, onSelect, onCreate, origin }) => (
  <div className="dash-content animate-fade">
    <div className="dph">
      <div><h2>Assessments</h2><p className="text-muted">Active tests for your company</p></div>
      <button className="btn btn-filled btn-sm" onClick={onCreate}>+ New Assessment</button>
    </div>
    {loading ? <div className="loader" /> : assessments.length === 0 ? (
      <div className="empty-state"><h3>No tests created</h3><button className="btn btn-filled mt-1" onClick={onCreate}>Create Now</button></div>
    ) : (
      <div className="assess-grid">
        {assessments.map(a => (
          <div className="assess-card card" key={a._id}>
            <div className="ac-top">
              <span className="assess-id-chip"><code>{a.assessmentId}</code></span>
              <span className="text-muted" style={{fontSize: '.8rem'}}>{new Date(a.createdAt).toLocaleDateString()}</span>
            </div>
            <h3>{a.title}</h3>
            <div className="ac-meta">
              <span>⏱ {a.duration}min</span>
              <span>❓ {a.questions?.length} Qs</span>
            </div>
            <div className="ac-actions">
              <button className="btn btn-filled btn-sm" onClick={() => onSelect(a, 'reports')}>Reports</button>
              <button className="btn btn-outline btn-sm" onClick={() => onSelect(a, 'analytics')}>Stats</button>
              <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(`${origin}/test/${a.assessmentId}`)}>Link</button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
));

const AnalyticsTab = memo(({ assessment, analytics, onBack }) => {
  const riskCls = (lvl) => lvl === 'High' ? 'danger' : lvl === 'Medium' ? 'warn' : 'good';
  return (
    <div className="dash-content animate-fade">
      <div className="dph">
        <div>
          <h2>Performance Analytics</h2>
          <p className="text-muted">{assessment?.title || 'Select a test to see insights'}</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onBack}>Back to Tests</button>
      </div>

      {!assessment || !analytics ? (
        <div className="empty-state"><p>Loading analytics...</p></div>
      ) : (
        <div className="analytics-grid">
          <div className="stats-row">
            <div className="stat-card card">
              <div className="sc-val">{analytics.totalSubmissions}</div>
              <div className="sc-key">Total Candidates</div>
            </div>
            <div className="stat-card card">
              <div className="sc-val text-danger">{analytics.riskDistribution.High}</div>
              <div className="sc-key">High Risk Alerts</div>
            </div>
          </div>

          <div className="chart-section card">
            <h3>Question Difficulty (Success Rate)</h3>
            <div className="v-bar-chart">
              {analytics.questionDifficulty.map(q => (
                <div className="v-bar-row" key={q.index}>
                  <div className="v-bar-label">Q{q.index + 1}</div>
                  <div className="v-bar-wrap">
                    <div className="v-bar-fill" style={{ width: `${q.solvedPercent}%`, background: q.solvedPercent < 30 ? 'var(--red)' : q.solvedPercent < 70 ? 'var(--yellow)' : 'var(--green)' }} />
                  </div>
                  <div className="v-bar-val">{q.solvedPercent}%</div>
                </div>
              ))}
            </div>
          </div>

          <div className="leaderboard-section card">
            <h3>Candidate Risk Ranking</h3>
            <table className="lb-table">
              <thead><tr><th>Candidate</th><th>Risk Score</th><th>Level</th></tr></thead>
              <tbody>
                {analytics.ranking.map((c, i) => (
                  <tr key={i}>
                    <td>{c.name}</td>
                    <td>{c.riskScore}</td>
                    <td><span className={`int-badge ${riskCls(c.riskLevel)}`}>{c.riskLevel}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
});

const ReportsTab = memo(({ assessment, submissions, selectedSub, onSelectSub, onBackToList }) => {
  const riskCls = (lvl) => lvl === 'High' ? 'danger' : lvl === 'Medium' ? 'warn' : 'good';
  return (
    <div className="dash-content animate-fade">
       <div className="dph">
        <div>
          <h2>Test Results</h2>
          <p className="text-muted">{assessment?.title || 'Select a test'}</p>
        </div>
        {selectedSub && <button className="btn btn-ghost btn-sm" onClick={onBackToList}>← Back</button>}
      </div>

      {!assessment && <div className="empty-state"><p>Select an assessment to view submissions.</p></div>}

      {assessment && selectedSub && (
        <div className="sub-detail glass-card frosted-blur">
          <div className="sdd-top">
            <div><h3 className="text-gradient" style={{fontSize: '1.5rem'}}>{selectedSub.candidateName}</h3><p className="text-muted">{selectedSub.candidateEmail}</p></div>
            <div className={`score-big ${riskCls(selectedSub.riskLevel)}`}>{selectedSub.riskLevel}<span>Risk Level</span></div>
          </div>
          <div className="breach-stats">
             {[
               ['Tab Switches', selectedSub.tabSwitchCount], 
               ['Voice Warnings', selectedSub.voiceWarnings || 0],
               ['Suspicious Pastes', selectedSub.suspiciousPastes || 0],
               ['Eye movement', selectedSub.eyeMovementWarnings || 0],
               ['Face Missing', selectedSub.faceNotDetectedCount], 
               ['Multi-face', selectedSub.multipleFaceDetected || 0]
             ].map(([k, v]) => (
              <div className="bs-item glass-card" key={k}><div className="bs-val">{v}</div><div className="bs-key">{k}</div></div>
            ))}
          </div>
          <div className="mt-2" style={{borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem'}}>
            <h4 className="text-accent mb-1">Interactive Session Replay</h4>
            <SessionReplay events={selectedSub.sessionEvents || []} />
          </div>
          <div className="sdd-actions mt-2"><a className="btn btn-filled" href={api.getReportUrl(selectedSub._id)} target="_blank" rel="noreferrer">Download Secure PDF Report</a></div>
        </div>
      )}

      {assessment && !selectedSub && (
        <div className="sub-list">
          {submissions.map(s => (
            <div className="sub-row card" key={s._id} onClick={() => onSelectSub(s)}>
              <div className="sr-info"><strong>{s.candidateName}</strong><div className="text-muted">{s.candidateEmail}</div></div>
              <div className={`int-badge ${riskCls(s.riskLevel)}`}>{s.riskLevel} Risk</div>
              <button className="btn btn-outline btn-sm">Review Replay</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

const SideNav = memo(({ user, tab, onTabChange, onLogout, onHome }) => (
  <nav className="dash-sidebar frosted-blur">
    <div className="ds-logo" onClick={onHome} style={{display: 'flex', alignItems: 'center', gap: '.5rem'}}>
      <img src="/logo.png" alt="" style={{height: '28px'}} />
      <span className="text-gradient">TrustHire AI</span>
    </div>
    <div className="ds-user glass-card">
      <div className="ds-avatar">{user?.name?.[0] || 'R'}</div>
      <div>
        <div className="ds-name">{user?.name || 'Recruiter'}</div>
        <div className="ds-role">🏢 {user?.company || 'Enterprise'}</div>
      </div>
    </div>
    <div className="ds-nav">
      {[
        { id: 'tests', label: 'Library', icon: '📚' },
        { id: 'create', label: 'Builder', icon: '🛠️' },
        { id: 'talent', label: 'Talent AI', icon: '✨' },
        { id: 'live', label: 'Live', icon: '🔴' },
        { id: 'reports', label: 'Reports', icon: '📊' },
        { id: 'analytics', label: 'Analytics', icon: '📈' },
      ].map(({ id, label, icon }) => (
        <button key={id} className={`ds-nav-btn ${tab === id ? 'active' : ''}`} onClick={() => onTabChange(id)}>
          <span style={{marginRight: '8px'}}>{icon}</span> {label}
        </button>
      ))}
    </div>
    <button className="ds-logout" onClick={onLogout}>← Logout</button>
  </nav>
));

/* ═══════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════ */

const TalentTab = memo(() => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleMatch = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const res = await api.resumeMatch(formData);
      setResult(res.data);
    } catch (err) { alert('Resume analysis failed. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="dash-content animate-fade">
      <div className="dph"><h2>Talent AI Hub</h2><p className="text-muted">Smart matching and candidate insights</p></div>
      <div className="glass-card frosted-blur p-2 text-center" style={{maxWidth: '600px', margin: '0 auto'}}>
        <div style={{fontSize: '3rem', marginBottom: '1rem'}}>📄</div>
        <h3>Resume-to-Test Matcher</h3>
        <p className="text-muted mb-2">Upload a candidate resume (PDF) to find the best matching assessments from your library.</p>
        
        <form onSubmit={handleMatch} className="auth-form">
          <div className="form-field">
            <input type="file" accept=".pdf" onChange={e => setFile(e.target.files[0])} style={{margin: '0 auto'}} />
          </div>
          <button className="btn btn-filled btn-block mt-1" disabled={loading || !file}>
            {loading ? 'Analyzing...' : 'Match Resume →'}
          </button>
        </form>

        {result && (
          <div className="mt-2 text-left animate-slide-up">
            <h4 className="text-accent">Extracted Skills:</h4>
            <div className="glass-card p-1 mb-1" style={{background: 'rgba(var(--accent-rgb), 0.1)'}}>
              <strong>🔍 Detected Skills:</strong> {result.skills?.join(', ') || 'N/A'}
            </div>
            {result.suggestedAssessments?.length > 0 ? (
              <>
                <h4 className="mb-1">Top Matching Assessments:</h4>
                <div className="res-list">
                  {result.suggestedAssessments.map(a => (
                    <div key={a._id} className="res-item glass-card p-1 mb-1" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <div><strong>{a.title}</strong><br/><small>{a.questions?.length || 0} Questions • {a.duration}m</small></div>
                      <button className="btn btn-ghost small" onClick={() => navigate(`/test/${a.assessmentId}`)}>View</button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="alert alert-info">No assessments match these specific skills yet. Try creating one!</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

const LiveTab = memo(({ selectedAssessment }) => {
  const [liveEvents, setLiveEvents] = useState([]);
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    if (!selectedAssessment) return;
    
    socket.connect();
    socket.emit('join_assessment', selectedAssessment.assessmentId);

    socket.on('live_proctor_update', (event) => {
      setLiveEvents(prev => [{ ...event, id: Date.now() }, ...prev.slice(0, 19)]);
      setActiveCount(c => c + 1); // Mocking active session tracking
    });

    return () => {
      socket.off('live_proctor_update');
      socket.disconnect();
    };
  }, [selectedAssessment]);

  if (!selectedAssessment) return (
    <div className="full-center text-center p-3">
      <div style={{fontSize: '3rem'}}>👀</div>
      <h3>No Assessment Selected</h3>
      <p className="text-muted">Select an assessment from the Library to monitor live activity.</p>
    </div>
  );

  return (
    <div className="dash-content animate-fade">
      <div className="dph">
        <div>
          <h2>Live Monitoring: {selectedAssessment.title}</h2>
          <p className="text-muted">Real-time pulses from active candidate sessions</p>
        </div>
        <div className="glass-card frosted-blur p-1">
          <span className="live-dot pulse"></span> <strong>Active Sessions: {activeCount}</strong>
        </div>
      </div>

      <div className="live-feed-grid">
        <div className="glass-card frosted-blur p-2" style={{flex: 1}}>
          <h4 className="mb-2">⚠️ Real-time Security Alerts</h4>
          <div className="live-event-list">
            {liveEvents.length > 0 ? liveEvents.map(e => (
              <div key={e.id} className={`live-event-item glass-card animate-slide-up ${e.type === 'auto_submit' ? 'danger' : 'warn'}`}>
                <div className="lei-hdr">
                  <strong>{e.candidateName}</strong>
                  <span className="text-muted small">{new Date().toLocaleTimeString()}</span>
                </div>
                <p>{e.message}</p>
              </div>
            )) : <p className="text-muted text-center py-2">Waiting for candidate pulses...</p>}
          </div>
        </div>
        
        <div className="glass-card frosted-blur p-2" style={{width: '350px'}}>
          <h4 className="mb-2">Assessment Pulse</h4>
          <div className="pulse-visualizer">
             {/* Dynamic pulse visualization could go here */}
             <div className="pulse-circle"></div>
             <p className="text-muted text-center mt-1 small">Monitoring WebSocket integrity...</p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default function RecruiterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('tests');
  const [assessments, setAssessments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadAssessments(); }, []);

  const loadAssessments = async () => {
    setLoading(true);
    try { const r = await api.getAssessmentsByRecruiter(user?.email || ''); setAssessments(r.data); }
    catch { } finally { setLoading(false); }
  };

  const loadSubmissions = async (aid) => {
    setLoading(true);
    try { const r = await api.getSubmissions(aid); setSubmissions(r.data); }
    catch { } finally { setLoading(false); }
  };

  const loadAnalytics = async (aid) => {
    setLoading(true);
    try { const r = await api.getAnalytics(aid); setAnalytics(r.data); }
    catch { } finally { setLoading(false); }
  }

  const handleCreated = useCallback(() => {
    setTab('tests');
    loadAssessments();
  }, [user?.email]);

  const handleSelectAssessment = useCallback((a, nextTab) => {
    setSelectedAssessment(a);
    setSelectedSub(null);
    setTab(nextTab);
    if (nextTab === 'reports') loadSubmissions(a.assessmentId);
    if (nextTab === 'analytics') loadAnalytics(a.assessmentId);
  }, []);

  const handleTabChange = useCallback((newTab) => {
    setTab(newTab);
    if (newTab === 'reports' && selectedAssessment) loadSubmissions(selectedAssessment.assessmentId);
    if (newTab === 'analytics' && selectedAssessment) loadAnalytics(selectedAssessment.assessmentId);
  }, [selectedAssessment]);

  return (
    <div className="dashboard-wrap">
      <SideNav 
        user={user} 
        tab={tab} 
        onTabChange={handleTabChange} 
        onLogout={() => { logout(); navigate('/'); }} 
        onHome={() => navigate('/')} 
      />
      <main className="dash-main-area">
        {tab === 'tests' && (
          <TestsTab 
            assessments={assessments} 
            loading={loading} 
            onSelect={handleSelectAssessment} 
            onCreate={() => setTab('create')} 
            origin={window.location.origin}
          />
        )}
        {tab === 'create' && (
          <CreateTab 
            user={user} 
            onCreated={handleCreated} 
          />
        )}
        {tab === 'reports' && (
          <ReportsTab 
            assessment={selectedAssessment} 
            submissions={submissions} 
            selectedSub={selectedSub} 
            onSelectSub={setSelectedSub} 
            onBackToList={() => setSelectedSub(null)}
          />
        )}
        {tab === 'analytics' && (
          <AnalyticsTab 
            assessment={selectedAssessment} 
            analytics={analytics} 
            onBack={() => setTab('tests')}
          />
        )}
        {tab === 'talent' && <TalentTab />}
        {tab === 'live' && <LiveTab selectedAssessment={selectedAssessment} />}
      </main>
    </div>
  );
}
