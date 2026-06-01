export default function TicTacToeBoard({ board, onCellClick, mySymbol, turn, disabled }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', maxWidth: 300, margin: '0 auto', gap: 4 }}>
      {(board || Array(9).fill(null)).map((cell, i) => (
        <button
          key={i}
          onClick={() => onCellClick?.(i)}
          disabled={disabled || cell || turn !== mySymbol}
          style={{
            aspectRatio: '1', fontSize: '2.5rem', fontWeight: 700,
            background: 'var(--surface)', border: '2px solid var(--border)', borderRadius: 8,
            color: cell === 'X' ? 'var(--primary)' : 'var(--danger)', cursor: 'pointer',
            transition: 'transform 0.15s',
          }}
          className="game-cell"
        >
          {cell}
        </button>
      ))}
    </div>
  );
}
