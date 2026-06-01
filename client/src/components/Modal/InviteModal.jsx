import { useEffect, useState } from 'react';
import { copyToClipboard, GAME_INFO } from '../../utils/helpers.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';

export default function InviteModal({ roomCode, gameType, onClose }) {
  const { t } = useLanguage();
  const { apiFetch } = useAuth();
  const { emit } = useSocket();
  const [friends, setFriends] = useState([]);
  const [msg, setMsg] = useState('');
  const inviteLink = `${window.location.origin}/join/${roomCode}`;

  useEffect(() => {
    apiFetch('/user/friends').then((f) => setFriends(f.filter((x) => x.isOnline))).catch(() => {});
  }, [apiFetch]);

  const inviteFriend = async (friend) => {
    try {
      await emit('friend:invite', {
        code: roomCode,
        friendId: String(friend._id || friend.id),
        gameType,
      });
      setMsg(`Invite sent to ${friend.username}!`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card text-center animate-pop" style={{ maxWidth: 420, width: '90%' }}>
        <h2>{t('invite')}</h2>
        <p className="text-muted">{GAME_INFO[gameType]?.emoji} {GAME_INFO[gameType]?.name}</p>
        <div style={{ fontSize: '2.5rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--primary)', margin: '1rem 0' }}>{roomCode}</div>
        <p className="text-muted" style={{ fontSize: '0.85rem', wordBreak: 'break-all' }}>{inviteLink}</p>
        {msg && <p style={{ color: 'var(--success)', marginTop: '0.5rem' }}>{msg}</p>}
        {friends.length > 0 && (
          <div className="mt-2" style={{ textAlign: 'left' }}>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Online friends:</p>
            {friends.map((f) => (
              <button key={f._id} className="btn-secondary mt-1" style={{ width: '100%' }} onClick={() => inviteFriend(f)}>
                📩 Invite {f.username}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-1 justify-center mt-3">
          <button className="btn-primary" onClick={() => copyToClipboard(roomCode)}>{t('copyCode')}</button>
          <button className="btn-secondary" onClick={() => copyToClipboard(inviteLink)}>Copy Link</button>
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
