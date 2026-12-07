export function calculateProgressUpdate({
  currentElo = 1000,
  currentXp = 0,
  currentStreak = 1,
  lastActiveDate = null,
  taskDifficultyElo = 1100,
  xpReward = 150,
  score = 1, // 1 = clean pass, 0.5 = passed with AI hint, 0 = fail
}) {
  // 1. Elo Calculation
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, (taskDifficultyElo - currentElo) / 400));
  const eloChange = Math.round(K * (score - expected));
  const newElo = Math.max(800, currentElo + eloChange); // Floor at 800

  // 2. XP & Level Calculation
  const earnedXp = score > 0 ? Math.round(xpReward * score) : 0;
  const newXp = currentXp + earnedXp;
  const newLevel = Math.floor(newXp / 500) + 1;

  // 3. Rank Title
  let rank = "Novice Coder";
  if (newElo >= 1450) rank = "AI Architect";
  else if (newElo >= 1250) rank = "ML Practitioner";
  else if (newElo >= 1050) rank = "Data Explorer";

  // 4. Dynamic Streak Calculation
  const today = new Date().toISOString().split("T")[0];
  let newStreak = currentStreak;

  if (lastActiveDate) {
    const last = new Date(lastActiveDate);
    const now = new Date(today);
    const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) newStreak = currentStreak + 1;
    else if (diffDays > 1) newStreak = 1; // Streak reset
  }

  return {
    elo_rating: newElo,
    elo_change: eloChange,
    total_xp: newXp,
    xp_earned: earnedXp,
    level: newLevel,
    rank,
    streak: newStreak,
    last_active_date: today,
  };
}