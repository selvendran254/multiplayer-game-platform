import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import PlayWithFriendModal from '../components/Modal/PlayWithFriendModal.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSound } from '../context/SoundContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GAME_INFO, copyToClipboard } from '../utils/helpers.js';

const CATEGORIES = [
  { id: 'all', label: 'All Games', icon: '🎯' },
  { id: 'strategy', label: 'Strategy', icon: '♟️', types: ['chess', 'tictactoe', 'connect4'] },
  { id: 'party', label: 'Party', icon: '🎉', types: ['ludo', 'uno', 'snakes'] },
  { id: 'brain', label: 'Brain', icon: '🧠', types: ['quiz', 'poker'] },
  { id: 'quick', label: 'Quick (2P)', icon: '⚡', types: ['tictactoe', 'connect4', 'chess'] },
  { id: 'group', label: 'Group (4P)', icon: '👨‍👩‍👧‍👦', types: ['ludo', 'uno', 'snakes', 'quiz', 'poker'] },
];

const SORT_OPTIONS = [
  { id: 'default', label: 'Default' },
  { id: 'name', label: 'A → Z' },
  { id: 'players', label: 'Players' },
];

export default function Lobby() {
  const { user, apiFetch } = useAuth();
  const { isReady, loading: authLoading } = useRequireAuth();
  const { emit, connected, connecting, error: socketError } = useSocket();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { play } = useSound();
  const toast = useToast();
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState('');
  const [category, setCategory] = useState('all');
  const [isPrivate, setIsPrivate] = useState(false);
  const [password, setPassword] = useState('');
  const [isVsAI, setIsVsAI] = useState(false);
  const [quizCategory, setQuizCategory] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState('');
  const [onlineFriends, setOnlineFriends] = useState([]);
  const [playFriend, setPlayFriend] = useState(null);
  const [stats, setStats] = useState(null);
  const [sortBy, setSortBy] = useState('default');
  const [joinAsSpectator, setJoinAsSpectator] = useState(false);
  const [platformStats, setPlatformStats] = useState(null);
  const [claimingDaily, setClaimingDaily] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    apiFetch('/user/friends').then((f) => setOnlineFriends(f.filter((x) => x.isOnline))).catch(() => {});
    apiFetch('/user/stats').then(setStats).catch(() => {});
    fetch('/api/leaderboard/stats').then((r) => r.json()).then(setPlatformStats).catch(() => {});
    // Apply saved defaults from settings
    if (user?.settings) {
      if (user.settings.defaultPrivate) setIsPrivate(true);
      if (user.settings.defaultVsAI) setIsVsAI(true);
      if (user.settings.defaultQuizCategory) setQuizCategory(user.settings.defaultQuizCategory);
      if (user.settings.defaultQuizDifficulty) setQuizDifficulty(user.settings.defaultQuizDifficulty);
    }
  }, [isReady, apiFetch, user?.settings]);

  const filteredGames = Object.entries(GAME_INFO).filter(([type]) => {
    if (category === 'all') return true;
    const cat = CATEGORIES.find((c) => c.id === category);
    return cat?.types?.includes(type);
  }).sort((a, b) => {
    if (sortBy === 'name') return a[1].name.localeCompare(b[1].name);
    if (sortBy === 'players') return a[1].players.localeCompare(b[1].players);
    return 0;
  });

  const createRoom = async (type) => {
    if (!connected) { toast('Server offline — start backend first', 'error'); return; }
    setLoading(type);
    play('click');
    try {
      const options = type === 'quiz' ? { category: quizCategory || null, difficulty: quizDifficulty || null, casualMode: true } : { casualMode: true };
      const res = await emit('room:create', { type, password: isPrivate ? password : null, isPrivate, isVsAI: isVsAI && ['chess', 'tictactoe', 'connect4'].includes(type), options });
      toast(`Room ${res.room.code} created!`, 'success');
      navigate(`/room/${res.room.code}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading('');
    }
  };

  const joinRoom = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setLoading('join');
    try {
      const res = await emit('room:join', { code: joinCode.trim().toUpperCase(), password: password || undefined, asSpectator: joinAsSpectator });
      navigate(joinAsSpectator ? `/game/${res.room.code}` : `/room/${res.room.code}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading('');
    }
  };

  const claimDaily = async () => {
    setClaimingDaily(true);
    try {
      const res = await apiFetch('/user/daily-challenge/claim', { method: 'POST' });
      toast(`+${res.reward} coins claimed! 🎉`, 'success');
    } catch (err) { toast(err.message, 'error'); }
    finally { setClaimingDaily(false); }
  };

  const dailyWins = user.dailyChallenge?.wins ?? 0;
  const dailyDone = user.dailyChallenge?.completed;

  if (authLoading || !isReady) {
    return <div className="loading-screen"><div className="spinner" /><p className="text-muted">Loading dashboard...</p></div>;
  }

  const statusBadge = connecting ? 'badge-warning' : connected ? 'badge-success' : 'badge-danger';
  const statusLabel = connecting ? 'Connecting' : connected ? 'Live' : 'Offline';

  return (
    <AppLayout title={t('lobby')} subtitle="Create or join a game room">
      {/* Stats row */}
      <div className="grid-4 mb-3">
        <div className="stat-card">
          <div className="stat-value">{stats?.stats?.wins ?? 0}</div>
          <div className="stat-label">🏆 Wins</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats?.coins ?? user.coins ?? 0}</div>
          <div className="stat-label">🪙 Coins</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{onlineFriends.length}</div>
          <div className="stat-label">👥 Friends Online</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ fontSize: '1.1rem' }}>
            <span className={`badge ${statusBadge}`}>{statusLabel}</span>
          </div>
          <div className="stat-label">⚡ Server</div>
        </div>
      </div>

      {!connected && !connecting && (
        <div className="card mb-2" style={{ borderColor: 'var(--danger)', background: 'var(--danger-bg)' }}>
          ⚠️ Backend not connected — run <code style={{ background: 'var(--surface-hover)', padding: '2px 6px', borderRadius: 4 }}>cd server && npm run dev</code>
          {socketError && <span className="text-muted"> — {socketError}</span>}
        </div>
      )}

      {/* Friends online strip */}
      {onlineFriends.length > 0 && (
        <div className="card card-glow mb-2">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-display" style={{ fontWeight: 700 }}>🟢 Friends Ready to Play</h3>
          </div>
          <div className="flex gap-1 flex-wrap">
            {onlineFriends.map((f) => (
              <button key={f._id} className="btn btn-primary btn-sm" disabled={!connected} onClick={() => setPlayFriend(f)}>
                🎮 {f.username}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }} className="lobby-grid">
        {/* Main - games */}
        <div>
          {/* Category tabs */}
          <div className="flex gap-1 mb-2 flex-wrap">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`btn btn-sm ${category === c.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategory(c.id)}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>

          {/* Options bar */}
          <div className="card mb-2" style={{ padding: '1rem' }}>
            <div className="flex gap-2 flex-wrap items-center mb-1">
              <label className="flex items-center gap-1" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} /> 🔒 Private
              </label>
              {isPrivate && <input style={{ width: 100 }} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />}
              <label className="flex items-center gap-1" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={isVsAI} onChange={(e) => setIsVsAI(e.target.checked)} /> 🤖 vs AI
              </label>
              <select style={{ width: 'auto', fontSize: '0.85rem' }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORT_OPTIONS.map((s) => <option key={s.id} value={s.id}>Sort: {s.label}</option>)}
              </select>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              <select style={{ width: 'auto', fontSize: '0.85rem' }} value={quizCategory} onChange={(e) => setQuizCategory(e.target.value)}>
                <option value="">Quiz: All categories</option>
                {['geography', 'science', 'math', 'history', 'sports', 'literature'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select style={{ width: 'auto', fontSize: '0.85rem' }} value={quizDifficulty} onChange={(e) => setQuizDifficulty(e.target.value)}>
                <option value="">All difficulty</option>
                {['easy', 'medium', 'hard'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <span className="text-muted" style={{ fontSize: '0.78rem' }}>💡 Casual mode enabled — undo allowed in chess</span>
            </div>
          </div>

          {/* Game grid */}
          <div className="grid-3">
            {filteredGames.map(([type, info]) => (
              <div key={type} className="game-card" onClick={() => !loading && connected && createRoom(type)} role="button" tabIndex={0}>
                <div className="game-card-icon">{info.emoji}</div>
                <div className="game-card-title">{info.name}</div>
                <div className="game-card-desc">{info.desc}</div>
                <div className="flex justify-between items-center mt-1">
                  <span className="badge badge-primary">{info.players}</span>
                  <span className="btn btn-primary btn-sm">{loading === type ? '...' : t('createRoom')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - join */}
        <div>
          <div className="card card-glow" style={{ position: 'sticky', top: '80px' }}>
            <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>🔗 {t('joinRoom')}</h3>
            <form onSubmit={joinRoom}>
              <label className="input-label">Room Code</label>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="ABC123" maxLength={6} style={{ textAlign: 'center', letterSpacing: '0.2em', fontWeight: 700, fontSize: '1.25rem' }} />
              {isPrivate && (
                <div className="mt-1">
                  <label className="input-label">Room Password</label>
                  <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
                </div>
              )}
              <label className="flex items-center gap-1 mt-1" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={joinAsSpectator} onChange={(e) => setJoinAsSpectator(e.target.checked)} /> 👁 Join as Spectator
              </label>
              <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={!!loading || !connected}>
                {loading === 'join' ? 'Joining...' : joinAsSpectator ? '👁 Spectate →' : 'Join Game →'}
              </button>
            </form>

            <div className="divider" />

            <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.75rem' }}>📅 Daily Challenge</h4>
            <div style={{ background: 'var(--warning-bg)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
              <div className="flex justify-between mb-1">
                <span style={{ fontSize: '0.85rem' }}>Win 3 games → +50 coins</span>
                <span className="badge badge-warning">{dailyWins}/3</span>
              </div>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, marginBottom: '0.75rem' }}>
                <div style={{ height: '100%', width: `${Math.min((dailyWins / 3) * 100, 100)}%`, background: 'var(--warning)', borderRadius: 3, transition: 'width 0.3s' }} />
              </div>
              {dailyDone ? (
                <span className="badge badge-success">✓ Claimed today</span>
              ) : dailyWins >= 3 ? (
                <button className="btn btn-primary btn-sm" style={{ width: '100%' }} disabled={claimingDaily} onClick={claimDaily}>
                  {claimingDaily ? '...' : '🎁 Claim 50 Coins'}
                </button>
              ) : (
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>{3 - dailyWins} more win(s) needed</span>
              )}
            </div>

            {platformStats && (
              <>
                <div className="divider" />
                <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>🌍 Platform Live</h4>
                <div className="flex gap-1 flex-wrap">
                  <span className="badge badge-success">{platformStats.activeUsers} online</span>
                  <span className="badge badge-primary">{platformStats.totalUsers} players</span>
                </div>
              </>
            )}

            <div className="divider" />

            <h4 style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>Quick Links</h4>
            {[['🌍', 'Explore Live', '/explore'], ['👥', 'Friends', '/friends'], ['🛒', 'Coin Shop', '/shop'], ['🏆', 'Tournament', '/tournament'], ['📊', 'Leaderboard', '/leaderboard'], ['📜', 'History', '/history'], ['👤', 'Profile', '/profile'], ['⚙️', 'Settings', '/settings']].map(([icon, label, path]) => (
              <button key={path} className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start', marginBottom: '0.25rem' }} onClick={() => navigate(path)}>
                {icon} {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {playFriend && <PlayWithFriendModal friend={playFriend} onClose={() => setPlayFriend(null)} />}

      <style>{`
        @media (max-width: 900px) {
          .lobby-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AppLayout>
  );
}
