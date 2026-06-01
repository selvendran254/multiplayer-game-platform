export const PIECE_UNICODE = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export function getPieceDisplay(piece) {
  return piece ? PIECE_UNICODE[piece] || piece : '';
}

export function isLightSquare(row, col) {
  return (row + col) % 2 === 0;
}

export function parseSquare(square) {
  const col = square.charCodeAt(0) - 97;
  const row = 8 - parseInt(square[1], 10);
  return { row, col };
}

export function toSquare(row, col) {
  return String.fromCharCode(97 + col) + (8 - row);
}
