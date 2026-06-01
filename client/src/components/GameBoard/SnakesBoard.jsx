export default function SnakesBoard({ state, myUserId, onRoll, isMyTurn }) {
  const { positions, dice, snakes, ladders } = state || {};
  const pos = positions?.[myUserId] ?? 1;

  return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <div className="text-center mb-2">
        <div style={{ fontSize: '3rem' }}>{dice ?? '🎲'}</div>
        <p>Your position: <strong style={{ color: 'var(--primary)' }}>{pos}</strong> / 100</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 2, fontSize: '0.65rem' }}>
        {Array.from({ length: 100 }, (_, i) => {
          const num = 100 - i;
          const isSnake = snakes?.[num];
          const isLadder = ladders?.[num];
          const isMe = pos === num;
          return (
            <div
              key={num}
              style={{
                aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isMe ? 'var(--primary)' : isSnake ? 'rgba(248,113,113,0.3)' : isLadder ? 'rgba(52,211,153,0.3)' : 'var(--surface-hover)',
                borderRadius: 4, color: isMe ? 'white' : 'var(--text-muted)', fontWeight: isMe ? 700 : 400,
              }}
            >
              {num}
            </div>
          );
        })}
      </div>
      <button className="btn-primary mt-2" style={{ width: '100%' }} disabled={!isMyTurn} onClick={onRoll}>
        🎲 Roll Dice
      </button>
    </div>
  );
}
