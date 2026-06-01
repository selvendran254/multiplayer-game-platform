export function initTicTacToe() {
  return {
    board: Array(9).fill(null),
    turn: 'X',
    winner: null,
    status: 'active',
    moveHistory: [],
  };
}

export function makeMove(state, index, symbol) {
  if (state.status !== 'active' || state.board[index] || state.turn !== symbol) {
    return { ok: false, error: 'Invalid move' };
  }

  const board = [...state.board];
  board[index] = symbol;
  const winner = checkWinner(board);
  const draw = !winner && board.every(Boolean);

  const next = {
    ...state,
    board,
    turn: symbol === 'X' ? 'O' : 'X',
    moveHistory: [...state.moveHistory, { index, symbol }],
    winner: winner || (draw ? 'draw' : null),
    status: winner || draw ? 'finished' : 'active',
  };

  return { ok: true, state: next };
}

function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
}

export function getAIMove(state) {
  const empty = state.board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  if (!empty.length) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}
