import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import RecruiterRegister from './pages/RecruiterRegister';
import CandidateRegister from './pages/CandidateRegister';
import RecruiterLogin from './pages/RecruiterLogin';
import CandidateLogin from './pages/CandidateLogin';
import RecruiterDashboard from './pages/RecruiterDashboard';
import CandidateDashboard from './pages/CandidateDashboard';
import TestPage from './pages/TestPage';
import PracticePage from './pages/PracticePage';
import LeaderboardPage from './pages/LeaderboardPage';
import Chatbot from './components/Chatbot';

function SecurityProvider({ children }) {
  useEffect(() => {
    const noCtx = (e) => e.preventDefault();
    const noKeys = (e) => {
      if ((e.ctrlKey && ['u','s'].includes(e.key.toLowerCase())) || e.key === 'F12') e.preventDefault();
    };
    document.addEventListener('contextmenu', noCtx);
    document.addEventListener('keydown', noKeys);
    return () => { document.removeEventListener('contextmenu', noCtx); document.removeEventListener('keydown', noKeys); };
  }, []);
  return children;
}

function Navbar() {
  const location = useLocation();
  const { role, user, logout } = useAuth();
  const isAuthPage = location.pathname.startsWith('/login') || location.pathname.startsWith('/register');
  const isTestPage = location.pathname.startsWith('/test/');
  const hidden = isTestPage; // Keep navbar hidden only in test environment

  if (hidden) return null;

  return (
    <nav className="navbar frosted-blur">
      <Link to="/" className="nav-brand">
        <img src="/logo.png" alt="TrustHire AI" className="nav-logo-img" />
        <span className="text-gradient">TrustHire AI</span>
      </Link>
      <div className="nav-center">
        <Link to="/practice" className={location.pathname === '/practice' ? 'nav-link active' : 'nav-link'}>Practice</Link>
        <Link to="/leaderboard" className={location.pathname === '/leaderboard' ? 'nav-link active' : 'nav-link'}>Leaderboard</Link>
      </div>
      <div className="nav-right">
        {!role ? (
          <>
            <Link to="/login/candidate" className="btn btn-ghost">Candidate Login</Link>
            <Link to="/login/recruiter" className="btn btn-ghost">Recruiter Login</Link>
            <Link to="/register/candidate" className="btn btn-filled">Get Started</Link>
          </>
        ) : (
          <>
            <Link to={role === 'recruiter' ? '/recruiter' : '/candidate'} className="btn btn-outline">
              {user?.name || 'Dashboard'}
            </Link>
            <button className="btn btn-ghost" onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

function Protected({ allowed, children }) {
  const { role } = useAuth();
  if (role !== allowed) return <Navigate to={allowed === 'recruiter' ? '/login/recruiter' : '/login/candidate'} replace />;
  return children;
}

function AppRoutes() {
  const location = useLocation();
  const isTestPage = location.pathname.startsWith('/test/');
  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/"                  element={<HomePage />} />
        <Route path="/register/recruiter" element={<RecruiterRegister />} />
        <Route path="/register/candidate" element={<CandidateRegister />} />
        <Route path="/login/recruiter"    element={<RecruiterLogin />} />
        <Route path="/login/candidate"    element={<CandidateLogin />} />
        <Route path="/recruiter"          element={<Protected allowed="recruiter"><RecruiterDashboard /></Protected>} />
        <Route path="/candidate"          element={<Protected allowed="candidate"><CandidateDashboard /></Protected>} />
        <Route path="/test/:assessmentId" element={<TestPage />} />
        <Route path="/practice"           element={<PracticePage />} />
        <Route path="/leaderboard"        element={<LeaderboardPage />} />
        <Route path="*"                   element={<Navigate to="/" replace />} />
      </Routes>
      <Chatbot />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SecurityProvider>
          <AppRoutes />
        </SecurityProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
