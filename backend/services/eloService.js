/**
 * EDU AI-QUEST — Neuro-Adaptive Elo Rating & Task Recommendation Engine
 */

// 1. Existing export preserved (backward compatible with any existing imports)
export function calculateNewElo(userRating, taskRating, userScore, kFactor = 32) {
  const expectedScore = 1 / (1 + Math.pow(10, (taskRating - userRating) / 400));
  const newUserRating = Math.round(userRating + kFactor * (userScore - expectedScore));
  const newTaskRating = Math.round(taskRating + kFactor * ((1 - userScore) - (1 - expectedScore)));
  return { newUserRating, newTaskRating };
}

// 2. Elo Skill Tiers (Aligned with 30-Lab 820–1700 Syllabus)
export function getEloTier(elo) {
  if (elo < 950) return "Explorer";       // Level 1 Start (850+)
  if (elo < 1150) return "Builder";       // Level 1 Mid-to-End
  if (elo < 1400) return "Practitioner";  // Level 2: ML Engineer
  if (elo < 1600) return "Specialist";    // Level 3: AI Researcher
  return "AI Master";                     // 1600–1700 Capstone
}

// 3. Partial Performance Score (S)
export function computePerformanceScore({
  passed,
  hintsUsed = 0,
  attempts = 1,
  ranWithoutCrash = false,
}) {
  if (passed) {
    return hintsUsed === 0 && attempts <= 1 ? 1.0 : 0.7;
  }
  return ranWithoutCrash ? 0.25 : 0.0;
}

// 4. Full Dynamic K-Factor Elo + XP Engine (Beginner Start = 850)
// 4. Full Dynamic K-Factor Elo + XP Engine (Beginner Start = 850)
export function calculateEloUpdate({
  userElo = 850,
  taskElo = 850,
  score = 0,
  completedTasksCount = 0,
}) {
  const kFactor = completedTasksCount < 10 ? 32 : completedTasksCount < 30 ? 24 : 16;
  const expectedScore = 1 / (1 + Math.pow(10, (taskElo - userElo) / 400));

  const { newUserRating, newTaskRating } = calculateNewElo(userElo, taskElo, score, kFactor);

  // ✅ NEW LINES: Pass karne par (score >= 0.7) Elo kabhi minus ya 0 nahi hoga
  let newElo = Math.max(600, newUserRating);
  if (score >= 0.7 && newElo <= userElo) {
    newElo = userElo + 1;
  }

  const delta = newElo - userElo;

  const xpEarned =
    score >= 0.7
      ? Math.round(50 + Math.max(0, (taskElo - 800) / 8) * score)
      : score > 0
      ? 15
      : 5;

  return {
    previousElo: userElo,
    newElo,
    newTaskElo: newTaskRating,
    delta,
    expectedScore: Number(expectedScore.toFixed(3)),
    kFactor,
    xpEarned,
    tier: getEloTier(newElo),
  };
}

// 5. Zone of Proximal Development Recommender: [userElo - 50, userElo + 100]
export function selectNextAdaptiveTask(userElo = 850, allTasks = [], completedTaskIds = []) {
  const completedSet = new Set(completedTaskIds.map(String));
  const remaining = allTasks.filter((t) => !completedSet.has(String(t.taskId || t.id)));

  if (remaining.length === 0) return null;

  const idealTarget = userElo + 50;
  const inSweetSpot = remaining.filter(
    (t) => t.task_elo >= userElo - 50 && t.task_elo <= userElo + 100
  );

  const pool = inSweetSpot.length > 0 ? inSweetSpot : remaining;

  return pool.sort(
    (a, b) => Math.abs(a.task_elo - idealTarget) - Math.abs(b.task_elo - idealTarget)
  )[0];
}

