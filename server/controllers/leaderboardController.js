import Score from '../models/Score.js';
import User from '../models/User.js';

export async function getTop10(req, res, next) {
  try {
    const { gameType, season } = req.query;
    const filter = gameType ? { gameType } : {};

    if (season === 'current') {
      const users = await User.find().sort({ 'seasonStats.points': -1 }).limit(10).select('username avatar seasonStats elo');
      return res.json(users.map((u, i) => ({
        rank: i + 1,
        username: u.username,
        avatar: u.avatar,
        points: u.seasonStats.points,
        season: u.seasonStats.season,
      })));
    }

    const scores = await Score.find(filter).sort({ points: -1 }).limit(10).populate('userId', 'username avatar');
    res.json(scores.map((s, i) => ({
      rank: i + 1,
      username: s.userId?.username || 'Unknown',
      avatar: s.userId?.avatar || '',
      gameType: s.gameType,
      points: s.points,
    })));
  } catch (err) {
    next(err);
  }
}

export async function getGlobalStats(req, res, next) {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isOnline: true });
    const topPlayers = await Score.find().sort({ points: -1 }).limit(5).populate('userId', 'username avatar');
    res.json({ totalUsers, activeUsers, topPlayers });
  } catch (err) {
    next(err);
  }
}
