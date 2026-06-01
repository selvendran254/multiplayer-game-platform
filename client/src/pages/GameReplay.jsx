import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function GameReplay() {
  const { id } = useParams();
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();
  const [replay, setReplay] = useState(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    apiFetch(`/game/replay/${id}`).then(setReplay);
  }, [user, apiFetch, navigate, id]);

  if (!replay) return (<><Navbar /><div className="container">Loading replay...</div></>);

  const moves = replay.replay || [];

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="mb-2">🎬 Game Replay — {replay.type}</h1>
        <div className="card">
          <p>Duration: {replay.duration}s · Moves: {moves.length}</p>
          <div className="flex gap-1 mt-2">
            <button className="btn-secondary" disabled={step <= 0} onClick={() => setStep(step - 1)}>← Prev</button>
            <span>Step {step + 1} / {Math.max(moves.length, 1)}</span>
            <button className="btn-secondary" disabled={step >= moves.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
          </div>
          {moves[step] && (
            <pre className="mt-2" style={{ background: 'var(--surface-hover)', padding: '1rem', borderRadius: 8, overflow: 'auto' }}>
              {JSON.stringify(moves[step], null, 2)}
            </pre>
          )}
        </div>
      </div>
    </>
  );
}
