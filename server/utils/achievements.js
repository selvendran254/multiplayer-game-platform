export const ACHIEVEMENTS = [
  { id: 'first_win', name: 'First Victory', desc: 'Win your first game', icon: '🏆' },
  { id: 'win_10', name: 'Decade Dominator', desc: 'Win 10 games', icon: '🔟' },
  { id: 'streak_3', name: 'Hot Streak', desc: 'Win 3 games in a row', icon: '🔥' },
  { id: 'streak_5', name: 'Unstoppable', desc: 'Win 5 games in a row', icon: '⚡' },
  { id: 'quiz_master', name: 'Quiz Master', desc: 'Score 500+ in quiz', icon: '🧠' },
  { id: 'chess_checkmate', name: 'Checkmate!', desc: 'Win a chess game', icon: '♟️' },
  { id: 'social_butterfly', name: 'Social Butterfly', desc: 'Add 5 friends', icon: '🦋' },
  { id: 'daily_complete', name: 'Daily Hero', desc: 'Complete daily challenge', icon: '📅' },
  { id: 'coin_collector', name: 'Coin Collector', desc: 'Earn 500 coins', icon: '🪙' },
  { id: 'tournament_win', name: 'Champion', desc: 'Win a tournament', icon: '👑' },
];

export function checkAchievements(user, event, data = {}) {
  const unlocked = [];
  const has = (id) => user.achievements?.some((a) => a.id === id);

  if (event === 'win' && !has('first_win')) unlocked.push('first_win');
  if (event === 'win' && user.stats.wins >= 10 && !has('win_10')) unlocked.push('win_10');
  if (event === 'win' && user.stats.winStreak >= 3 && !has('streak_3')) unlocked.push('streak_3');
  if (event === 'win' && user.stats.winStreak >= 5 && !has('streak_5')) unlocked.push('streak_5');
  if (event === 'quiz_score' && data.score >= 500 && !has('quiz_master')) unlocked.push('quiz_master');
  if (event === 'win' && data.gameType === 'chess' && !has('chess_checkmate')) unlocked.push('chess_checkmate');
  if (event === 'friend' && user.friends?.length >= 5 && !has('social_butterfly')) unlocked.push('social_butterfly');
  if (event === 'daily' && !has('daily_complete')) unlocked.push('daily_complete');
  if (event === 'coins' && user.coins >= 500 && !has('coin_collector')) unlocked.push('coin_collector');
  if (event === 'tournament_win' && !has('tournament_win')) unlocked.push('tournament_win');

  return unlocked;
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyChallengeTarget() {
  return 3;
}
