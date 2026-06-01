const COLORS = { red: '#ef4444', yellow: '#eab308', null: 'var(--surface)' };

export default function Connect4Board({ board, onDrop, myColor, turn, disabled }) {
  const cols = board?.[0]?.length || 7;
  const rows = board?.length || 6;

  return (
    <div style={{ maxWidth: 420, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 4, marginBottom: 8 }}>
        {Array.from({ length: cols }).map((_, col) => (
          <button key={col} className="btn-secondary" style={{ padding: '0.4rem' }} disabled={disabled || turn !== myColor} onClick={() => onDrop?.(col)}>
            ↓
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 6, background: 'var(--primary)', padding: 8, borderRadius: 12 }}>
        {board?.map((row, ri) =>
          row.map((cell, ci) => (
            <div
              key={`${ri}-${ci}`}
              style={{
                aspectRatio: '1', borderRadius: '50%',
                background: COLORS[cell] || COLORS.null,
                border: '2px solid rgba(0,0,0,0.2)',
                transition: 'background 0.3s',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
