import { useNavigate } from 'react-router-dom';

const features = [
  { icon: '🛡️', title: 'Intelligent Proctoring', desc: 'Real-time AI monitoring with face, eye, and voice detection.' },
  { icon: '📝', title: 'Resume Matching', desc: 'AI-driven test recommendations based on candidate skills.' },
  { icon: '🤖', title: 'AI Question Gen', desc: 'Generate high-quality assessment questions instantly.' },
  { icon: '📈', title: 'Smart Analytics', desc: 'Detailed integrity and performance insights for recruiters.' },
  { icon: '🎤', title: 'Voice Detection', desc: 'Automatic detection of background speech and multiple voices.' },
  { icon: '🚀', title: 'Proctoring SDK', desc: 'Advanced TensorFlow.js integration for edge-based monitoring.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="home-container animate-fade">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <header className="hero">
            <h1 className="hero-title animate-slide-up">
              Secure • Smart • <span className="text-gradient">Hiring</span>
            </h1>
            <p className="hero-subtitle animate-slide-up delay-1">
              TrustHire AI ensures integrity in tech assessments. AI-powered proctoring meets seamless recruitment.
            </p>
          </header>
          
          <div className="hero-actions">
            <button className="btn btn-filled" onClick={() => navigate('/register/candidate')}>
              Start Assessing
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/login/recruiter')}>
              Recruiter Portal
            </button>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES */}
      <section className="capabilities-section page-pad">
        <h2 className="section-title text-center">Intelligent Core</h2>
        <div className="capabilities-grid">
          {features.map((f, i) => (
            <div className="glass-card feat-item" key={i}>
              <div className="feat-icon-wrap">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ROLE SWITCHER */}
      <section className="role-section page-pad">
        <div className="role-grid">
          <div className="glass-card role-card recruiter-focus">
            <div className="auth-logo">⬡ TrustHire AI</div>
            <h2>Recruiter Registration</h2>
            <p>Create your recruiter account to start building assessments.</p>
            <button className="btn btn-filled" onClick={() => navigate('/register/recruiter')}>
              Get Started
            </button>
          </div>
          
          <div className="glass-card role-card candidate-focus">
            <div className="role-tag">Candidates</div>
            <h3>Prove Your Potential</h3>
            <p>Take tests in a secure environment and practice with placement-ready quizzes.</p>
            <button className="btn btn-outline" onClick={() => navigate('/register/candidate')}>
              Join Platform
            </button>
          </div>
        </div>
      </section>

      <footer className="footer-home text-center">
        <p className="text-muted">© 2026 TrustHire AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
