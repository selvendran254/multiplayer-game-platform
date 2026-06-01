const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export function initPoker(playerIds) {
  const deck = createDeck();
  const hands = {};
  playerIds.forEach((id) => {
    hands[id] = deck.splice(0, 2);
  });

  return {
    deck,
    community: [],
    hands,
    pot: 20,
    bets: Object.fromEntries(playerIds.map((id) => [id, 10])),
    phase: 'preflop',
    turn: 0,
    winner: null,
    status: 'active',
    moveHistory: [],
  };
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) deck.push({ suit, rank });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function handRank(cards) {
  const values = cards.map((c) => RANKS.indexOf(c.rank)).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);
  const unique = [...new Set(values)];
  const isStraight = unique.length >= 5 && unique[0] - unique[unique.length - 1] === unique.length - 1;
  if (isFlush && isStraight) return 800 + values[0];
  if (unique.length === 2) return 600 + values[0];
  if (isFlush) return 500 + values[0];
  if (isStraight) return 400 + values[0];
  return values[0];
}

export function pokerAction(state, playerId, playerIndex, action, amount = 10) {
  const playerIds = Object.keys(state.hands);
  const currentId = playerIds[state.turn % playerIds.length];
  if (currentId !== playerId) return { ok: false, error: 'Not your turn' };

  const bets = { ...state.bets };
  let pot = state.pot;
  let phase = state.phase;
  let deck = [...state.deck];
  let community = [...state.community];
  let turn = state.turn + 1;

  if (action === 'fold') {
    const remaining = playerIds.filter((id) => id !== playerId);
    return {
      ok: true,
      state: { ...state, winner: remaining[0], status: 'finished', moveHistory: [...state.moveHistory, { playerId, action }] },
    };
  }

  if (action === 'call' || action === 'raise') {
    bets[playerId] = (bets[playerId] || 0) + amount;
    pot += amount;
  }

  if (action === 'check' && turn >= playerIds.length) {
    if (phase === 'preflop') {
      community = deck.splice(0, 3);
      phase = 'flop';
    } else if (phase === 'flop') {
      community.push(deck.pop());
      phase = 'turn';
    } else if (phase === 'turn') {
      community.push(deck.pop());
      phase = 'river';
    } else {
      const scores = playerIds.map((id) => ({
        id,
        score: handRank([...state.hands[id], ...community]),
      }));
      scores.sort((a, b) => b.score - a.score);
      return {
        ok: true,
        state: {
          ...state, deck, community, bets, pot, phase, turn: 0,
          winner: scores[0].id,
          status: 'finished',
          moveHistory: [...state.moveHistory, { playerId, action, showdown: true }],
        },
      };
    }
    turn = 0;
  }

  return {
    ok: true,
    state: { ...state, deck, community, bets, pot, phase, turn, moveHistory: [...state.moveHistory, { playerId, action }] },
  };
}
