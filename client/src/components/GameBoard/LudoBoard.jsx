const COLOR_MAP = { red: '#ef4444', green: '#22c55e', yellow: '#eab308', blue: '#3b82f6' };

export default function LudoBoard({ state, myColor, onRoll, onMoveToken }) {
  if (!state) return null;

  const { tokens, currentTurn, dice, lastRoll } = state;
  const isMyTurn = currentTurn === myColor;

  return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <div className="text-center mb-2">
        <div style={{ fontSize: '3rem' }}>{dice ?? '🎲'}</div>
        {lastRoll && <p className="text-muted">Last roll: {lastRoll}</p>}
        <p>Turn: <strong style={{ color: COLOR_MAP[currentTurn] }}>{currentTurn}</strong></p>
      </div>

      {Object.entries(tokens || {}).map(([color, positions]) => (
        <div key={color} style={{ marginBottom: '1rem' }}>
          <div style={{ color: COLOR_MAP[color], fontWeight: 600, marginBottom: '0.5rem' }}>
            {color.toUpperCase()}
          </div>
          <div className="flex gap-1">
            {positions.map((pos, i) => (
              <button
                key={i}
                className="btn-secondary"
                disabled={!isMyTurn || color !== myColor || state.movesLeft <= 0}
                onClick={() => onMoveToken?.(i)}
                style={{
                  width: 48,
                  height: 48,
                  padding: 0,
                  background: pos === -1 ? 'var(--surface)' : COLOR_MAP[color],
                  color: pos === -1 ? 'var(--text-muted)' : 'white',
                }}
              >
                {pos === -1 ? 'H' : pos}
              </button>
            ))}
          </div>
        </div>
      ))}

      <button
        className="btn-primary"
        style={{ width: '100%' }}
        disabled={!isMyTurn || state.movesLeft > 0}
        onClick={onRoll}
      >
        Roll Dice
      </button>
    </div>
  );
}
