import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatDuration, GAME_INFO } from '../utils/helpers.js';

export default function GameHistory() {
  const { user, apiFetch } = useAuth();
  const { isReady } = useRequireAuth();
  const { t } = useLanguage();
  const [games, setGames] = useState([]);
  const [filter, setFilter] = useState('all');
  const [gameFilter, setGameFilter] = useState('');

  useEffect(() => {
    if (isReady) apiFetch('/game/history').then(setGames).catch(() => {});
  }, [isReady, apiFetch]);

  const filtered = games.filter((g) => {
    if (gameFilter && g.type !== gameFilter) return false;
    if (filter === 'wins') return String(g.winner) === String(user.id);
    if (filter === 'losses') return String(g.winner) !== String(user.id) && g.winner;
    return true;
  });

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <AppLayout title={`📜 ${t('history')}`} subtitle="Your past games and replays">
      <div className="flex gap-1 mb-2 flex-wrap">
        {[['all', 'All Games'], ['wins', '🏆 Wins'], ['losses', 'Losses']].map(([id, label]) => (
          <button key={id} className={`btn btn-sm ${filter === id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(id)}>{label}</button>
        ))}
        <select style={{ width: 'auto' }} value={gameFilter} onChange={(e) => setGameFilter(e.target.value)}>
          <option value="">All types</option>
          {Object.keys(GAME_INFO).map((t) => <option key={t} value={t}>{GAME_INFO[t].name}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem' }}>🎮</div>
          <p className="text-muted mt-2">No games played yet. Head to the lobby!</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-hover)' }}>
                {['Game', 'Room', 'Duration', 'Result', ''].map((h) => (
                  <th key={h} style={{ padding: '0.85rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((g) => {
                const won = String(g.winner) === String(user.id);
                const info = GAME_INFO[g.type];
                return (
                  <tr key={g._id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <span style={{ marginRight: '0.5rem' }}>{info?.emoji}</span>
                      <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{g.type}</span>
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem' }}><span className="badge badge-primary">{g.roomCode}</span></td>
                    <td style={{ padding: '0.85rem 1.25rem' }} className="text-muted">{formatDuration(g.duration || 0)}</td>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <span className={`badge ${won ? 'badge-success' : 'badge-danger'}`}>{won ? '🏆 Win' : 'Loss'}</span>
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <Link to={`/replay/${g._id}`} className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>{t('replay')} →</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
