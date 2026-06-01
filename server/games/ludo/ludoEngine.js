const BOARD_SIZE = 52;
const HOME_STRETCH = 6;

const START_POSITIONS = { red: 0, green: 13, yellow: 26, blue: 39 };
const COLORS = ['red', 'green', 'yellow', 'blue'];

function createTokens() {
  return COLORS.reduce((acc, color) => {
    acc[color] = [-1, -1, -1, -1];
    return acc;
  }, {});
}

export function initLudoGame(playerColors) {
  return {
    tokens: createTokens(),
    playerColors,
    currentTurn: playerColors[0] || 'red',
    dice: null,
    lastRoll: null,
    movesLeft: 0,
    status: 'active',
    winner: null,
  };
}

export function rollDice(state) {
  if (state.movesLeft > 0) {
    return { ok: false, error: 'Must use current roll first' };
  }

  const dice = Math.ceil(Math.random() * 6);
  const next = {
    ...state,
    dice,
    lastRoll: dice,
    movesLeft: dice === 6 ? 1 : dice,
  };

  return { ok: true, state: next, dice };
}

function canMoveFromHome(state, color, tokenIndex) {
  return state.lastRoll === 6 && state.tokens[color][tokenIndex] === -1;
}

function moveTokenPosition(current, color, steps) {
  if (current === -1) return START_POSITIONS[color];
  const next = current + steps;
  if (next >= BOARD_SIZE) return BOARD_SIZE + Math.min(next - BOARD_SIZE, HOME_STRETCH);
  return next;
}

export function moveToken(state, color, tokenIndex) {
  if (state.currentTurn !== color) {
    return { ok: false, error: 'Not your turn' };
  }
  if (state.movesLeft <= 0) {
    return { ok: false, error: 'Roll the dice first' };
  }

  const tokens = { ...state.tokens, [color]: [...state.tokens[color]] };
  const current = tokens[color][tokenIndex];

  if (current === -1 && !canMoveFromHome(state, color, tokenIndex)) {
    return { ok: false, error: 'Need a 6 to leave home' };
  }

  const newPos = moveTokenPosition(current, color, state.movesLeft);
  tokens[color][tokenIndex] = newPos;

  const next = {
    ...state,
    tokens,
    movesLeft: 0,
    dice: null,
    currentTurn: getNextTurn(state, color, state.lastRoll === 6),
  };

  const winner = checkWinner(tokens);
  if (winner) {
    next.status = 'finished';
    next.winner = winner;
  }

  return { ok: true, state: next };
}

function getNextTurn(state, currentColor, extraTurn) {
  if (extraTurn) return currentColor;
  const idx = state.playerColors.indexOf(currentColor);
  return state.playerColors[(idx + 1) % state.playerColors.length];
}

function checkWinner(tokens) {
  for (const color of COLORS) {
    const allHome = tokens[color].every((pos) => pos >= BOARD_SIZE);
    if (allHome) return color;
  }
  return null;
}

export function getValidMoves(state, color) {
  const moves = [];
  state.tokens[color].forEach((pos, index) => {
    if (pos === -1 && state.lastRoll === 6) moves.push(index);
    else if (pos >= 0 && pos < BOARD_SIZE + HOME_STRETCH) moves.push(index);
  });
  return moves;
}
