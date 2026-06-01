import { shuffleQuestions } from './questions.js';

const ROUND_TIME = 15;
const TOTAL_ROUNDS = 5;

export function initQuizGame(playerIds, category = null, difficulty = null) {
  const questions = shuffleQuestions(TOTAL_ROUNDS, category, difficulty);
  return {
    questions,
    currentRound: 0,
    roundTime: ROUND_TIME,
    scores: Object.fromEntries(playerIds.map((id) => [id, 0])),
    answers: {},
    status: 'active',
    winner: null,
    roundStartedAt: Date.now(),
  };
}

export function getCurrentQuestion(state) {
  return state.questions[state.currentRound] || null;
}

export function submitAnswer(state, playerId, optionIndex) {
  if (state.status !== 'active') {
    return { ok: false, error: 'Game not active' };
  }

  if (state.answers[playerId] !== undefined) {
    return { ok: false, error: 'Already answered' };
  }

  const question = getCurrentQuestion(state);
  if (!question) {
    return { ok: false, error: 'No active question' };
  }

  const next = {
    ...state,
    answers: { ...state.answers, [playerId]: optionIndex },
    scores: { ...state.scores },
  };

  if (optionIndex === question.answer) {
    next.scores[playerId] = (next.scores[playerId] || 0) + 100;
  }

  const allAnswered = Object.keys(next.scores).every((id) => next.answers[id] !== undefined);
  if (allAnswered) {
    return advanceRound(next);
  }

  return { ok: true, state: next, roundComplete: false };
}

function advanceRound(state) {
  const nextRound = state.currentRound + 1;
  if (nextRound >= state.questions.length) {
    const entries = Object.entries(state.scores);
    entries.sort((a, b) => b[1] - a[1]);
    return {
      ok: true,
      state: {
        ...state,
        status: 'finished',
        winner: entries[0]?.[0] || null,
        answers: {},
      },
      roundComplete: true,
      gameOver: true,
    };
  }

  return {
    ok: true,
    state: {
      ...state,
      currentRound: nextRound,
      answers: {},
      roundStartedAt: Date.now(),
    },
    roundComplete: true,
    gameOver: false,
  };
}

export function forceNextRound(state) {
  return advanceRound({ ...state, answers: Object.fromEntries(Object.keys(state.scores).map((id) => [id, -1])) });
}
