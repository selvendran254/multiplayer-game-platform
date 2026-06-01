import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSocket } from '../../hooks/useSocket.js';

const NAV = [
  { to: '/lobby', icon: '🏠', key: 'lobby' },
  { to: '/explore', icon: '🌍', key: 'explore' },
  { to: '/friends', icon: '👥', key: 'friends' },
  { to: '/shop', icon: '🛒', key: 'shop' },
  { to: '/tournament', icon: '🏆', key: 'tournament' },
  { to: '/leaderboard', icon: '📊', key: 'leaderboard' },
  { to: '/history', icon: '📜', key: 'history' },
  { to: '/profile', icon: '👤', key: 'profile' },
  { to: '/settings', icon: '⚙️', key: 'settings' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { t } = useLanguage();
  const { connected, connecting } = useSocket();
  const navigate = useNavigate();

  const statusDot = connecting ? '🟡' : connected ? '🟢' : '🔴';
  const statusText = connecting ? 'Connecting' : connected ? 'Online' : 'Offline';

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`app-sidebar ${open ? 'open' : ''}`}>
        <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-1">
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--gradient-hero)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
            }}>🎮</div>
            <div>
              <div className="font-display" style={{ fontWeight: 800, fontSize: '1.1rem' }}>GameHub</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Pro Gaming Platform</div>
            </div>
          </div>
        </div>

        {user && (
          <div style={{ padding: '1rem', margin: '0.75rem', background: 'var(--gradient-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-1">
              <div className="avatar">{user.avatar || user.username?.[0]?.toUpperCase()}</div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.username}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🪙 {user.coins ?? 0} coins</div>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-1" style={{ fontSize: '0.75rem' }}>
              <span>{statusDot}</span>
              <span className="text-muted">{statusText}</span>
            </div>
          </div>
        )}

        <nav style={{ flex: 1, paddingTop: '0.5rem', overflowY: 'auto' }}>
          {NAV.map(({ to, icon, key }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={onClose}>
              <span className="nav-item-icon">{icon}</span>
              {t(key)}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={onClose}>
              <span className="nav-item-icon">🛡️</span>
              {t('admin')}
            </NavLink>
          )}
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
          <div className="flex gap-1">
            <button className="btn btn-ghost btn-sm flex-1" onClick={toggle}>{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</button>
            <button className="btn btn-ghost btn-sm flex-1" onClick={() => { logout(); navigate('/'); onClose(); }}>{t('logout')}</button>
          </div>
        </div>
      </aside>
    </>
  );
}
