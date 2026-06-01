import { useEffect, useState } from 'react';

export default function Timer({ seconds, onExpire, label = 'Time left' }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return;
    }
    const id = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(id);
  }, [remaining, onExpire]);

  const pct = (remaining / seconds) * 100;
  const color = remaining <= 5 ? 'var(--danger)' : remaining <= 10 ? 'var(--warning)' : 'var(--primary)';

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>{label}</div>
      <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{remaining}s</div>
      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, marginTop: '0.5rem' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 1s linear' }} />
      </div>
    </div>
  );
}
