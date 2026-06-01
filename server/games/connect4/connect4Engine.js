const ROWS = 6;
const COLS = 7;

export function initConnect4() {
  return {
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    turn: 'red',
    winner: null,
    status: 'active',
    lastMove: null,
    moveHistory: [],
  };
}

export function dropDisc(state, col, color) {
  if (state.status !== 'active' || state.turn !== color) {
    return { ok: false, error: 'Invalid turn' };
  }
  if (col < 0 || col >= COLS) return { ok: false, error: 'Invalid column' };

  const board = state.board.map((r) => [...r]);
  let row = -1;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (!board[r][col]) {
      row = r;
      break;
    }
  }
  if (row === -1) return { ok: false, error: 'Column full' };

  board[row][col] = color;
  const winner = checkWinner(board, row, col, color);
  const draw = !winner && board[0].every((cell) => cell);

  const next = {
    ...state,
    board,
    turn: color === 'red' ? 'yellow' : 'red',
    winner: winner || (draw ? 'draw' : null),
    lastMove: { row, col },
    moveHistory: [...state.moveHistory, { row, col, color }],
    status: winner || draw ? 'finished' : 'active',
  };

  return { ok: true, state: next };
}

function checkWinner(board, row, col, color) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    let count = 1;
    for (const sign of [-1, 1]) {
      let r = row + dr * sign;
      let c = col + dc * sign;
      while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === color) {
        count++;
        r += dr * sign;
        c += dc * sign;
      }
    }
    if (count >= 4) return color;
  }
  return null;
}

export function getAIMove(state) {
  const cols = [];
  for (let c = 0; c < COLS; c++) {
    if (!state.board[0][c]) cols.push(c);
  }
  return cols.length ? cols[Math.floor(Math.random() * cols.length)] : null;
}
