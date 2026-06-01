import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import { GAME_INFO } from '../utils/helpers.js';

export default function Explore() {
  const { apiFetch } = useAuth();
  const { isReady } = useRequireAuth();
  const { emit, connected } = useSocket();
  const navigate = useNavigate();
  const toast = useToast();
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState('');

  const load = () => {
    apiFetch('/game/rooms/active').then(setRooms).catch(() => setRooms([]));
    fetch('/api/leaderboard/stats').then((r) => r.json()).then(setStats).catch(() => {});
  };

  useEffect(() => {
    if (!isReady) return;
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, [isReady, apiFetch]);

  const filtered = rooms.filter((r) => {
    if (filter === 'waiting') return r.status === 'waiting';
    if (filter === 'active') return r.status === 'active';
    if (filter === 'all') return true;
    return r.type === filter;
  });

  const joinRoom = async (code, asSpectator = false) => {
    if (!connected) { toast('Server offline', 'error'); return; }
    setLoading(code);
    try {
      const res = await emit('room:join', { code, asSpectator });
      navigate(asSpectator ? `/game/${code}` : `/room/${code}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading('');
    }
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <AppLayout title="🌍 Explore" subtitle="Browse live rooms, spectate & join public games">
      {stats && (
        <div className="grid-4 mb-3">
          <div className="stat-card text-center"><div className="stat-value">{stats.totalUsers ?? 0}</div><div className="stat-label">Total Players</div></div>
          <div className="stat-card text-center"><div className="stat-value" style={{ color: 'var(--success)' }}>{stats.activeUsers ?? 0}</div><div className="stat-label">Online Now</div></div>
          <div className="stat-card text-center"><div className="stat-value">{rooms.length}</div><div className="stat-label">Open Rooms</div></div>
          <div className="stat-card text-center"><div className="stat-value">{rooms.filter((r) => r.status === 'active').length}</div><div className="stat-label">Live Games</div></div>
        </div>
      )}

      <div className="flex gap-1 mb-2 flex-wrap">
        {[['all', '🎯 All'], ['waiting', '⏳ Waiting'], ['active', '🔴 Live']].map(([id, label]) => (
          <button key={id} className={`btn btn-sm ${filter === id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(id)}>{label}</button>
        ))}
        {Object.keys(GAME_INFO).map((type) => (
          <button key={type} className={`btn btn-sm ${filter === type ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(type)}>
            {GAME_INFO[type].emoji}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem' }}>🎮</div>
          <h3 className="font-display mt-1" style={{ fontWeight: 700 }}>No public rooms right now</h3>
          <p className="text-muted mt-1">Create a room from the Lobby or check back soon!</p>
          <button className="btn btn-primary mt-2" onClick={() => navigate('/lobby')}>Go to Lobby →</button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((r) => {
            const info = GAME_INFO[r.type];
            return (
              <div key={r.code} className="card card-hover">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <div style={{ fontSize: '1.5rem' }}>{info?.emoji} <span style={{ fontWeight: 800 }}>{info?.name}</span></div>
                    <div className="text-muted" style={{ fontSize: '0.85rem' }}>Host: {r.hostName}</div>
                  </div>
                  <span className={`badge ${r.status === 'active' ? 'badge-danger' : 'badge-success'}`}>
                    {r.status === 'active' ? '🔴 LIVE' : '⏳ Waiting'}
                  </span>
                </div>
                <div className="flex gap-1 mb-2 flex-wrap">
                  <span className="badge badge-primary">{r.code}</span>
                  <span className="badge badge-primary">{r.players}/{r.maxPlayers} players</span>
                  {r.isVsAI && <span className="badge badge-warning">🤖 AI</span>}
                  {r.spectators > 0 && <span className="badge badge-primary">👁 {r.spectators} watching</span>}
                </div>
                <div className="flex gap-1">
                  {r.status === 'waiting' && (
                    <button className="btn btn-primary btn-sm flex-1" disabled={!!loading || !connected} onClick={() => joinRoom(r.code)}>
                      Join Room
                    </button>
                  )}
                  {r.status === 'active' && (
                    <button className="btn btn-secondary btn-sm flex-1" disabled={!!loading || !connected} onClick={() => joinRoom(r.code, true)}>
                      👁 Spectate
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
