const COLORS = ['red', 'blue', 'green', 'yellow'];

export function initUno(playerIds) {
  const deck = createDeck();
  const hands = {};
  playerIds.forEach((id) => {
    hands[id] = deck.splice(0, 7);
  });

  return {
    deck,
    discard: [deck.pop()],
    hands,
    turn: 0,
    direction: 1,
    currentColor: null,
    winner: null,
    status: 'active',
    moveHistory: [],
  };
}

function createDeck() {
  const deck = [];
  for (const color of COLORS) {
    for (let n = 0; n <= 9; n++) deck.push({ color, value: n });
    deck.push({ color, value: 'skip' });
    deck.push({ color, value: 'reverse' });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function playCard(state, playerId, playerIndex, cardIndex) {
  const playerIds = Object.keys(state.hands);
  const currentId = playerIds[state.turn % playerIds.length];
  if (currentId !== playerId) return { ok: false, error: 'Not your turn' };

  const hand = [...state.hands[playerId]];
  const card = hand[cardIndex];
  if (!card) return { ok: false, error: 'Invalid card' };

  const top = state.discard[state.discard.length - 1];
  const valid = card.color === top.color || card.value === top.value || card.color === 'wild';
  if (!valid) return { ok: false, error: 'Cannot play this card' };

  hand.splice(cardIndex, 1);
  const hands = { ...state.hands, [playerId]: hand };
  const discard = [...state.discard, card];
  let deck = [...state.deck];
  if (deck.length < 5) deck = [...deck, ...createDeck()];

  const winner = hand.length === 0 ? playerId : null;
  let direction = state.direction;
  if (card.value === 'reverse') direction *= -1;

  return {
    ok: true,
    state: {
      ...state,
      hands,
      discard,
      deck,
      direction,
      currentColor: card.color,
      turn: state.turn + direction,
      winner,
      status: winner ? 'finished' : 'active',
      moveHistory: [...state.moveHistory, { playerId, card }],
    },
  };
}

export function drawCard(state, playerId, playerIndex) {
  const playerIds = Object.keys(state.hands);
  const currentId = playerIds[state.turn % playerIds.length];
  if (currentId !== playerId) return { ok: false, error: 'Not your turn' };

  let deck = [...state.deck];
  if (!deck.length) deck = createDeck();
  const card = deck.pop();
  const hands = { ...state.hands, [playerId]: [...state.hands[playerId], card] };

  return {
    ok: true,
    state: { ...state, deck, hands, turn: state.turn + 1 },
  };
}
