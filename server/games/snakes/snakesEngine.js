const BOARD = 100;

export function initSnakes() {
  const snakes = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
  const ladders = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
  return {
    positions: {},
    turn: 0,
    dice: null,
    snakes,
    ladders,
    winner: null,
    status: 'active',
    moveHistory: [],
  };
}

export function initSnakesPlayers(playerIds) {
  const state = initSnakes();
  playerIds.forEach((id, i) => {
    state.positions[id] = 1;
  });
  return state;
}

export function rollAndMove(state, playerId, playerIndex, totalPlayers) {
  if (state.status !== 'active') return { ok: false, error: 'Game over' };
  const currentIdx = state.turn % totalPlayers;
  if (currentIdx !== playerIndex) return { ok: false, error: 'Not your turn' };

  const dice = Math.ceil(Math.random() * 6);
  let pos = (state.positions[playerId] || 1) + dice;
  if (pos > BOARD) pos = state.positions[playerId];

  if (state.ladders[pos]) pos = state.ladders[pos];
  else if (state.snakes[pos]) pos = state.snakes[pos];

  const positions = { ...state.positions, [playerId]: pos };
  const winner = pos >= BOARD ? playerId : null;

  return {
    ok: true,
    state: {
      ...state,
      positions,
      dice,
      turn: state.turn + 1,
      winner,
      status: winner ? 'finished' : 'active',
      moveHistory: [...state.moveHistory, { playerId, dice, pos }],
    },
  };
}
