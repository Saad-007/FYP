import { createClient } from "@supabase/supabase-js";
import {
  calculateEloUpdate,
  computePerformanceScore,
  getEloTier,
  selectNextAdaptiveTask,
} from "./eloService.js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

export async function processTaskElo({
  userId,
  taskId,
  track, // 'pro' | 'kids'
  taskElo = 1000,
  passed = false,
  hintsUsed = 0,
  ranWithoutCrash = false,
  executionMs = 0,
}) {
  // 1. Current user profile fetch karein
  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .select("elo_rating, xp, level, completed_tasks_count")
    .eq("id", userId)
    .single();

  if (profErr || !profile) {
    throw new Error(`Profile not found for user ${userId}: ${profErr?.message}`);
  }

  // 2. Existing task attempts check karein
  const { data: existing } = await supabase
    .from("user_task_progress")
    .select("attempts, passed")
    .eq("user_id", userId)
    .eq("task_id", taskId)
    .maybeSingle();

  const attempts = (existing?.attempts || 0) + 1;
  const alreadyPassed = Boolean(existing?.passed);

  const score = computePerformanceScore({
    passed,
    hintsUsed,
    attempts,
    ranWithoutCrash,
  });

  // 3. Already-passed task par duplicate Elo farm na hone dein
  if (alreadyPassed) {
    const currentElo = profile.elo_rating ?? 1000;
    return {
      alreadyCompleted: true,
      previousElo: currentElo,
      newElo: currentElo,
      delta: 0,
      xpEarned: 0,
      newXp: profile.xp ?? 0,
      newLevel: profile.level ?? 1,
      tier: getEloTier(currentElo),
      score,
    };
  }

  // 4. Exact Elo & XP calculate karein
  const eloResult = calculateEloUpdate({
    userElo: profile.elo_rating ?? 1000,
    taskElo: Number(taskElo),
    score,
    completedTasksCount: profile.completed_tasks_count ?? 0,
  });

  const newXp = (profile.xp ?? 0) + eloResult.xpEarned;
  const newLevel = Math.floor(newXp / 250) + 1;
  const newCompletedCount = (profile.completed_tasks_count ?? 0) + (passed ? 1 : 0);

  // 5. Teeno tables parallel update karein
  const [profRes, histRes, progRes] = await Promise.all([
    supabase
      .from("profiles")
      .update({
        elo_rating: eloResult.newElo,
        elo_tier: eloResult.tier,
        xp: newXp,
        level: newLevel,
        completed_tasks_count: newCompletedCount,
      })
      .eq("id", userId),

    supabase.from("elo_history").insert({
      user_id: userId,
      task_id: taskId,
      track,
      task_elo: Number(taskElo),
      score_s: score,
      expected_e: eloResult.expectedScore,
      k_factor: eloResult.kFactor,
      elo_before: eloResult.previousElo,
      elo_after: eloResult.newElo,
      delta: eloResult.delta,
      xp_earned: eloResult.xpEarned,
    }),

    supabase.from("user_task_progress").upsert({
      user_id: userId,
      task_id: taskId,
      track,
      passed,
      attempts,
      hints_used: hintsUsed,
      best_score: score,
      last_execution_ms: executionMs,
      updated_at: new Date().toISOString(),
    }),
  ]);

  if (profRes.error) console.error("Profile Elo update error:", profRes.error.message);
  if (histRes.error) console.error("Elo history insert error:", histRes.error.message);
  if (progRes.error) console.error("Task progress upsert error:", progRes.error.message);

  return {
    alreadyCompleted: false,
    score,
    newXp,
    newLevel,
    completedTasksCount: newCompletedCount,
    ...eloResult,
  };
}

export async function getUserEloDashboard(userId) {
  const [profRes, histRes, progRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("elo_rating, elo_tier, xp, level, completed_tasks_count")
      .eq("id", userId)
      .single(),
    supabase
      .from("elo_history")
      .select("task_id, track, task_elo, score_s, expected_e, k_factor, elo_before, elo_after, delta, xp_earned, recorded_at")
      .eq("user_id", userId)
      .order("recorded_at", { ascending: true }),
    supabase
      .from("user_task_progress")
      .select("task_id, track, passed, attempts, best_score, updated_at")
      .eq("user_id", userId),
  ]);

  const currentElo = profRes.data?.elo_rating ?? 1000;
  return {
    elo: currentElo,
    tier: profRes.data?.elo_tier || getEloTier(currentElo),
    xp: profRes.data?.xp ?? 0,
    level: profRes.data?.level ?? 1,
    completedTasksCount: profRes.data?.completed_tasks_count ?? 0,
    completedTaskIds: (progRes.data || []).filter((p) => p.passed).map((p) => p.task_id),
    history: histRes.data || [],
  };
}

export async function getAdaptiveRecommendation(userId, tasks = []) {
  const dashboard = await getUserEloDashboard(userId);
  const recommendedTask = selectNextAdaptiveTask(
    dashboard.elo,
    tasks,
    dashboard.completedTaskIds
  );

  return {
    currentElo: dashboard.elo,
    tier: dashboard.tier,
    targetRange: [dashboard.elo - 50, dashboard.elo + 100],
    recommendedTask,
  };
}