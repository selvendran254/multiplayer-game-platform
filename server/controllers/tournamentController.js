import Tournament from '../models/Tournament.js';

function buildBracket(players) {
  const bracket = [];
  for (let i = 0; i < players.length; i += 2) {
    bracket.push({ round: 1, player1: players[i], player2: players[i + 1] || null, winner: null });
  }
  return bracket;
}

export async function createTournament(req, res, next) {
  try {
    const { name, gameType, maxPlayers = 8 } = req.body;
    const tournament = await Tournament.create({
      name,
      gameType,
      maxPlayers,
      hostId: req.user.id,
      players: [{ userId: req.user.id, username: req.user.username }],
    });
    res.status(201).json(tournament);
  } catch (err) {
    next(err);
  }
}

export async function joinTournament(req, res, next) {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament || tournament.status !== 'open') {
      return res.status(400).json({ message: 'Cannot join tournament' });
    }
    if (tournament.players.length >= tournament.maxPlayers) {
      return res.status(400).json({ message: 'Tournament full' });
    }
    if (tournament.players.some((p) => String(p.userId) === req.user.id)) {
      return res.status(400).json({ message: 'Already joined' });
    }

    tournament.players.push({ userId: req.user.id, username: req.user.username });
    await tournament.save();
    res.json(tournament);
  } catch (err) {
    next(err);
  }
}

export async function startTournament(req, res, next) {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament || String(tournament.hostId) !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (tournament.players.length < 2) {
      return res.status(400).json({ message: 'Need at least 2 players' });
    }

    tournament.bracket = buildBracket(tournament.players);
    tournament.status = 'active';
    await tournament.save();
    res.json(tournament);
  } catch (err) {
    next(err);
  }
}

export async function listTournaments(req, res, next) {
  try {
    const tournaments = await Tournament.find().populate('hostId', 'username').sort({ createdAt: -1 });
    res.json(tournaments);
  } catch (err) {
    next(err);
  }
}

export async function getTournament(req, res, next) {
  try {
    const tournament = await Tournament.findById(req.params.id).populate('hostId', 'username');
    if (!tournament) return res.status(404).json({ message: 'Not found' });
    res.json(tournament);
  } catch (err) {
    next(err);
  }
}
