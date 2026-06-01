import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { useSound } from '../context/SoundContext.jsx';
import { GAME_INFO } from '../utils/helpers.js';

export default function FriendInviteListener() {
  const { on } = useSocket();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { play } = useSound();
  const [invite, setInvite] = useState(null);

  useEffect(() => {
    const unsub = on('friend:invited', (data) => {
      play('notify');
      notify(`${data.from} invited you!`, `${GAME_INFO[data.gameType]?.name || data.gameType}`);
      setInvite(data);
    });
    return unsub;
  }, [on, notify, play]);

  if (!invite) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 2000, maxWidth: 360,
      background: 'var(--surface-solid)', border: '2px solid var(--primary)',
      borderRadius: 'var(--radius-lg)', padding: '1.25rem',
      boxShadow: 'var(--shadow-glow)', animation: 'slideIn 0.3s ease',
    }}>
      <div className="flex items-center gap-1 mb-1">
        <span style={{ fontSize: '1.5rem' }}>{GAME_INFO[invite.gameType]?.emoji || '🎮'}</span>
        <div>
          <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Game Invite!</div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>{invite.from} wants to play</div>
        </div>
      </div>
      <div style={{ fontWeight: 800, letterSpacing: '0.2em', color: 'var(--primary-light)', fontSize: '1.5rem', margin: '0.75rem 0', textAlign: 'center' }}>
        {invite.code}
      </div>
      <div className="flex gap-1">
        <button className="btn btn-primary flex-1" onClick={() => { navigate(`/join/${invite.code}`); setInvite(null); }}>Join Now →</button>
        <button className="btn btn-ghost" onClick={() => setInvite(null)}>✕</button>
      </div>
    </div>
  );
}
