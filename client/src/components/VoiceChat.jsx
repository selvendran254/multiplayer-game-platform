import { useState, useRef, useEffect } from 'react';
import { useSocket } from '../hooks/useSocket.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function VoiceChat({ roomCode }) {
  const { emit, on } = useSocket();
  const { t } = useLanguage();
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const localRef = useRef(null);
  const peersRef = useRef({});

  useEffect(() => {
    return on('webrtc:signal', async ({ fromUserId, signal }) => {
      if (!active) return;
      /* WebRTC signaling placeholder - peer connection handled client-side */
      peersRef.current[fromUserId] = signal;
    });
  }, [on, active]);

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (localRef.current) localRef.current.srcObject = stream;
      setActive(true);
      emit('webrtc:signal', { code: roomCode, signal: { type: 'join' } }).catch(console.error);
    } catch {
      alert('Microphone access denied');
    }
  };

  const stopVoice = () => {
    if (localRef.current?.srcObject) {
      localRef.current.srcObject.getTracks().forEach((t) => t.stop());
    }
    setActive(false);
  };

  return (
    <div className="card mt-2">
      <h4>{t('voiceChat')}</h4>
      <audio ref={localRef} autoPlay muted={muted} style={{ display: 'none' }} />
      <div className="flex gap-1 mt-1">
        {!active ? (
          <button className="btn-primary" onClick={startVoice}>🎤 Start</button>
        ) : (
          <>
            <button className="btn-secondary" onClick={() => setMuted(!muted)}>{muted ? '🔇' : '🔊'}</button>
            <button className="btn-danger" onClick={stopVoice}>Stop</button>
          </>
        )}
      </div>
    </div>
  );
}
