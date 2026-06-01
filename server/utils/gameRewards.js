import User from '../models/User.js';
import Score from '../models/Score.js';
import { calculateElo } from './eloHelper.js';
import { checkAchievements, getTodayKey, getDailyChallengeTarget, ACHIEVEMENTS } from './achievements.js';

export async function recordWin(userId, gameType, points = 100, loserId = null) {
  const user = await User.findById(userId);
  if (!user) return [];

  user.stats.gamesPlayed += 1;
  user.stats.wins += 1;
  user.stats.winStreak += 1;
  user.stats.totalScore += points;
  if (user.stats.winStreak > user.stats.bestStreak) user.stats.bestStreak = user.stats.winStreak;
  user.coins += 25;
  user.seasonStats.points += 50;

  const today = getTodayKey();
  if (user.dailyChallenge.date !== today) {
    user.dailyChallenge = { date: today, wins: 1, completed: false };
  } else {
    user.dailyChallenge.wins += 1;
    if (user.dailyChallenge.wins >= getDailyChallengeTarget()) {
      user.dailyChallenge.completed = true;
      user.coins += 50;
    }
  }

  if (loserId && user.elo[gameType] !== undefined) {
    const loser = await User.findById(loserId);
    if (loser) {
      const { winner, loser: newLoserElo } = calculateElo(user.elo[gameType], loser.elo[gameType] || 1000);
      user.elo[gameType] = winner;
      loser.elo[gameType] = newLoserElo;
      await loser.save();
    }
  }

  const newAchievements = checkAchievements(user, 'win', { gameType });
  if (user.dailyChallenge.completed) newAchievements.push(...checkAchievements(user, 'daily'));
  if (user.coins >= 500) newAchievements.push(...checkAchievements(user, 'coins'));

  for (const id of [...new Set(newAchievements)]) {
    if (!user.achievements.some((a) => a.id === id)) {
      user.achievements.push({ id, unlockedAt: new Date() });
    }
  }

  await user.save();
  await Score.findOneAndUpdate({ userId, gameType }, { $inc: { points } }, { upsert: true });

  return newAchievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
}

export async function recordLoss(userId) {
  const user = await User.findById(userId);
  if (!user) return;
  user.stats.gamesPlayed += 1;
  user.stats.losses += 1;
  user.stats.winStreak = 0;
  await user.save();
}
