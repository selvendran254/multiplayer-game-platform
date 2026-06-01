import { generateRoomCode, normalizeRoomCode } from '../utils/roomHelper.js';
import Game from '../models/Game.js';
import { createGameState, assignPlayerMeta, MAX_PLAYERS } from '../games/index.js';
import { saveRoomToRedis, loadAllRoomsFromRedis, deleteRoomFromRedis } from '../utils/roomRedis.js';
import { initTicTacToe, makeMove as tttMove, getAIMove as tttAI } from '../games/tictactoe/tictactoeEngine.js';

const rooms = new Map();

export async function initRoomsFromRedis() {
  const saved = await loadAllRoomsFromRedis();
  saved.forEach((room) => rooms.set(room.code, room));
}

async function persistRoom(room) {
  if (!room) return;
  await saveRoomToRedis(room.code, room);
}

function playersForDb(players) {
  return players.map(({ userId, username, score, color, symbol, isAI }) => ({
    userId: String(userId),
    username,
    score: score || 0,
    color,
    symbol,
    isAI: !!isAI,
  }));
}

export function getRoom(code) {
  return rooms.get(normalizeRoomCode(code));
}

export function getAllRooms() {
  return Array.from(rooms.values());
}

export async function createRoom({ hostId, username, type, password, isPrivate, isVsAI, options = {} }) {
  let code = generateRoomCode();
  while (rooms.has(code)) code = generateRoomCode();

  const room = {
    code,
    type,
    hostId: String(hostId),
    password: password || null,
    isPrivate: !!isPrivate,
    isVsAI: !!isVsAI,
    options,
    players: [{ userId: String(hostId), username, socketId: null, ready: false }],
    spectators: [],
    state: null,
    status: 'waiting',
    chat: [],
    replay: [],
    createdAt: Date.now(),
  };

  if (isVsAI && MAX_PLAYERS[type] === 2) {
    room.players.push({ userId: 'ai-bot', username: 'AI Bot', socketId: null, ready: true, isAI: true });
  }

  rooms.set(code, room);
  await persistRoom(room);

  await Game.create({
    type,
    roomCode: code,
    password: password || null,
    isPrivate: !!isPrivate,
    isVsAI: !!isVsAI,
    players: [{ userId: String(hostId), username }],
    status: 'waiting',
  });

  return room;
}

export function joinRoom(code, { userId, username, socketId, password, asSpectator }) {
  const room = getRoom(code);
  if (!room) return { ok: false, error: 'Room not found' };
  if (room.isPrivate && room.password && room.password !== password) {
    return { ok: false, error: 'Incorrect password' };
  }

  if (room.status === 'active' && asSpectator) {
    if (!room.spectators.find((s) => s.userId === String(userId))) {
      room.spectators.push({ userId: String(userId), username, socketId });
    }
    return { ok: true, room, spectator: true };
  }

  if (room.status !== 'waiting') return { ok: false, error: 'Game already started' };

  const max = MAX_PLAYERS[room.type] || 2;
  const existing = room.players.find((p) => p.userId === String(userId));
  if (existing) {
    existing.socketId = socketId;
    return { ok: true, room };
  }

  if (room.players.length >= max) return { ok: false, error: 'Room is full' };

  room.players.push({ userId: String(userId), username, socketId, ready: false });
  persistRoom(room);
  return { ok: true, room };
}

export function leaveRoom(code, userId) {
  const room = getRoom(code);
  if (!room) return null;

  room.spectators = room.spectators.filter((s) => s.userId !== String(userId));
  room.players = room.players.filter((p) => p.userId !== String(userId));

  if (room.players.length === 0) {
    rooms.delete(normalizeRoomCode(code));
    deleteRoomFromRedis(code);
    return null;
  }

  if (room.hostId === String(userId)) room.hostId = room.players[0].userId;
  persistRoom(room);
  return room;
}

export function setPlayerReady(code, userId, ready = true) {
  const room = getRoom(code);
  if (!room) return null;
  const player = room.players.find((p) => p.userId === String(userId));
  if (player) player.ready = ready;
  persistRoom(room);
  return room;
}

export async function startGame(code) {
  const room = getRoom(code);
  if (!room) return { ok: false, error: 'Room not found' };

  const max = MAX_PLAYERS[room.type] || 2;
  const humanPlayers = room.players.filter((p) => !p.isAI);
  if (humanPlayers.length < 1 && !room.isVsAI) {
    return { ok: false, error: 'Need at least 2 players' };
  }
  if (!room.isVsAI && room.players.length < 2) {
    return { ok: false, error: 'Need at least 2 players' };
  }
  if (room.type === 'chess' && room.players.length !== 2) {
    return { ok: false, error: 'Chess requires exactly 2 players' };
  }

  const allReady = room.players.every((p) => p.ready || p.isAI);
  if (!allReady && room.players.length < max && !room.isVsAI) {
    return { ok: false, error: 'Not all players ready' };
  }

  room.state = createGameState(room.type, room.players, room.options);
  assignPlayerMeta(room.type, room.players);
  room.status = 'active';
  room.startedAt = Date.now();
  room.replay = [];

  await Game.findOneAndUpdate(
    { roomCode: room.code },
    { status: 'active', state: room.state, players: playersForDb(room.players) }
  ).catch((err) => console.warn('Game DB update failed:', err.message));
  await persistRoom(room);

  return { ok: true, room };
}

export function updateRoomState(code, state, move = null) {
  const room = getRoom(code);
  if (!room) return null;
  room.state = state;
  if (move) room.replay.push({ ...move, at: Date.now() });
  persistRoom(room);
  return room;
}

export async function finishGame(code, winnerId) {
  const room = getRoom(code);
  if (!room) return null;

  room.status = 'finished';
  room.state = { ...room.state, status: 'finished', winner: winnerId };
  const duration = room.startedAt ? Math.floor((Date.now() - room.startedAt) / 1000) : 0;

  await Game.findOneAndUpdate(
    { roomCode: room.code },
    {
      status: 'finished',
      winner: winnerId ? String(winnerId) : null,
      duration,
      state: room.state,
      replay: room.replay,
    }
  ).catch((err) => console.warn('Game DB update failed:', err.message));
  await persistRoom(room);

  return room;
}

export async function rematchRoom(code, hostId) {
  const room = getRoom(code);
  if (!room) return { ok: false, error: 'Room not found' };
  if (room.hostId !== String(hostId)) return { ok: false, error: 'Only host can rematch' };

  room.status = 'waiting';
  room.state = null;
  room.replay = [];
  room.startedAt = null;
  room.players.forEach((p) => { p.ready = p.isAI || false; });

  await persistRoom(room);
  return { ok: true, room };
}

export function addChatMessage(code, message) {
  const room = getRoom(code);
  if (!room) return null;
  room.chat.push(message);
  if (room.chat.length > 100) room.chat.shift();
  persistRoom(room);
  return room;
}

export function runAIMoveIfNeeded(room) {
  if (!room.isVsAI || room.status !== 'active') return null;

  const ai = room.players.find((p) => p.isAI);
  const human = room.players.find((p) => !p.isAI);
  if (!ai || !human) return null;

  if (room.type === 'tictactoe' && room.state.turn === ai.symbol) {
    const index = tttAI(room.state);
    if (index !== null) return tttMove(room.state, index, ai.symbol);
  }
  return null;
}

export { MAX_PLAYERS };
