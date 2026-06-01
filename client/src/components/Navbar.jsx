import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0.75rem 1.5rem' }}>
      <div className="container flex items-center justify-between" style={{ padding: 0, flexWrap: 'wrap', gap: '0.5rem' }}>
        <Link to="/" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)', textDecoration: 'none' }}>
          🎮 GameHub
        </Link>
        <div className="flex items-center gap-1" style={{ flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={toggle} style={{ padding: '0.4rem 0.6rem' }} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {user ? (
            <>
              <Link to="/lobby" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('lobby')}</Link>
              <Link to="/friends" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('friends')}</Link>
              <Link to="/tournament" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('tournament')}</Link>
              <Link to="/leaderboard" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('leaderboard')}</Link>
              <Link to="/profile" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('profile')}</Link>
              {user.role === 'admin' && <Link to="/admin" className="btn-secondary" style={{ padding: '0.4rem 0.8rem', textDecoration: 'none' }}>{t('admin')}</Link>}
              <span className="text-muted">🪙{user.coins ?? 0}</span>
              <span className="text-muted">{user.avatar || '👤'} {user.username}</span>
              <button className="btn-secondary" onClick={() => { logout(); navigate('/'); }}>{t('logout')}</button>
            </>
          ) : (
            <Link to="/login" className="btn-primary" style={{ textDecoration: 'none' }}>{t('login')}</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
