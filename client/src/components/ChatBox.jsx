import { useEffect, useState } from 'react';
import { useSocket } from '../hooks/useSocket.js';
import { useAuth } from '../hooks/useAuth.js';
import { useSound } from '../context/SoundContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function ChatBox({ roomCode, players = [] }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const { on, emit } = useSocket();
  const { user } = useAuth();
  const { play } = useSound();
  const { t } = useLanguage();

  useEffect(() => {
    return on('chat:message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      play('chat');
    });
  }, [on, play]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    emit('chat:message', { code: roomCode, text }).catch(console.error);
    setText('');
  };

  return (
    <div className="card flex flex-col" style={{ height: 360 }}>
      <div className="flex justify-between items-center mb-2">
        <h3>{t('chat')}</h3>
        {players.length > 0 && (
          <select id="report-select" style={{ width: 'auto', fontSize: '0.8rem' }}>
            <option value="">Report...</option>
            {players.filter((p) => p.userId !== user?.id).map((p) => (
              <option key={p.userId} value={p.userId}>{p.username}</option>
            ))}
          </select>
        )}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '0.75rem' }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            <strong style={{ color: msg.userId === user?.id ? 'var(--primary)' : 'var(--text)' }}>{msg.username}:</strong> {msg.text}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="flex gap-1">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message..." maxLength={200} />
        <button type="submit" className="btn-primary">{t('send')}</button>
      </form>
    </div>
  );
}
