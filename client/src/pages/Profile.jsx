import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import { AVATAR_PRESETS } from '../utils/helpers.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Profile() {
  const { apiFetch, refreshUser, user } = useAuth();
  const { isReady } = useRequireAuth();
  const toast = useToast();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');

  useEffect(() => {
    if (!isReady) return;
    apiFetch('/user/profile').then((u) => { setBio(u.bio || ''); setAvatar(u.avatar || '👤'); });
    apiFetch('/user/stats').then(setStats);
    apiFetch('/user/achievements').then((data) => setAchievements(Array.isArray(data) ? data : [])).catch(() => setAchievements([]));
  }, [isReady, apiFetch]);

  const save = async () => {
    await apiFetch('/user/profile', { method: 'PUT', body: JSON.stringify({ bio }) });
    await apiFetch('/user/avatar', { method: 'POST', body: JSON.stringify({ avatar }) });
    refreshUser();
    toast('Profile saved!', 'success');
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  const winRate = stats?.stats?.gamesPlayed > 0
    ? Math.round((stats.stats.wins / stats.stats.gamesPlayed) * 100) : 0;

  return (
    <AppLayout title={`👤 ${t('profile')}`} subtitle="Your stats, avatar & achievements">
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }} className="profile-grid">
        {/* Left - avatar card */}
        <div>
          <div className="card card-glow text-center" style={{ position: 'sticky', top: 80 }}>
            <div className="avatar avatar-lg" style={{ margin: '0 auto 1rem', width: 80, height: 80, fontSize: '2.5rem' }}>{avatar}</div>
            <h2 className="font-display" style={{ fontWeight: 800 }}>{user?.username}</h2>
            <p className="text-muted mt-1" style={{ fontSize: '0.85rem' }}>{bio || 'No bio yet'}</p>
            <div className="flex justify-center gap-1 mt-2">
              <span className="badge badge-primary">🪙 {stats?.coins ?? 0}</span>
              <span className="badge badge-success">{winRate}% WR</span>
            </div>
            <div className="divider" />
            <label className="input-label">Choose Avatar</label>
            <div className="flex flex-wrap gap-1 justify-center mt-1">
              {AVATAR_PRESETS.map((a) => (
                <button key={a} onClick={() => setAvatar(a)} style={{
                  fontSize: '1.4rem', padding: '0.35rem', borderRadius: 8, cursor: 'pointer',
                  background: avatar === a ? 'var(--primary-glow)' : 'var(--surface-hover)',
                  border: avatar === a ? '2px solid var(--primary)' : '2px solid transparent',
                }}>{a}</button>
              ))}
            </div>
            <textarea className="mt-2" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Write your bio..." rows={3} style={{ fontSize: '0.9rem' }} />
            <button className="btn btn-primary mt-2" style={{ width: '100%' }} onClick={save}>Save Profile</button>
          </div>
        </div>

        {/* Right - stats & achievements */}
        <div>
          <div className="grid-3 mb-2">
            {[
              { label: 'Games', value: stats?.stats?.gamesPlayed ?? 0, icon: '🎮' },
              { label: 'Wins', value: stats?.stats?.wins ?? 0, icon: '🏆' },
              { label: 'Streak', value: stats?.stats?.winStreak ?? 0, icon: '🔥' },
              { label: 'Best Streak', value: stats?.stats?.bestStreak ?? 0, icon: '⚡' },
              { label: 'Losses', value: stats?.stats?.losses ?? 0, icon: '💔' },
              { label: 'Score', value: stats?.stats?.totalScore ?? 0, icon: '⭐' },
            ].map((s) => (
              <div key={s.label} className="stat-card">
                <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{s.icon}</div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {stats?.seasonStats && (
            <div className="card mb-2">
              <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🌟 Season Stats ({stats.seasonStats.season})</h3>
              <div className="grid-3">
                <div className="stat-card text-center"><div className="stat-value text-gradient">{stats.seasonStats.points ?? 0}</div><div className="stat-label">Season Points</div></div>
                <div className="stat-card text-center"><div className="stat-value">#{stats.seasonStats.rank || '—'}</div><div className="stat-label">Season Rank</div></div>
                <div className="stat-card text-center"><div className="stat-value">{stats.dailyChallenge?.wins ?? 0}/3</div><div className="stat-label">Daily Wins</div></div>
              </div>
            </div>
          )}

          <div className="flex gap-1 mb-2 flex-wrap">
            <Link to="/shop" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>🛒 Coin Shop</Link>
            <Link to="/history" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>📜 Game History</Link>
            <Link to="/explore" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>🌍 Explore</Link>
          </div>

          {stats?.elo && (
            <div className="card mb-2">
              <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>♟ ELO Ratings</h3>
              <div className="grid-3">
                {Object.entries(stats.elo).map(([game, rating]) => (
                  <div key={game} className="stat-card text-center">
                    <div className="stat-value text-gradient">{rating}</div>
                    <div className="stat-label" style={{ textTransform: 'capitalize' }}>{game}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🎖️ {t('achievements')}</h3>
            <div className="grid-2">
              {achievements.map((a) => (
                <div key={a.id} className="flex items-center gap-1" style={{
                  padding: '0.75rem', borderRadius: 'var(--radius-sm)',
                  background: a.unlocked ? 'var(--success-bg)' : 'var(--surface-hover)',
                  opacity: a.unlocked ? 1 : 0.5,
                  border: `1px solid ${a.unlocked ? 'rgba(16,185,129,0.2)' : 'var(--border)'}`,
                }}>
                  <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{a.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{a.desc}</div>
                  </div>
                  {a.unlocked && <span style={{ marginLeft: 'auto' }}>✅</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:768px){.profile-grid{grid-template-columns:1fr!important;}}`}</style>
    </AppLayout>
  );
}
