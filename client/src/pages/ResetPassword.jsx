import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const { apiFetch } = useAuth();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const data = await apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token: params.get('token'), password }),
    });
    setMsg(data.message);
  };

  return (
    <>
      <Navbar />
      <div className="container flex justify-center" style={{ paddingTop: '3rem' }}>
        <div className="card" style={{ maxWidth: 400, width: '100%' }}>
          <h2>Reset Password</h2>
          <form onSubmit={submit} className="mt-2">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" minLength={6} required />
            <button type="submit" className="btn-primary mt-2" style={{ width: '100%' }}>Reset</button>
          </form>
          {msg && <p className="mt-2">{msg}</p>}
          <Link to="/login">← Login</Link>
        </div>
      </div>
    </>
  );
}
