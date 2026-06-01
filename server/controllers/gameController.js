import Game from '../models/Game.js';
import { generateRoomCode } from '../utils/roomHelper.js';
import { GAME_LIST, MAX_PLAYERS } from '../games/index.js';
import { getAllRooms } from '../socket/roomManager.js';

export async function createGame(req, res, next) {
  try {
    const { type } = req.body;
    if (!GAME_LIST.some((g) => g.id === type)) {
      return res.status(400).json({ message: 'Invalid game type' });
    }

    const roomCode = generateRoomCode();
    const game = await Game.create({
      type,
      roomCode,
      players: [{ userId: req.user.id, username: req.user.username }],
      status: 'waiting',
    });

    res.status(201).json(game);
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req, res, next) {
  try {
    const games = await Game.find({
      'players.userId': req.user.id,
      status: 'finished',
    })
      .sort({ updatedAt: -1 })
      .limit(50)
      .populate('winner', 'username');

    res.json(games);
  } catch (err) {
    next(err);
  }
}

export async function getGameByCode(req, res, next) {
  try {
    const game = await Game.findOne({ roomCode: req.params.code.toUpperCase() });
    if (!game) return res.status(404).json({ message: 'Game not found' });
    res.json(game);
  } catch (err) {
    next(err);
  }
}

export async function getReplay(req, res, next) {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ message: 'Game not found' });
    res.json({ type: game.type, replay: game.replay || game.moves, players: game.players, winner: game.winner, duration: game.duration });
  } catch (err) {
    next(err);
  }
}

export async function getGameList(req, res) {
  res.json(GAME_LIST);
}

export async function getActiveRooms(req, res) {
  const rooms = getAllRooms()
    .filter((r) => !r.isPrivate)
    .map((r) => ({
      code: r.code,
      type: r.type,
      status: r.status,
      players: r.players.length,
      maxPlayers: MAX_PLAYERS[r.type] || 2,
      hostName: r.players[0]?.username || 'Host',
      isVsAI: !!r.isVsAI,
      spectators: r.spectators?.length || 0,
    }))
    .sort((a, b) => (a.status === 'waiting' ? -1 : 1));
  res.json(rooms);
}
