import { getPieceDisplay, isLightSquare, toSquare } from '../../utils/chessLogic.js';

export default function ChessBoard({ board, selected, validMoves, onSquareClick, flipped }) {
  if (!board) return null;

  const rows = flipped ? [...board].reverse() : board;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(8, 1fr)',
      maxWidth: 480,
      margin: '0 auto',
      border: '2px solid var(--border)',
      borderRadius: 8,
      overflow: 'hidden',
    }}>
      {rows.map((row, ri) => {
        const rowIndex = flipped ? 7 - ri : ri;
        const cols = flipped ? [...row].reverse() : row;
        return cols.map((piece, ci) => {
          const colIndex = flipped ? 7 - ci : ci;
          const square = toSquare(rowIndex, colIndex);
          const isSelected = selected === square;
          const isValid = validMoves?.includes(square);
          const light = isLightSquare(rowIndex, colIndex);

          return (
            <button
              key={square}
              onClick={() => onSquareClick?.(square, piece)}
              style={{
                aspectRatio: '1',
                background: isSelected ? 'var(--primary)' : isValid ? 'rgba(79,140,255,0.3)' : light ? '#b58863' : '#785932',
                border: 'none',
                fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {getPieceDisplay(piece)}
            </button>
          );
        });
      })}
    </div>
  );
}
