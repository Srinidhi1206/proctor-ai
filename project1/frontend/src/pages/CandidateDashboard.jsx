import { useState, useEffect, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';

/* ═══════════════════════════════════════
   SUB-COMPONENTS (Performance Isolation)
   ═══════════════════════════════════════ */

const SideNav = memo(({ user, tab, onTabChange, onLogout, onHome }) => (
  <nav className="dash-sidebar frosted-blur">
    <div className="ds-logo" onClick={onHome} style={{display: 'flex', alignItems: 'center', gap: '.5rem'}}>
      <img src="/logo.png" alt="" style={{height: '28px'}} />
      <span className="text-gradient">TrustHire AI</span>
    </div>
    <div className="ds-user glass-card">
      <div className="ds-avatar">{user?.name?.[0] || 'C'}</div>
      <div>
        <div className="ds-name">{user?.name}</div>
        <div className="ds-role">Verified Candidate</div>
      </div>
    </div>
    <div className="ds-nav">
      {[
        { key: 'home', label: '🏠 Dashboard' },
        { key: 'test', label: '📋 Take a Test' },
        { key: 'practice', label: '🧠 Practice Tests' },
        { key: 'leaderboard', label: '🏆 Leaderboard' }
      ].map(t => (
        <button 
          key={t.key} 
          className={`ds-nav-btn ${tab === t.key ? 'active' : ''}`} 
          onClick={() => onTabChange(t.key)}
        >
          {t.label}
        </button>
      ))}
    </div>
    <button className="ds-logout" onClick={onLogout}>← Logout</button>
  </nav>
));

const HomeTab = memo(({ user, onSetTab, onNavigate }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.skills?.length) {
      setLoading(true);
      api.getSuggestions(user.skills)
        .then(res => setSuggestions(res.data.suggestedAssessments || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="dash-content animate-fade">
      <div className="dash-page-header glass-card p-1">
        <h2>Welcome back, {user?.name?.split(' ')?.[0] || 'Candidate'}! 👋</h2>
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
          <div className="text-muted" style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <span>🏢 {user?.company}</span>
            <span className="th-divider">|</span>
            <span>📝 Technical Profile</span>
          </div>
          
          <div className="skills-container">
            {user?.skills && user.skills.length > 0 ? (
              user.skills.map(skill => (
                <span key={skill} className="skill-badge">{skill}</span>
              ))
            ) : (
              <div className="alert alert-info py-0 px-1 m-0" style={{fontSize: '0.8rem'}}>
                No skills detected. 
                <button className="btn btn-ghost btn-sm text-accent" onClick={() => onSetTab('test')} style={{padding: '0 4px', height: 'auto'}}>
                  Upload Technical Resume
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="suggestion-section">
        <h3 style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
          <span style={{fontSize: '1.2rem'}}>✨</span> Suggested for Your Profile
        </h3>
        
        {loading ? (
          <div className="loader"></div>
        ) : suggestions.length > 0 ? (
          <div className="suggestion-grid">
            {suggestions.map(s => (
              <div key={s._id} className="glass-card suggestion-card" onClick={() => onNavigate(`/test/${s.assessmentId}`)}>
                <strong>{s.title}</strong>
                <div className="meta">
                  <span>🏢 {s.companyName}</span>
                  <span className="text-accent">View →</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-1 mt-1 text-center" style={{padding: '2rem'}}>
            <div style={{fontSize: '1.5rem', marginBottom: '0.5rem'}}>🔍</div>
            <p className="text-muted">No matching assessments for your current skills yet.</p>
            <button className="btn btn-outline btn-sm mt-1" onClick={() => onSetTab('test')}>Browse All</button>
          </div>
        )}
      </div>

      <div className="candidate-home-grid">
        <div className="chome-card glass-card frosted-blur" onClick={() => onSetTab('test')}>
          <div className="chc-icon">🚀</div>
          <h3>Take Assessment</h3>
          <p>Enter an Assessment ID shared by your recruiter to begin your secure, AI-monitored cycle.</p>
          <span className="chc-cta">Enter ID →</span>
        </div>
        <div className="chome-card glass-card frosted-blur" onClick={() => onNavigate('/practice')}>
          <div className="chc-icon">🧠</div>
          <h3>Skill Hub</h3>
          <p>180+ interactive coding challenges across DSA, System Design, and Language Kernels.</p>
          <span className="chc-cta">Open Hub →</span>
        </div>
        <div className="chome-card glass-card frosted-blur" onClick={() => onNavigate('/leaderboard')}>
          <div className="chc-icon">🏆</div>
          <h3>Leaderboard</h3>
          <p>Analyze your relative performance against 50k+ active candidates globally.</p>
          <span className="chc-cta">Global Rankings →</span>
        </div>
      </div>
    </div>
  );
});

const TestSearchTab = memo(({ assessmentInput, onInputChange, onFind, found, searching, searchError, onStartTest }) => (
  <div className="dash-content animate-fade">
    <div className="dash-page-header">
      <h2>📋 Access an Assessment</h2>
      <p className="text-muted">Enter the Assessment ID. Authorization is checked against your registered company.</p>
    </div>
    <div className="test-access-card card">
      <form onSubmit={onFind} className="test-search-form">
        <div className="form-field">
          <label>Assessment ID</label>
          <input
            className="input input-lg"
            placeholder="e.g. TECH01"
            value={assessmentInput}
            onChange={e => onInputChange(e.target.value)}
            required
            style={{ fontFamily: 'var(--mono)', letterSpacing: '.1em', textTransform: 'uppercase' }}
          />
        </div>
        {searchError && <div className="alert alert-error">{searchError}</div>}
        <button className="btn btn-filled btn-block" disabled={searching}>
          {searching ? <span className="btn-spinner" /> : 'Find Assessment →'}
        </button>
      </form>

      {found && (
        <div className="found-test-card animate-fade">
          <div className="ftc-badge">✓ Authorized Assessment</div>
          <h3>{found.title}</h3>
          <div className="ftc-meta">
            <span>🏢 {found.companyName}</span>
            <span>⏱️ {found.duration} min</span>
            <span>❓ {found.questions?.length} questions</span>
          </div>
          <p className="proctor-notice">⚠️ This is an AI-monitored test. Webcam access is required. Tab switching is tracked.</p>
          <button className="btn btn-filled btn-block mt-1" onClick={() => onStartTest(found.assessmentId)}>
            ▶ Start Test Now
          </button>
        </div>
      )}
    </div>
  </div>
));

/* ═══════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════ */

export default function CandidateDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('home');
  const [assessmentInput, setAssessmentInput] = useState('');
  const [found, setFound] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  const findTest = async (e) => {
    e.preventDefault();
    setSearchError('');
    setFound(null);
    setSearching(true);
    try {
      const res = await api.getPublicAssessment(assessmentInput.trim().toUpperCase(), user?.company);
      setFound(res.data);
    } catch (err) {
      setSearchError(err.response?.data?.message || 'No assessment found or unauthorized.');
    } finally { setSearching(false); }
  };

  const handleTabChange = useCallback((newTab) => {
    if (newTab === 'practice') navigate('/practice');
    else if (newTab === 'leaderboard') navigate('/leaderboard');
    else setTab(newTab);
  }, [navigate]);

  return (
    <div className="dashboard-wrap">
      <SideNav 
        user={user} 
        tab={tab} 
        onTabChange={handleTabChange}
        onLogout={() => { logout(); navigate('/'); }}
        onHome={() => navigate('/')}
      />
      <main className="dash-area">
        {tab === 'home' && (
          <HomeTab 
            user={user} 
            onSetTab={setTab} 
            onNavigate={navigate} 
          />
        )}
        {tab === 'test' && (
          <TestSearchTab 
            assessmentInput={assessmentInput}
            onInputChange={setAssessmentInput}
            onFind={findTest}
            found={found}
            searching={searching}
            searchError={searchError}
            onStartTest={(id) => navigate(`/test/${id}`)}
          />
        )}
      </main>
    </div>
  );
}
