import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function PublicNavbar() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const { t } = useLanguage();

  return (
    <header className="topnav">
      <div className="container flex items-center justify-between" style={{ width: '100%' }}>
        <Link to="/" style={{ textDecoration: 'none' }} className="flex items-center gap-1">
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'var(--gradient-hero)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>🎮</div>
          <span className="font-display text-gradient" style={{ fontWeight: 800, fontSize: '1.25rem' }}>GameHub</span>
        </Link>
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost btn-icon" onClick={toggle}>{theme === 'dark' ? '☀️' : '🌙'}</button>
          {user ? (
            <Link to="/lobby" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>{t('lobby')}</Link>
          ) : (
            <>
              <Link to="/leaderboard" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>{t('leaderboard')}</Link>
              <Link to="/login" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>{t('login')}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
