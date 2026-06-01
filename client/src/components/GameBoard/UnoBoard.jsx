export default function UnoBoard({ state, myUserId, onPlay, onDraw, isMyTurn }) {
  const hand = state?.hands?.[myUserId] || [];
  const top = state?.discard?.[state.discard.length - 1];

  return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <div className="text-center mb-2">
        <p className="text-muted">Top card:</p>
        <div style={{
          display: 'inline-block', padding: '1rem 1.5rem', borderRadius: 8,
          background: top?.color === 'red' ? '#ef4444' : top?.color === 'blue' ? '#3b82f6' : top?.color === 'green' ? '#22c55e' : '#eab308',
          color: 'white', fontWeight: 700, fontSize: '1.5rem',
        }}>
          {top?.value ?? '?'}
        </div>
      </div>
      <div className="flex gap-1" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
        {hand.map((card, i) => (
          <button
            key={i}
            className="btn-secondary"
            disabled={!isMyTurn}
            onClick={() => onPlay?.(i)}
            style={{
              background: card.color === 'red' ? '#ef4444' : card.color === 'blue' ? '#3b82f6' : card.color === 'green' ? '#22c55e' : '#eab308',
              color: 'white', minWidth: 50,
            }}
          >
            {card.value}
          </button>
        ))}
      </div>
      <button className="btn-primary mt-2" style={{ width: '100%' }} disabled={!isMyTurn} onClick={onDraw}>
        Draw Card
      </button>
    </div>
  );
}
