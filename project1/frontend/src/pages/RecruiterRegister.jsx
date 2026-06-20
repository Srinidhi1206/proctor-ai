import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function RecruiterRegister() {
  const navigate = useNavigate();
  const { loginRecruiter } = useAuth();
  const [form, setForm] = useState({ name: '', company: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.recruiterRegister(form);
      loginRecruiter(res.data.user);
      navigate('/recruiter');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">⬡ TrustHire AI</div>
          <h2>Recruiter Registration</h2>
          <p>Create your recruiter account to start building assessments.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label>Full Name</label>
            <input className="input" placeholder="Jane Smith" value={form.name} onChange={set('name')} required />
          </div>
          <div className="form-field">
            <label>Company Name</label>
            <input className="input" placeholder="Acme Corp" value={form.company} onChange={set('company')} required />
          </div>
          <div className="form-field">
            <label>Work Email</label>
            <input className="input" type="email" placeholder="jane@acme.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input className="input" type="password" placeholder="Minimum 6 characters" value={form.password} onChange={set('password')} required minLength={6} />
          </div>
          <button className="btn btn-filled btn-block mt-1" type="submit" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : 'Create Recruiter Account →'}
          </button>
        </form>

        <div className="auth-footer">
          Already registered? <Link to="/login/recruiter" className="text-accent">Sign in here</Link>
        </div>
      </div>
    </div>
  );
}
