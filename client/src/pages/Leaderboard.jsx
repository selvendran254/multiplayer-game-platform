import { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function Leaderboard() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [entries, setEntries] = useState([]);
  const [gameType, setGameType] = useState('');
  const [view, setView] = useState('all');
  const [loading, setLoading] = useState(true);
  const [platformStats, setPlatformStats] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/leaderboard/stats`).then((r) => r.json()).then(setPlatformStats).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    let url = `${API_URL}/leaderboard/top10`;
    if (view === 'season') url += '?season=current';
    else if (gameType) url += `?gameType=${gameType}`;
    fetch(url).then((r) => r.json()).then(setEntries).catch(() => setEntries([])).finally(() => setLoading(false));
  }, [gameType, view, token]);

  const types = ['', 'chess', 'ludo', 'quiz', 'tictactoe', 'connect4', 'snakes', 'uno', 'poker'];
  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <AppLayout title={`🏆 ${t('leaderboard')}`} subtitle="Top players & season rankings">
      {platformStats && (
        <div className="grid-3 mb-3">
          <div className="stat-card text-center"><div className="stat-value">{platformStats.totalUsers ?? 0}</div><div className="stat-label">Total Players</div></div>
          <div className="stat-card text-center"><div className="stat-value" style={{ color: 'var(--success)' }}>{platformStats.activeUsers ?? 0}</div><div className="stat-label">Online Now</div></div>
          <div className="stat-card text-center"><div className="stat-value">{entries.length}</div><div className="stat-label">Top Ranked</div></div>
        </div>
      )}
      <div className="flex gap-1 mb-2 flex-wrap">
        <button className={`btn btn-sm ${view === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('all')}>All Time</button>
        <button className={`btn btn-sm ${view === 'season' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('season')}>🌟 {t('season')}</button>
      </div>

      {view === 'all' && (
        <div className="flex gap-1 mb-3 flex-wrap">
          {types.map((type) => (
            <button key={type || 'all'} className={`btn btn-sm ${gameType === type ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setGameType(type)}>
              {type || '🎯 All'}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : entries.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem' }}>🏆</div>
          <p className="text-muted mt-2">No scores yet — be the first champion!</p>
        </div>
      ) : (
        <>
          {/* Podium */}
          {top3.length >= 2 && (
            <div className="podium mb-3">
              {[top3[1], top3[0], top3[2]].filter(Boolean).map((entry, i) => {
                const rank = i === 0 ? 2 : i === 1 ? 1 : 3;
                const medals = ['🥈', '🥇', '🥉'];
                return (
                  <div key={entry.username} className={`podium-item podium-${rank}`}>
                    <div className="podium-bar flex flex-col items-center justify-end">
                      <div className="avatar" style={{ marginBottom: '0.5rem' }}>{entry.username[0]}</div>
                      <div style={{ fontWeight: 800, fontSize: '1.5rem' }}>{medals[rank - 1]}</div>
                    </div>
                    <div style={{ fontWeight: 700 }}>{entry.username}</div>
                    <div className="text-gradient" style={{ fontWeight: 800 }}>{entry.points} pts</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-hover)', textAlign: 'left' }}>
                  {['#', 'Player', view === 'all' && 'Game', 'Points'].filter(Boolean).map((h) => (
                    <th key={h} style={{ padding: '0.85rem 1.25rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, i) => (
                  <tr key={`${entry.username}-${i}`} style={{ borderTop: '1px solid var(--border)', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '0.85rem 1.25rem', fontWeight: 700, color: i < 3 ? 'var(--gold)' : 'var(--text-muted)' }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : entry.rank || i + 1}
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <div className="flex items-center gap-1">
                        <div className="avatar avatar-sm">{entry.username[0]}</div>
                        <span style={{ fontWeight: 600 }}>{entry.username}</span>
                      </div>
                    </td>
                    {view === 'all' && <td style={{ padding: '0.85rem 1.25rem', textTransform: 'capitalize' }}><span className="badge badge-primary">{entry.gameType || '—'}</span></td>}
                    <td style={{ padding: '0.85rem 1.25rem', fontWeight: 800, color: 'var(--primary-light)' }}>{entry.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AppLayout>
  );
}
