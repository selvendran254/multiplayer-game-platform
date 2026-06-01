import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { GAME_INFO } from '../../utils/helpers.js';

export default function PlayWithFriendModal({ friend, onClose }) {
  const { emit, connected } = useSocket();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState('');
  const [error, setError] = useState('');

  const startGame = async (type) => {
    setLoading(type);
    setError('');
    try {
      const res = await emit('room:create', {
        type,
        isPrivate: false,
        options: { casualMode: true },
      });

      const friendId = String(friend._id || friend.id);
      await emit('friend:invite', {
        code: res.room.code,
        friendId,
        gameType: type,
      });

      navigate(`/room/${res.room.code}`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading('');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1500 }}>
      <div className="card" style={{ maxWidth: 480, width: '92%', maxHeight: '80vh', overflowY: 'auto' }}>
        <h2>🎮 Play with {friend.username}</h2>
        <p className="text-muted mt-1">Pick a game — room will be created and your friend gets an invite instantly.</p>
        {!connected && <p style={{ color: 'var(--danger)' }}>⚠️ Connect to server first (check backend is running)</p>}
        {error && <p style={{ color: 'var(--danger)', marginTop: '0.5rem' }}>{error}</p>}
        <div className="grid-2 mt-2">
          {Object.entries(GAME_INFO).map(([type, info]) => (
            <button
              key={type}
              className="btn-secondary"
              style={{ padding: '1rem', textAlign: 'left' }}
              disabled={!!loading || !connected}
              onClick={() => startGame(type)}
            >
              <span style={{ fontSize: '1.5rem' }}>{info.emoji}</span>
              <div>{info.name}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>{loading === type ? 'Creating...' : info.players}</div>
            </button>
          ))}
        </div>
        <button className="btn-secondary mt-2" style={{ width: '100%' }} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
