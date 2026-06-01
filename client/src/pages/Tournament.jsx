import { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Tournament() {
  const { user, apiFetch } = useAuth();
  const { isReady } = useRequireAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const [tournaments, setTournaments] = useState([]);
  const [name, setName] = useState('');
  const [gameType, setGameType] = useState('chess');

  useEffect(() => { if (isReady) load(); }, [isReady]);

  const load = async () => {
    try {
      const data = await apiFetch('/tournament');
      setTournaments(Array.isArray(data) ? data : []);
    } catch { setTournaments([]); }
  };

  const create = async () => {
    if (!name.trim()) return;
    try {
      await apiFetch('/tournament/create', { method: 'POST', body: JSON.stringify({ name, gameType }) });
      setName('');
      toast('Tournament created!', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const join = async (id) => {
    try { await apiFetch(`/tournament/${id}/join`, { method: 'POST' }); toast('Joined tournament!', 'success'); load(); }
    catch (err) { toast(err.message, 'error'); }
  };

  const start = async (id) => {
    try { await apiFetch(`/tournament/${id}/start`, { method: 'POST' }); toast('Tournament started!', 'success'); load(); }
    catch (err) { toast(err.message, 'error'); }
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <AppLayout title={`🏆 ${t('tournament')}`} subtitle="Compete in bracket-style events">
      <div className="card card-glow mb-3">
        <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>Create Tournament</h3>
        <div className="grid-2">
          <div><label className="input-label">Name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Weekend Chess Cup" /></div>
          <div>
            <label className="input-label">Game</label>
            <select value={gameType} onChange={(e) => setGameType(e.target.value)}>
              {['chess', 'ludo', 'quiz', 'tictactoe', 'connect4', 'snakes', 'uno', 'poker'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary mt-2" onClick={create}>🏆 Create Tournament</button>
      </div>

      {tournaments.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem' }}>🏅</div>
          <p className="text-muted mt-2">No active tournaments. Create one above!</p>
        </div>
      ) : tournaments.map((tr) => (
        <div key={tr._id} className="card card-hover mb-2">
          <div className="flex justify-between items-start flex-wrap gap-1">
            <div>
              <h3 className="font-display" style={{ fontWeight: 700 }}>{tr.name}</h3>
              <div className="flex gap-1 mt-1 flex-wrap">
                <span className="badge badge-primary">{tr.gameType}</span>
                <span className="badge badge-success">{tr.players?.length}/{tr.maxPlayers} players</span>
                <span className={`badge ${tr.status === 'open' ? 'badge-warning' : 'badge-primary'}`}>{tr.status}</span>
              </div>
            </div>
            <div className="flex gap-1">
              {tr.status === 'open' && <button className="btn btn-primary btn-sm" onClick={() => join(tr._id)}>Join</button>}
              {tr.status === 'open' && String(tr.hostId?._id || tr.hostId) === String(user?.id) && (
                <button className="btn btn-secondary btn-sm" onClick={() => start(tr._id)}>Start</button>
              )}
            </div>
          </div>
          {tr.bracket?.length > 0 && (
            <div className="mt-2" style={{ background: 'var(--surface-hover)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
              {tr.bracket.map((m, i) => (
                <div key={i} className="text-muted" style={{ fontSize: '0.85rem' }}>Round 1: {m.player1?.username} vs {m.player2?.username || 'BYE'}</div>
              ))}
            </div>
          )}
        </div>
      ))}
    </AppLayout>
  );
}
