import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSound } from '../context/SoundContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { setSoundEnabled } from '../utils/sounds.js';

const NOTIF_OPTS = [
  { key: 'notifyFriendInvite', label: 'Friend Invites', desc: 'When a friend invites you to play' },
  { key: 'notifyYourTurn', label: 'Your Turn', desc: 'When it is your move in a game' },
  { key: 'notifyTournament', label: 'Tournaments', desc: 'Tournament start & match alerts' },
  { key: 'notifyGameResult', label: 'Game Results', desc: 'Win/loss notifications' },
];

const GAME_DEFAULTS = [
  { key: 'defaultPrivate', label: 'Private rooms by default', type: 'checkbox' },
  { key: 'defaultVsAI', label: 'vs AI by default', type: 'checkbox' },
  { key: 'defaultQuizCategory', label: 'Default quiz category', type: 'select', options: ['', 'geography', 'science', 'math', 'history', 'sports', 'literature'] },
  { key: 'defaultQuizDifficulty', label: 'Default quiz difficulty', type: 'select', options: ['', 'easy', 'medium', 'hard'] },
];

export default function Settings() {
  const { user, apiFetch, refreshUser, logout } = useAuth();
  const { isReady } = useRequireAuth();
  const { theme, setTheme } = useTheme();
  const { lang, setLanguage, t } = useLanguage();
  const { play } = useSound();
  const { requestPermission } = useNotification();
  const toast = useToast();
  const [sounds, setSounds] = useState(localStorage.getItem('sounds') !== '0');
  const [volume, setVolume] = useState(user?.settings?.soundVolume ?? 80);
  const [prefs, setPrefs] = useState({
    notifyFriendInvite: user?.settings?.notifyFriendInvite !== false,
    notifyYourTurn: user?.settings?.notifyYourTurn !== false,
    notifyTournament: user?.settings?.notifyTournament !== false,
    notifyGameResult: user?.settings?.notifyGameResult !== false,
    defaultPrivate: user?.settings?.defaultPrivate || false,
    defaultVsAI: user?.settings?.defaultVsAI || false,
    defaultQuizCategory: user?.settings?.defaultQuizCategory || '',
    defaultQuizDifficulty: user?.settings?.defaultQuizDifficulty || '',
    showOnlineStatus: user?.settings?.showOnlineStatus !== false,
    allowFriendRequests: user?.settings?.allowFriendRequests !== false,
  });

  const saveSettings = async (updates) => {
    try {
      await apiFetch('/user/profile', { method: 'PUT', body: JSON.stringify({ settings: updates }) });
      refreshUser();
    } catch (err) { toast(err.message, 'error'); }
  };

  const updatePref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    saveSettings({ [key]: value });
    toast('Setting saved', 'success');
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <AppLayout title={`⚙️ ${t('settings')}`} subtitle="Full control over your account & gameplay">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {/* Account */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>👤 Account</h3>
          <div className="toggle-row"><span className="text-muted">Username</span><strong>{user?.username}</strong></div>
          <div className="toggle-row"><span className="text-muted">Email</span><span style={{ fontSize: '0.85rem' }}>{user?.email}</span></div>
          <div className="toggle-row">
            <span className="text-muted">Email verified</span>
            <span className={`badge ${user?.emailVerified ? 'badge-success' : 'badge-warning'}`}>
              {user?.emailVerified ? '✓ Verified' : 'Pending'}
            </span>
          </div>
          <div className="flex gap-1 mt-2 flex-wrap">
            <Link to="/profile" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>Edit Profile</Link>
            <Link to="/forgot-password" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>Change Password</Link>
            {!user?.emailVerified && <Link to="/verify-email" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>Verify Email</Link>}
          </div>
        </div>

        {/* Appearance */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🎨 Appearance</h3>
          <div className="toggle-row">
            <div><div style={{ fontWeight: 600 }}>🌐 {t('language')}</div></div>
            <select style={{ width: 'auto' }} value={lang} onChange={(e) => { setLanguage(e.target.value); saveSettings({ language: e.target.value }); toast('Language updated', 'success'); }}>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
          <div className="toggle-row">
            <div style={{ fontWeight: 600 }}>Theme</div>
            <div className="flex gap-1">
              <button className={`btn btn-sm ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setTheme('dark'); saveSettings({ theme: 'dark' }); }}>🌙 Dark</button>
              <button className={`btn btn-sm ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setTheme('light'); saveSettings({ theme: 'light' }); }}>☀️ Light</button>
            </div>
          </div>
          <div className="toggle-row">
            <span style={{ fontWeight: 600 }}>Room theme</span>
            <span className="badge badge-primary">{user?.settings?.roomTheme || 'default'}</span>
          </div>
          <Link to="/shop" className="btn btn-secondary btn-sm mt-1" style={{ textDecoration: 'none' }}>🛒 Buy themes in Shop</Link>
        </div>

        {/* Sound */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🔊 Sound</h3>
          <div className="toggle-row">
            <span style={{ fontWeight: 600 }}>{t('sounds')}</span>
            <input type="checkbox" checked={sounds} onChange={(e) => { setSounds(e.target.checked); setSoundEnabled(e.target.checked); saveSettings({ sounds: e.target.checked }); play('click'); }} />
          </div>
          <div className="toggle-row">
            <span>Volume: {volume}%</span>
            <input type="range" min="0" max="100" value={volume} onChange={(e) => { setVolume(+e.target.value); saveSettings({ soundVolume: +e.target.value }); }} style={{ width: 120 }} />
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🔔 Notifications</h3>
          <div className="toggle-row">
            <span>Browser push</span>
            <button className="btn btn-secondary btn-sm" onClick={() => { requestPermission(); toast('Permission requested', 'info'); }}>Enable</button>
          </div>
          {NOTIF_OPTS.map(({ key, label, desc }) => (
            <div key={key} className="toggle-row">
              <div><div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{label}</div><div className="text-muted" style={{ fontSize: '0.78rem' }}>{desc}</div></div>
              <input type="checkbox" checked={prefs[key]} onChange={(e) => updatePref(key, e.target.checked)} />
            </div>
          ))}
        </div>

        {/* Gameplay defaults */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🎮 Gameplay Defaults</h3>
          {GAME_DEFAULTS.map(({ key, label, type, options }) => (
            <div key={key} className="toggle-row">
              <span style={{ fontSize: '0.9rem' }}>{label}</span>
              {type === 'checkbox' ? (
                <input type="checkbox" checked={prefs[key]} onChange={(e) => updatePref(key, e.target.checked)} />
              ) : (
                <select style={{ width: 'auto', fontSize: '0.85rem' }} value={prefs[key]} onChange={(e) => updatePref(key, e.target.value)}>
                  {options.map((o) => <option key={o || 'any'} value={o}>{o || 'Any'}</option>)}
                </select>
              )}
            </div>
          ))}
        </div>

        {/* Privacy */}
        <div className="card">
          <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🔒 Privacy</h3>
          <div className="toggle-row">
            <div><div style={{ fontWeight: 600 }}>Show online status</div><div className="text-muted" style={{ fontSize: '0.78rem' }}>Friends see when you are online</div></div>
            <input type="checkbox" checked={prefs.showOnlineStatus} onChange={(e) => updatePref('showOnlineStatus', e.target.checked)} />
          </div>
          <div className="toggle-row">
            <div><div style={{ fontWeight: 600 }}>Allow friend requests</div><div className="text-muted" style={{ fontSize: '0.78rem' }}>Others can send you requests</div></div>
            <input type="checkbox" checked={prefs.allowFriendRequests} onChange={(e) => updatePref('allowFriendRequests', e.target.checked)} />
          </div>
          <button className="btn btn-danger btn-sm mt-2" onClick={() => { logout(); toast('Logged out', 'info'); }}>Logout</button>
        </div>
      </div>
    </AppLayout>
  );
}
