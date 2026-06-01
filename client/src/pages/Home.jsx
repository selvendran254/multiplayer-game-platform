import { Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../components/layout/PublicNavbar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { GAME_INFO } from '../utils/helpers.js';
import { useEffect, useState } from 'react';

const FEATURES = [
  { icon: '🎮', title: '8 Premium Games', desc: 'Chess, Ludo, Quiz, UNO, Poker & more' },
  { icon: '👥', title: 'Play with Friends', desc: 'Invite, voice chat, private rooms' },
  { icon: '🏆', title: 'Rankings & ELO', desc: 'Season leaderboard, achievements, coins' },
  { icon: '🏅', title: 'Tournaments', desc: 'Bracket-style competitive events' },
  { icon: '🤖', title: 'AI Opponent', desc: 'Practice vs bot anytime' },
  { icon: '🌐', title: 'Tamil + English', desc: 'Bilingual interface support' },
  { icon: '🛒', title: 'Coin Shop', desc: 'Avatars, themes, XP boosts' },
  { icon: '👁', title: 'Spectator Mode', desc: 'Watch live games in Explore' },
  { icon: '📅', title: 'Daily Challenges', desc: 'Win 3 games, earn bonus coins' },
];

const QUICK_ACTIONS = [
  { icon: '🏠', label: 'Lobby', path: '/lobby', desc: 'Create & join rooms' },
  { icon: '🌍', label: 'Explore', path: '/explore', desc: 'Browse live games' },
  { icon: '👥', label: 'Friends', path: '/friends', desc: 'Play with friends' },
  { icon: '🛒', label: 'Shop', path: '/shop', desc: 'Spend coins' },
  { icon: '🏆', label: 'Tournament', path: '/tournament', desc: 'Compete' },
  { icon: '📊', label: 'Leaderboard', path: '/leaderboard', desc: 'Rankings' },
];

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/leaderboard/stats').then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  return (
    <>
      <PublicNavbar />
      <section className="hero container">
        <div className="hero-badge animate-fade-up">✨ Professional Multiplayer Platform</div>
        <h1 className="animate-fade-up">
          Play. Compete.<br />
          <span className="text-gradient">Win Together.</span>
        </h1>
        <p className="animate-fade-up">{t('playTogether')} — 8 games, friends, tournaments, voice chat, achievements & pro rankings.</p>
        <div className="flex justify-center gap-2 animate-fade-up" style={{ flexWrap: 'wrap' }}>
          {user ? (
            <>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/lobby')}>🎮 Go to Lobby →</button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/explore')}>🌍 Explore Live Games</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>{t('getStarted')} →</Link>
              <Link to="/leaderboard" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>{t('leaderboard')}</Link>
            </>
          )}
        </div>
      </section>

      {stats && (
        <section className="container mb-3">
          <div className="grid-4">
            <div className="stat-card text-center"><div className="stat-value text-gradient">{stats.totalUsers ?? 0}</div><div className="stat-label">Registered Players</div></div>
            <div className="stat-card text-center"><div className="stat-value" style={{ color: 'var(--success)' }}>{stats.activeUsers ?? 0}</div><div className="stat-label">Online Now</div></div>
            <div className="stat-card text-center"><div className="stat-value">8</div><div className="stat-label">Game Types</div></div>
            <div className="stat-card text-center"><div className="stat-value">24/7</div><div className="stat-label">Live Multiplayer</div></div>
          </div>
        </section>
      )}

      {user && (
        <section className="container mb-3">
          <h2 className="font-display mb-2" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Quick Actions</h2>
          <div className="grid-3">
            {QUICK_ACTIONS.map((a) => (
              <button key={a.path} className="card card-hover text-left" style={{ cursor: 'pointer', border: '1px solid var(--border)' }} onClick={() => navigate(a.path)}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{a.icon}</div>
                <div style={{ fontWeight: 700 }}>{a.label}</div>
                <div className="text-muted" style={{ fontSize: '0.85rem' }}>{a.desc}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="container mb-3">
        <h2 className="font-display text-center mb-2" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Platform Features</h2>
        <div className="grid-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-hover">
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{f.icon}</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{f.title}</h3>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mb-3">
        <h2 className="font-display text-center mb-2" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Choose Your Game</h2>
        <div className="grid-4">
          {Object.entries(GAME_INFO).map(([type, game]) => (
            <div
              key={type}
              className="game-card"
              role={user ? 'button' : undefined}
              tabIndex={user ? 0 : undefined}
              onClick={user ? () => navigate('/lobby') : undefined}
              style={{ cursor: user ? 'pointer' : 'default' }}
            >
              <div className="game-card-icon">{game.emoji}</div>
              <div className="game-card-title">{game.name}</div>
              <div className="game-card-desc">{game.desc}</div>
              <div className="badge badge-primary mt-1">{game.players}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container mb-3">
        <div className="card card-glow text-center" style={{ padding: '3rem 2rem' }}>
          <h2 className="font-display text-gradient" style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Ready to Play?</h2>
          <p className="text-muted mb-2">{user ? `Welcome back, ${user.username}! Jump into a game now.` : 'Join thousands of players. Create account in 30 seconds.'}</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate(user ? '/lobby' : '/login')}>
            {user ? '🎮 Enter Lobby' : 'Create Free Account'}
          </button>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '2rem 0', textAlign: 'center' }}>
        <p className="text-dim" style={{ fontSize: '0.85rem' }}>© 2026 GameHub — Professional Multiplayer Gaming Platform</p>
      </footer>
    </>
  );
}
