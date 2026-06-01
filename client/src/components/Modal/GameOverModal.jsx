import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSound } from '../../context/SoundContext.jsx';

export default function GameOverModal({ winner, duration, roomCode, onClose, achievements = [] }) {
  const navigate = useNavigate();
  const { emit } = useSocket();
  const { t } = useLanguage();
  const { play } = useSound();

  const rematch = async () => {
    play('click');
    await emit('room:rematch', { code: roomCode }).catch(console.error);
    navigate(`/room/${roomCode}`);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card text-center animate-pop" style={{ maxWidth: 420, width: '90%' }}>
        <div style={{ fontSize: '3rem' }}>🏆</div>
        <h2>{t('gameOver')}</h2>
        <p className="mt-2">{t('winner')}: <strong>{winner?.username || 'Draw'}</strong></p>
        {duration != null && <p className="text-muted mt-1">{Math.floor(duration / 60)}m {duration % 60}s</p>}
        {achievements.length > 0 && (
          <div className="mt-2">
            <p>🎖️ New Achievements!</p>
            {achievements.map((a) => <span key={a.id} title={a.desc}>{a.icon} </span>)}
          </div>
        )}
        <div className="flex gap-1 justify-center mt-3" style={{ flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={rematch}>{t('rematch')}</button>
          <button className="btn-secondary" onClick={() => navigate('/lobby')}>{t('lobby')}</button>
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
