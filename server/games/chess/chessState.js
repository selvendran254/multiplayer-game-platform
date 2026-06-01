export const INITIAL_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

export function createInitialState() {
  return {
    board: INITIAL_BOARD.map((row) => [...row]),
    turn: 'white',
    castling: { white: { king: true, queen: true }, black: { king: true, queen: true } },
    enPassant: null,
    moveHistory: [],
    status: 'active',
    winner: null,
  };
}

export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

export function getPieceColor(piece) {
  if (!piece) return null;
  return piece === piece.toUpperCase() ? 'white' : 'black';
}

export function algebraicToCoords(square) {
  const col = square.charCodeAt(0) - 97;
  const row = 8 - parseInt(square[1], 10);
  return { row, col };
}

export function coordsToAlgebraic(row, col) {
  return String.fromCharCode(97 + col) + (8 - row);
}
