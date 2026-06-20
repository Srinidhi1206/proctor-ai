import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { role } = useParams();
  const navigate = useNavigate();
  const { loginRecruiter, loginCandidate } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (role === 'recruiter') {
        const res = await api.recruiterLogin(form);
        loginRecruiter(res.data.user);
        navigate('/recruiter');
      } else {
        const res = await api.candidateLogin(form);
        loginCandidate(res.data.user);
        navigate('/candidate');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const isRecruiter = role === 'recruiter';

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">⬡ ProctorAssess</div>
          <div className="role-toggle">
            <Link to="/login/recruiter" className={`rtab ${isRecruiter ? 'active' : ''}`}>🏢 Recruiter</Link>
            <Link to="/login/candidate" className={`rtab ${!isRecruiter ? 'active' : ''}`}>🧑‍💻 Candidate</Link>
          </div>
          <h2>{isRecruiter ? 'Recruiter Sign In' : 'Candidate Sign In'}</h2>
          <p>{isRecruiter ? 'Access your recruitment dashboard.' : 'Access your practice and assessments.'}</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label>Email Address</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
          </div>

          <button className={`btn ${isRecruiter ? 'btn-filled' : 'btn-filled-green'} btn-block mt-1`} type="submit" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : `Sign In →`}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to={`/register/${role}`} className="text-accent">Register here</Link>
        </div>

        {!isRecruiter && (
          <div className="auth-demo-tip">
            💡 Demo: <code>recruiter@demo.com</code> / <code>demo1234</code> for Recruiter
          </div>
        )}
      </div>
    </div>
  );
}
