export default function PokerBoard({ state, myUserId, onAction, isMyTurn }) {
  const hand = state?.hands?.[myUserId] || [];
  const community = state?.community || [];

  return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <div className="flex justify-between mb-2">
        <span>Pot: 🪙{state?.pot ?? 0}</span>
        <span className="text-muted">Phase: {state?.phase}</span>
      </div>
      <div className="text-center mb-2">
        <p className="text-muted">Community</p>
        <div className="flex gap-1 justify-center">
          {community.map((c, i) => (
            <span key={i} className="btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>{c.rank}{c.suit[0]}</span>
          ))}
          {community.length === 0 && <span className="text-muted">—</span>}
        </div>
      </div>
      <div className="text-center mb-2">
        <p className="text-muted">Your hand</p>
        <div className="flex gap-1 justify-center">
          {hand.map((c, i) => (
            <span key={i} style={{ padding: '0.75rem 1rem', background: 'var(--primary)', color: 'white', borderRadius: 8, fontWeight: 700 }}>
              {c.rank}{c.suit[0]}
            </span>
          ))}
        </div>
      </div>
      {isMyTurn && (
        <div className="flex gap-1">
          {['check', 'call', 'raise', 'fold'].map((a) => (
            <button key={a} className="btn-secondary" style={{ flex: 1, textTransform: 'capitalize' }} onClick={() => onAction?.(a)}>
              {a}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
