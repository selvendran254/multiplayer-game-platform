import { makeMove, undoMove } from '../games/chess/chessEngine.js';
import { rollDice, moveToken } from '../games/ludo/ludoEngine.js';
import { submitAnswer, getCurrentQuestion } from '../games/quiz/quizEngine.js';
import { makeMove as tttMove } from '../games/tictactoe/tictactoeEngine.js';
import { dropDisc } from '../games/connect4/connect4Engine.js';
import { rollAndMove } from '../games/snakes/snakesEngine.js';
import { playCard, drawCard } from '../games/uno/unoEngine.js';
import { pokerAction } from '../games/poker/pokerEngine.js';
import {
  getRoom, updateRoomState, finishGame, startGame, rematchRoom, runAIMoveIfNeeded,
} from './roomManager.js';
import { recordWin, recordLoss } from '../utils/gameRewards.js';

export function registerGameEvents(io, socket) {
  socket.on('room:start', async ({ code }, callback) => {
    const result = await startGame(code);
    if (!result.ok) return callback?.({ ok: false, error: result.error });

    io.to(code).emit('game:started', { room: sanitizeRoom(result.room) });
    processAIMove(io, code);
    callback?.({ ok: true, room: sanitizeRoom(result.room) });
  });

  socket.on('room:rematch', async ({ code }, callback) => {
    const result = await rematchRoom(code, socket.userId);
    if (!result.ok) return callback?.({ ok: false, error: result.error });
    io.to(code).emit('room:update', sanitizeRoom(result.room));
    callback?.({ ok: true, room: sanitizeRoom(result.room) });
  });

  socket.on('game:move', async ({ code, payload }, callback) => {
    const room = getRoom(code);
    if (!room || room.status !== 'active') return callback?.({ ok: false, error: 'Game not active' });

    let result;
    switch (room.type) {
      case 'chess': result = handleChess(room, socket.userId, payload); break;
      case 'ludo': result = handleLudo(room, socket.userId, payload); break;
      case 'quiz': result = handleQuiz(room, socket.userId, payload); break;
      case 'tictactoe': result = handleTicTacToe(room, socket.userId, payload); break;
      case 'connect4': result = handleConnect4(room, socket.userId, payload); break;
      case 'snakes': result = handleSnakes(room, socket.userId, payload); break;
      case 'uno': result = handleUno(room, socket.userId, payload); break;
      case 'poker': result = handlePoker(room, socket.userId, payload); break;
      default: return callback?.({ ok: false, error: 'Unknown game type' });
    }

    if (!result.ok) return callback?.(result);

    updateRoomState(code, result.state, result.event);
    io.to(code).emit('game:update', { state: result.state, event: result.event });

    if (result.gameOver) {
      const achievements = await handleGameOver(io, code, result.winnerId, room.type);
      io.to(code).emit('achievements:unlocked', { userId: result.winnerId, achievements });
    } else {
      processAIMove(io, code);
    }

    callback?.({ ok: true, state: result.state });
  });

  socket.on('game:forfeit', async ({ code }) => {
    const room = getRoom(code);
    if (!room) return;
    const winner = room.players.find((p) => p.userId !== String(socket.userId) && !p.isAI);
    if (winner) await handleGameOver(io, code, winner.userId, room.type);
  });

  socket.on('webrtc:signal', ({ code, signal, toUserId }) => {
    io.to(code).emit('webrtc:signal', { fromUserId: socket.userId, toUserId, signal });
  });
}

function processAIMove(io, code) {
  const room = getRoom(code);
  const aiResult = runAIMoveIfNeeded(room);
  if (!aiResult?.ok) return;

  updateRoomState(code, aiResult.state, { type: 'ai_move' });
  io.to(code).emit('game:update', { state: aiResult.state, event: { type: 'ai_move' } });

  if (aiResult.state.status === 'finished') {
    const human = room.players.find((p) => !p.isAI);
    const winnerId = aiResult.state.winner === room.players.find((p) => p.isAI)?.symbol
      ? 'ai-bot'
      : human?.userId;
    handleGameOver(io, code, winnerId, room.type);
  }
}

function handleChess(room, userId, { from, to, promotion, undo }) {
  if (undo) {
    const result = undoMove(room.state);
    if (!result.ok) return result;
    return { ok: true, state: result.state, event: { type: 'undo' } };
  }

  const player = room.players.find((p) => p.userId === String(userId));
  if (!player || player.color !== room.state.turn) return { ok: false, error: 'Not your turn' };

  const result = makeMove(room.state, from, to, promotion);
  if (!result.ok) return result;

  const gameOver = result.state.status === 'finished';
  const winnerId = gameOver ? room.players.find((p) => p.color === result.state.winner)?.userId : null;
  return { ok: true, state: result.state, event: { type: 'move', from, to }, gameOver, winnerId };
}

function handleLudo(room, userId, { action, tokenIndex }) {
  const player = room.players.find((p) => p.userId === String(userId));
  if (!player) return { ok: false, error: 'Not in room' };

  if (action === 'roll') {
    const result = rollDice(room.state);
    if (!result.ok) return result;
    return { ok: true, state: result.state, event: { type: 'roll', dice: result.dice } };
  }

  const result = moveToken(room.state, player.color, tokenIndex);
  if (!result.ok) return result;
  const winnerPlayer = room.players.find((p) => p.color === result.state.winner);
  return {
    ok: true, state: result.state, event: { type: 'move', tokenIndex },
    gameOver: result.state.status === 'finished', winnerId: winnerPlayer?.userId,
  };
}

function handleQuiz(room, userId, { optionIndex }) {
  const result = submitAnswer(room.state, String(userId), optionIndex);
  if (!result.ok) return result;
  return {
    ok: true, state: result.state,
    event: { type: 'answer', roundComplete: result.roundComplete },
    gameOver: result.gameOver, winnerId: result.state.winner,
  };
}

function handleTicTacToe(room, userId, { index }) {
  const player = room.players.find((p) => p.userId === String(userId));
  if (!player || room.state.turn !== player.symbol) return { ok: false, error: 'Not your turn' };
  const result = tttMove(room.state, index, player.symbol);
  if (!result.ok) return result;
  const winnerPlayer = room.players.find((p) => p.symbol === result.state.winner);
  return {
    ok: true, state: result.state, event: { type: 'move', index },
    gameOver: result.state.status === 'finished',
    winnerId: result.state.winner === 'draw' ? null : winnerPlayer?.userId,
  };
}

function handleConnect4(room, userId, { col }) {
  const player = room.players.find((p) => p.userId === String(userId));
  if (!player || room.state.turn !== player.color) return { ok: false, error: 'Not your turn' };
  const result = dropDisc(room.state, col, player.color);
  if (!result.ok) return result;
  const winnerPlayer = room.players.find((p) => p.color === result.state.winner);
  return {
    ok: true, state: result.state, event: { type: 'drop', col },
    gameOver: result.state.status === 'finished',
    winnerId: result.state.winner === 'draw' ? null : winnerPlayer?.userId,
  };
}

function handleSnakes(room, userId, { action }) {
  if (action !== 'roll') return { ok: false, error: 'Invalid action' };
  const idx = room.players.findIndex((p) => p.userId === String(userId));
  const result = rollAndMove(room.state, String(userId), idx, room.players.length);
  if (!result.ok) return result;
  return {
    ok: true, state: result.state, event: { type: 'roll', dice: result.state.dice },
    gameOver: result.state.status === 'finished', winnerId: result.state.winner,
  };
}

function handleUno(room, userId, { action, cardIndex }) {
  const idx = room.players.findIndex((p) => p.userId === String(userId));
  const result = action === 'draw'
    ? drawCard(room.state, String(userId), idx)
    : playCard(room.state, String(userId), idx, cardIndex);
  if (!result.ok) return result;
  return {
    ok: true, state: result.state, event: { type: action, cardIndex },
    gameOver: result.state.status === 'finished', winnerId: result.state.winner,
  };
}

function handlePoker(room, userId, { action, amount }) {
  const idx = room.players.findIndex((p) => p.userId === String(userId));
  const result = pokerAction(room.state, String(userId), idx, action, amount);
  if (!result.ok) return result;
  return {
    ok: true, state: result.state, event: { type: action },
    gameOver: result.state.status === 'finished', winnerId: result.state.winner,
  };
}

async function handleGameOver(io, code, winnerId, gameType) {
  if (winnerId && winnerId !== 'ai-bot') {
    const room = getRoom(code);
    const loser = room?.players.find((p) => p.userId !== String(winnerId) && !p.isAI);
    await finishGame(code, winnerId);
    const achievements = await recordWin(winnerId, gameType, 100, loser?.userId);
    if (loser) await recordLoss(loser.userId);
    const roomData = getRoom(code);
    io.to(code).emit('game:over', {
      winnerId,
      winner: roomData?.players.find((p) => p.userId === String(winnerId)),
      duration: roomData?.startedAt ? Math.floor((Date.now() - roomData.startedAt) / 1000) : 0,
    });
    return achievements;
  }

  await finishGame(code, winnerId);
  io.to(code).emit('game:over', { winnerId, winner: null, duration: 0 });
  return [];
}

function sanitizeRoom(room) {
  if (!room) return null;
  return {
    code: room.code,
    type: room.type,
    status: room.status,
    hostId: room.hostId,
    isPrivate: room.isPrivate,
    isVsAI: room.isVsAI,
    options: room.options,
    players: room.players.map(({ userId, username, ready, color, symbol, isAI }) => ({
      userId, username, ready, color, symbol, isAI,
    })),
    spectators: room.spectators,
    state: room.state,
    replay: room.replay,
  };
}

export { sanitizeRoom };
