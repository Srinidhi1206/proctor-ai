import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function CandidateRegister() {
  const navigate = useNavigate();
  const { loginCandidate } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', company: '' });
  const [resume, setResume] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => formData.append(key, form[key]));
      if (resume) formData.append('resume', resume);

      const res = await api.candidateRegister(formData);
      loginCandidate(res.data.user);
      navigate('/candidate');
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
          <h2>Candidate Registration</h2>
          <p>Create your account to access assessments and practice tests.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label>Full Name</label>
            <input className="input" placeholder="John Doe" value={form.name} onChange={set('name')} required />
          </div>
          <div className="form-field">
            <label>Email Address</label>
            <input className="input" type="email" placeholder="john@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input className="input" type="password" placeholder="Minimum 6 characters" value={form.password} onChange={set('password')} required minLength={6} />
          </div>
          <div className="form-field">
            <label>Company Name</label>
            <input className="input" placeholder="Enter the company you are applying for" value={form.company} onChange={set('company')} required />
          </div>
          <div className="form-field">
            <label>Upload Resume (PDF)</label>
            <input type="file" accept=".pdf" onChange={(e) => setResume(e.target.files[0])} required />
          </div>
          <button className="btn btn-filled-green btn-block mt-1" type="submit" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : 'Create Candidate Account →'}
          </button>
        </form>

        <div className="auth-footer">
          Already registered? <Link to="/login/candidate" className="text-accent">Sign in here</Link>
        </div>
      </div>
    </div>
  );
}
