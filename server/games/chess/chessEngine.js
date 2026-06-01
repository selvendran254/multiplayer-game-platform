import {
  cloneBoard,
  createInitialState,
  getPieceColor,
  algebraicToCoords,
} from './chessState.js';

const KNIGHT_OFFSETS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];

const KING_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

function inBounds(row, col) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function isEnemy(piece, color) {
  return piece && getPieceColor(piece) !== color;
}

function isEmpty(board, row, col) {
  return !board[row][col];
}

function findKing(board, color) {
  const king = color === 'white' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === king) return { row: r, col: c };
    }
  }
  return null;
}

function isSquareAttacked(board, row, col, byColor) {
  const pawnDir = byColor === 'white' ? -1 : 1;
  const pawn = byColor === 'white' ? 'P' : 'p';
  for (const dc of [-1, 1]) {
    const r = row + pawnDir;
    const c = col + dc;
    if (inBounds(r, c) && board[r][c] === pawn) return true;
  }

  for (const [dr, dc] of KNIGHT_OFFSETS) {
    const r = row + dr;
    const c = col + dc;
    if (inBounds(r, c) && board[r][c]?.toLowerCase() === 'n') {
      if (getPieceColor(board[r][c]) === byColor) return true;
    }
  }

  for (const [dr, dc] of KING_OFFSETS) {
    const r = row + dr;
    const c = col + dc;
    if (inBounds(r, c) && board[r][c]?.toLowerCase() === 'k') {
      if (getPieceColor(board[r][c]) === byColor) return true;
    }
  }

  const directions = {
    b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
    r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]],
  };

  for (const [piece, dirs] of Object.entries(directions)) {
    for (const [dr, dc] of dirs) {
      let r = row + dr;
      let c = col + dc;
      while (inBounds(r, c)) {
        const cell = board[r][c];
        if (cell) {
          if (cell.toLowerCase() === piece && getPieceColor(cell) === byColor) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }
  }

  return false;
}

function isInCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  const enemy = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, king.row, king.col, enemy);
}

function pseudoLegalMoves(board, fromRow, fromCol, color) {
  const piece = board[fromRow][fromCol];
  if (!piece || getPieceColor(piece) !== color) return [];

  const moves = [];
  const type = piece.toLowerCase();

  if (type === 'p') {
    const dir = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;
    const r1 = fromRow + dir;
    if (inBounds(r1, fromCol) && isEmpty(board, r1, fromCol)) {
      moves.push({ row: r1, col: fromCol });
      const r2 = fromRow + dir * 2;
      if (fromRow === startRow && isEmpty(board, r2, fromCol)) {
        moves.push({ row: r2, col: fromCol });
      }
    }
    for (const dc of [-1, 1]) {
      const r = fromRow + dir;
      const c = fromCol + dc;
      if (inBounds(r, c) && isEnemy(board[r][c], color)) {
        moves.push({ row: r, col: c });
      }
    }
  }

  if (type === 'n') {
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const r = fromRow + dr;
      const c = fromCol + dc;
      if (inBounds(r, c) && (isEmpty(board, r, c) || isEnemy(board[r][c], color))) {
        moves.push({ row: r, col: c });
      }
    }
  }

  if (type === 'k') {
    for (const [dr, dc] of KING_OFFSETS) {
      const r = fromRow + dr;
      const c = fromCol + dc;
      if (inBounds(r, c) && (isEmpty(board, r, c) || isEnemy(board[r][c], color))) {
        moves.push({ row: r, col: c });
      }
    }
  }

  const sliders = {
    b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
    r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]],
  };

  const dirs = sliders[type] || (type === 'q' ? sliders.q : []);
  if (dirs.length) {
    for (const [dr, dc] of dirs) {
      let r = fromRow + dr;
      let c = fromCol + dc;
      while (inBounds(r, c)) {
        if (isEmpty(board, r, c)) {
          moves.push({ row: r, col: c });
        } else {
          if (isEnemy(board[r][c], color)) moves.push({ row: r, col: c });
          break;
        }
        r += dr;
        c += dc;
      }
    }
  }

  return moves;
}

function applyMove(board, fromRow, fromCol, toRow, toCol) {
  const next = cloneBoard(board);
  next[toRow][toCol] = next[fromRow][fromCol];
  next[fromRow][fromCol] = null;
  return next;
}

export function isValidMove(state, from, to) {
  const { board, turn } = state;
  const fromCoords = typeof from === 'string' ? algebraicToCoords(from) : from;
  const toCoords = typeof to === 'string' ? algebraicToCoords(to) : to;

  const legal = pseudoLegalMoves(board, fromCoords.row, fromCoords.col, turn);
  const allowed = legal.some((m) => m.row === toCoords.row && m.col === toCoords.col);
  if (!allowed) return false;

  const nextBoard = applyMove(board, fromCoords.row, fromCoords.col, toCoords.row, toCoords.col);
  return !isInCheck(nextBoard, turn);
}

export function makeMove(state, from, to, promotion = 'Q') {
  if (!isValidMove(state, from, to)) {
    return { ok: false, error: 'Invalid move' };
  }

  const fromCoords = typeof from === 'string' ? algebraicToCoords(from) : from;
  const toCoords = typeof to === 'string' ? algebraicToCoords(to) : to;
  const next = {
    ...state,
    board: cloneBoard(state.board),
    historyStack: state.casualMode ? [...(state.historyStack || []), JSON.stringify(state.board)] : [],
  };

  let piece = next.board[fromCoords.row][fromCoords.col];
  next.board[toCoords.row][toCoords.col] = piece;
  next.board[fromCoords.row][fromCoords.col] = null;

  if (piece?.toLowerCase() === 'p') {
    const promoRow = piece === 'P' ? 0 : 7;
    if (toCoords.row === promoRow) {
      const promoPiece = state.turn === 'white' ? promotion.toUpperCase() : promotion.toLowerCase();
      next.board[toCoords.row][toCoords.col] = promoPiece;
    }
  }

  next.turn = next.turn === 'white' ? 'black' : 'white';
  next.moveHistory.push({ from, to, promotion });

  const enemy = next.turn;
  if (isInCheck(next.board, enemy)) {
    const hasEscape = hasAnyLegalMove(next.board, enemy);
    if (!hasEscape) {
      next.status = 'finished';
      next.winner = state.turn;
    }
  }

  return { ok: true, state: next };
}

export function undoMove(state) {
  if (!state.casualMode || !state.historyStack?.length) {
    return { ok: false, error: 'Undo not available' };
  }
  const prevBoard = JSON.parse(state.historyStack[state.historyStack.length - 1]);
  const historyStack = state.historyStack.slice(0, -1);
  const moveHistory = state.moveHistory.slice(0, -1);
  return {
    ok: true,
    state: {
      ...state,
      board: prevBoard,
      historyStack,
      moveHistory,
      turn: state.turn === 'white' ? 'black' : 'white',
      status: 'active',
      winner: null,
    },
  };
}

function hasAnyLegalMove(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getPieceColor(board[r][c]) !== color) continue;
      const moves = pseudoLegalMoves(board, r, c, color);
      for (const move of moves) {
        const next = applyMove(board, r, c, move.row, move.col);
        if (!isInCheck(next, color)) return true;
      }
    }
  }
  return false;
}

export function initChessGame(options = {}) {
  return {
    ...createInitialState(),
    casualMode: options.casualMode ?? false,
    historyStack: [],
  };
}
