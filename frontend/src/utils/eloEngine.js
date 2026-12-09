// src/utils/eloEngine.js
// Adaptive ELO rating and next-task routing. Pure functions, except load/save.

export const BASELINE_ELO = 1000;
export const K_FACTOR = 32;
export const TASK_RATINGS = Object.freeze({ easy: 900, medium: 1050, hard: 1200 });
export const SCORES = Object.freeze({ clean: 1.0, minor: 0.7, struggled: 0.4 });

const STORAGE_PREFIX = 'eduaiquest:elo:';
const TIERS = ['easy', 'medium', 'hard'];

/** Probability-like expectation (0..1) that the child does well on this task. */
export function calculateExpectedScore(userElo, taskRating) {
  return 1 / (1 + 10 ** ((taskRating - userElo) / 400));
}

/**
 * Turn task telemetry into a performance score.
 * targetSeconds is optional; without it, time is ignored.
 */
export function calculatePerformanceScore({
  wrongCount = 0,
  hintsUsed = 0,
  timeSpent = 0,
  targetSeconds,
} = {}) {
  if (hintsUsed > 0 || wrongCount > 2) return SCORES.struggled;
  if (wrongCount > 0) return SCORES.minor;
  if (targetSeconds && timeSpent > targetSeconds) return SCORES.minor;
  return SCORES.clean;
}

/** New rating after one task. */
export function updateUserElo(userElo, taskRating, score, k = K_FACTOR) {
  const s = Math.min(1, Math.max(0, score));
  return Math.round(userElo + k * (s - calculateExpectedScore(userElo, taskRating)));
}

/** Rating band: below 950 easy, 950..1149 medium, 1150 and up hard. */
export function getDifficultyTier(elo) {
  if (elo < 950) return 'easy';
  if (elo < 1150) return 'medium';
  return 'hard';
}

/**
 * Choose the next variant. Order of precedence:
 *   1. A struggle on the last task always gives a booster.
 *   2. A clean run steps up one tier from the child's band.
 *   3. Otherwise the rating band decides.
 */
export function determineNextTaskVariant({ elo, lastScore, recentScores = [] }) {
  if (lastScore <= SCORES.struggled) {
    const lastTwo = recentScores.slice(-2); // should include lastScore
    return {
      tier: 'easy',
      reason: 'practice',
      label: '💡 Practice Mode',
      showHints: true,
      suggestBuddy: lastTwo.length === 2 && lastTwo.every((s) => s <= SCORES.struggled),
    };
  }

  const band = TIERS.indexOf(getDifficultyTier(elo));
  const step = lastScore >= SCORES.clean ? 1 : 0;
  const tier = TIERS[Math.min(band + step, TIERS.length - 1)];

  const labels = {
    easy: '💡 Practice Mode',
    medium: '🚀 Next Mission',
    hard: '⭐ Adaptive Boost: Leveled Up!',
  };

  return {
    tier,
    reason: tier === 'hard' ? 'challenge' : tier === 'easy' ? 'practice' : 'steady',
    label: labels[tier],
    showHints: tier === 'easy',
    suggestBuddy: false,
  };
}

/** Kid-facing badge. */
export function getBadge(elo) {
  if (elo >= 1200) return 'Logic Master';
  if (elo >= 1050) return 'Smart Thinker';
  return 'Explorer';
}

export function createRatings() {
  return {
    visualElo: BASELINE_ELO,
    logicElo: BASELINE_ELO,
    overallElo: BASELINE_ELO,
    recentScores: { visual: [], logic: [] },
  };
}

/** Apply one finished task. skill is 'visual' or 'logic'. Does not mutate input. */
export function applyTaskResult(ratings, { skill, difficultyRating, performanceScore }) {
  if (skill !== 'visual' && skill !== 'logic') {
    throw new Error(`Unknown skill: ${skill}`);
  }
  const key = `${skill}Elo`;
  const newElo = updateUserElo(ratings[key], difficultyRating, performanceScore);
  const recent = [...ratings.recentScores[skill], performanceScore].slice(-5);

  const next = {
    ...ratings,
    [key]: newElo,
    recentScores: { ...ratings.recentScores, [skill]: recent },
  };
  next.overallElo = Math.round((next.visualElo + next.logicElo) / 2);

  return {
    ratings: next,
    delta: newElo - ratings[key],
    nextVariant: determineNextTaskVariant({
      elo: newElo,
      lastScore: performanceScore,
      recentScores: recent,
    }),
  };
}

export function loadRatings(userId = 'guest') {
  const fresh = createRatings();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + userId));
    if (!saved) return fresh;
    return {
      ...fresh,
      ...saved,
      recentScores: { ...fresh.recentScores, ...saved.recentScores },
    };
  } catch {
    return fresh;
  }
}

export function saveRatings(ratings, userId = 'guest', stamp = true) {
  const out = stamp ? { ...ratings, updatedAt: Date.now() } : ratings;
  try {
    localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify(out));
  } catch {
    // Storage blocked or full: keep playing with in-memory ratings.
  }
  return out;
}
