import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import PlayerCard from '../components/PlayerCard.jsx';
import ChatBox from '../components/ChatBox.jsx';
import VoiceChat from '../components/VoiceChat.jsx';
import InviteModal from '../components/Modal/InviteModal.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSound } from '../context/SoundContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GAME_INFO, copyToClipboard } from '../utils/helpers.js';

export default function Room() {
  const { code } = useParams();
  const { user, apiFetch } = useAuth();
  const { isReady } = useRequireAuth();
  const { emit, on, connected } = useSocket();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { play } = useSound();
  const toast = useToast();
  const [room, setRoom] = useState(null);
  const [friends, setFriends] = useState([]);
  const [showInvite, setShowInvite] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isReady || !connected) return;
    emit('room:get', { code }).then((res) => setRoom(res.room)).catch((err) => setError(err.message));
    apiFetch('/user/friends').then(setFriends).catch(() => {});
    const u1 = on('room:update', (u) => u.code === code && setRoom(u));
    const u2 = on('game:started', ({ room: s }) => s.code === code && navigate(`/game/${code}`));
    const u3 = on('room:closed', () => navigate('/lobby'));
    return () => { u1?.(); u2?.(); u3?.(); };
  }, [code, connected, isReady, emit, on, navigate, apiFetch]);

  const inviteFriend = async (friend) => {
    try {
      await emit('friend:invite', { code, friendId: String(friend._id || friend.id), gameType: room?.type });
      toast(`Invite sent to ${friend.username}!`, 'success');
      play('notify');
    } catch (err) { toast(err.message, 'error'); }
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  const isHost = String(room?.hostId) === String(user.id);
  const me = room?.players?.find((p) => String(p.userId) === String(user.id));
  const gameInfo = GAME_INFO[room?.type];
  const onlineFriends = friends.filter((f) => f.isOnline && !room?.players?.some((p) => String(p.userId) === String(f._id)));

  const toggleReady = async () => {
    play('click');
    const res = await emit('room:ready', { code, ready: !me?.ready });
    setRoom(res.room);
  };

  const startGame = async () => {
    play('click');
    await emit('room:start', { code });
    navigate(`/game/${code}`);
  };

  if (!room) {
    return (
      <AppLayout title="Waiting Room" subtitle={code}>
        <div className="loading-screen"><div className="spinner" /><p className="text-muted">{error || t('waiting')}</p></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`${gameInfo?.emoji} ${gameInfo?.name}`} subtitle={`Room ${code}`}>
      <div className="flex justify-between items-center mb-2 flex-wrap gap-1">
        <div className="flex gap-1 flex-wrap">
          <span className="badge badge-primary" style={{ fontSize: '1rem', padding: '0.5rem 1.25rem', letterSpacing: '0.2em', fontWeight: 800 }}>{code}</span>
          {room.isPrivate && <span className="badge badge-warning">🔒 Private</span>}
          {room.isVsAI && <span className="badge badge-primary">🤖 AI</span>}
          <span className="badge badge-success">{room.players.length} players</span>
        </div>
        <div className="flex gap-1">
          <button className="btn btn-ghost btn-sm" onClick={() => { copyToClipboard(code); toast('Room code copied!', 'success'); }}>📋 Copy</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { copyToClipboard(`${window.location.origin}/join/${code}`); toast('Invite link copied!', 'success'); }}>🔗 Share</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowInvite(true)}>📩 {t('invite')}</button>
          <button className="btn btn-danger btn-sm" onClick={() => { emit('room:leave', { code }); navigate('/lobby'); }}>Leave</button>
        </div>
      </div>

      {onlineFriends.length > 0 && (
        <div className="card card-glow mb-2">
          <h3 className="font-display mb-1" style={{ fontWeight: 700 }}>👥 Invite Friends</h3>
          <div className="flex gap-1 flex-wrap">
            {onlineFriends.map((f) => (
              <button key={f._id} className="btn btn-primary btn-sm" onClick={() => inviteFriend(f)}>📩 {f.username}</button>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div>
          <div className="card mb-2">
            <h3 className="font-display mb-2" style={{ fontWeight: 700 }}>Players</h3>
            {room.players.map((p) => (
              <div key={p.userId} style={{ marginBottom: '0.75rem' }}>
                <PlayerCard player={p} isHost={String(p.userId) === String(room.hostId)} isReady={p.ready} highlight={String(p.userId) === String(user.id)} />
              </div>
            ))}
            {room.spectators?.length > 0 && (
              <>
                <h4 className="text-muted mt-2 mb-1" style={{ fontSize: '0.85rem' }}>👁 Spectators ({room.spectators.length})</h4>
                {room.spectators.map((s) => (
                  <div key={s.userId} className="flex items-center gap-1 mb-1" style={{ fontSize: '0.85rem' }}>
                    <div className="avatar avatar-sm">{s.username?.[0]}</div>
                    <span>{s.username}</span>
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="flex gap-1">
            <button className={`btn btn-lg flex-1 ${me?.ready ? 'btn-secondary' : 'btn-primary'}`} onClick={toggleReady}>
              {me?.ready ? '✓ Ready — Click to Unready' : `🎯 ${t('ready')}`}
            </button>
            {isHost && (
              <button className="btn btn-primary btn-lg" onClick={startGame} style={{ boxShadow: 'var(--shadow-glow)' }}>
                🚀 {t('start')}
              </button>
            )}
          </div>
        </div>
        <div>
          <ChatBox roomCode={code} players={room.players} />
          <VoiceChat roomCode={code} />
        </div>
      </div>

      {showInvite && <InviteModal roomCode={code} gameType={room.type} onClose={() => setShowInvite(false)} />}
    </AppLayout>
  );
}
