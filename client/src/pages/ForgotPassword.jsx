import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ForgotPassword() {
  const { apiFetch } = useAuth();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const data = await apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
    setMsg(data.message);
  };

  return (
    <>
      <Navbar />
      <div className="container flex justify-center" style={{ paddingTop: '3rem' }}>
        <div className="card" style={{ maxWidth: 400, width: '100%' }}>
          <h2>Forgot Password</h2>
          <form onSubmit={submit} className="mt-2">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
            <button type="submit" className="btn-primary mt-2" style={{ width: '100%' }}>Send Reset Link</button>
          </form>
          {msg && <p className="mt-2 text-muted">{msg}</p>}
          <Link to="/login" className="mt-2" style={{ display: 'block' }}>← Back to login</Link>
        </div>
      </div>
    </>
  );
}
