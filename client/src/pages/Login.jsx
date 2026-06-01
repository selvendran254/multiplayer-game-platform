import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../components/layout/PublicNavbar.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user) navigate('/lobby', { replace: true });
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) await register(username, email, password);
      else await login(email, password);
      navigate('/lobby', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || user) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  return (
    <>
      <PublicNavbar />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', minHeight: 'calc(100vh - 64px)' }}>
        {/* Left panel */}
        <div style={{
          background: 'var(--gradient-hero)', padding: '3rem 2rem',
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          color: 'white',
        }}>
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎮</div>
            <h1 className="font-display" style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem' }}>GameHub Pro</h1>
            <p style={{ opacity: 0.9, lineHeight: 1.7, marginBottom: '2rem' }}>
              Join the ultimate multiplayer gaming platform. Play with friends, climb rankings, and unlock achievements.
            </p>
            {['8 premium games', 'Real-time multiplayer', 'Friends & voice chat', 'Tournaments & ELO'].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', opacity: 0.95 }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>✓</span>
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Right panel - form */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div style={{ width: '100%', maxWidth: 420 }} className="animate-fade-up">
            <h2 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-muted mb-2">{isRegister ? 'Start your gaming journey' : 'Sign in to continue playing'}</p>

            {error && (
              <div className="card" style={{ borderColor: 'var(--danger)', background: 'var(--danger-bg)', marginBottom: '1rem', padding: '0.85rem' }}>
                <span style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              {isRegister && (
                <div>
                  <label className="input-label">Username</label>
                  <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your gamer tag" required />
                </div>
              )}
              <div>
                <label className="input-label">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
              </div>
              <div>
                <label className="input-label">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} />
              </div>
              <button type="submit" className="btn btn-primary btn-lg mt-1" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Please wait...' : isRegister ? 'Create Account →' : 'Sign In →'}
              </button>
            </form>

            <p className="text-center text-muted mt-2" style={{ fontSize: '0.9rem' }}>
              {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button type="button" onClick={() => setIsRegister(!isRegister)} style={{ background: 'none', border: 'none', color: 'var(--primary-light)', cursor: 'pointer', fontWeight: 600 }}>
                {isRegister ? 'Sign In' : 'Register Free'}
              </button>
            </p>
            <p className="text-center mt-1"><Link to="/forgot-password" style={{ fontSize: '0.85rem' }}>Forgot password?</Link></p>
          </div>
        </div>
      </div>
    </>
  );
}
