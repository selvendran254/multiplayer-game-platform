export function calculateElo(winnerElo, loserElo, k = 32) {
  const expected = 1 / (1 + Math.pow(10, (loserElo - winnerElo) / 400));
  const newWinner = Math.round(winnerElo + k * (1 - expected));
  const newLoser = Math.round(loserElo + k * (0 - (1 - expected)));
  return { winner: newWinner, loser: Math.max(100, newLoser) };
}

export function getRankTier(elo) {
  if (elo >= 1800) return 'Master';
  if (elo >= 1600) return 'Expert';
  if (elo >= 1400) return 'Advanced';
  if (elo >= 1200) return 'Intermediate';
  return 'Beginner';
}
