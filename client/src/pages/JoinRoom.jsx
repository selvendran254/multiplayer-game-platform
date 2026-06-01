import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';

export default function JoinRoom() {
  const { code } = useParams();
  const { isReady } = useRequireAuth(`/login?redirect=/join/${code}`);
  const { emit, connected } = useSocket();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Joining room...');
  const [password, setPassword] = useState('');
  const [asSpectator, setAsSpectator] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const tryJoin = (pwd, spectate) => {
    setStatus('Joining room...');
    emit('room:join', { code: code.toUpperCase(), password: pwd || undefined, asSpectator: spectate })
      .then((res) => navigate(spectate ? `/game/${code.toUpperCase()}` : `/room/${code.toUpperCase()}`, { replace: true }))
      .catch((err) => {
        if (err.message?.toLowerCase().includes('password')) {
          setNeedsPassword(true);
          setStatus('This room requires a password');
        } else {
          setStatus(err.message);
          setTimeout(() => navigate('/lobby', { replace: true }), 3000);
        }
      });
  };

  useEffect(() => {
    if (!isReady || !connected || attempted) return;
    setAttempted(true);
    tryJoin('', false);
  }, [isReady, connected, code, attempted]);

  return (
    <AppLayout title="Join Room" subtitle={`Code: ${code?.toUpperCase()}`}>
      <div className="card text-center" style={{ maxWidth: 420, margin: '2rem auto', padding: '2rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎮</div>
        <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{status}</p>
        <p className="text-muted mb-2">Room: <strong>{code?.toUpperCase()}</strong></p>

        {needsPassword && (
          <div style={{ textAlign: 'left' }}>
            <label className="input-label">Room Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
            <label className="flex items-center gap-1 mt-1 mb-2" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={asSpectator} onChange={(e) => setAsSpectator(e.target.checked)} /> Join as spectator
            </label>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => tryJoin(password, asSpectator)}>Join Room →</button>
          </div>
        )}

        {!needsPassword && !connected && <p className="text-muted mt-2">Connecting to server...</p>}
      </div>
    </AppLayout>
  );
}
