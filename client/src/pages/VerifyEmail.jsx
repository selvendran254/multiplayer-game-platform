import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [msg, setMsg] = useState('Verifying...');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setMsg('Invalid link'); return; }
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/verify-email?token=${token}`)
      .then((r) => r.json())
      .then((d) => setMsg(d.message))
      .catch(() => setMsg('Verification failed'));
  }, [params]);

  return (
    <>
      <Navbar />
      <div className="container text-center" style={{ paddingTop: '3rem' }}>
        <div className="card" style={{ maxWidth: 400, margin: '0 auto' }}>
          <h2>Email Verification</h2>
          <p className="mt-2">{msg}</p>
          <Link to="/login" className="btn-primary mt-2" style={{ display: 'inline-block', textDecoration: 'none' }}>Go to Login</Link>
        </div>
      </div>
    </>
  );
}
