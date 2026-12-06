import { supabase } from "../config/supabase.js";
import {
  calculateEloUpdate,
  computePerformanceScore,
  getEloTier,
  selectNextAdaptiveTask,
} from "./eloService.js";

async function fetchCurrentUserStats(userId) {
  // 1. Pehle profiles check karein
  const { data: profile } = await supabase
    .from("profiles")
    .select("elo_rating, xp, level, completed_tasks_count")
    .eq("id", userId)
    .maybeSingle();

  if (profile) {
    return {
      elo: profile.elo_rating ?? 850,
      xp: profile.xp ?? 0,
      level: profile.level ?? 1,
      completedCount: profile.completed_tasks_count ?? 0,
    };
  }

  // 2. Fallback: agar profiles par RLS ho ya row missing ho, pro_progress + elo_history se uthayein
  const [{ data: prog }, { count: doneCount }] = await Promise.all([
    supabase
      .from("pro_progress")
      .select("elo_rating, total_xp, level")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("user_task_progress")
      .select("task_id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("passed", true),
  ]);

  return {
    elo: prog?.elo_rating ?? 850,
    xp: prog?.total_xp ?? 0,
    level: prog?.level ?? 1,
    completedCount: doneCount ?? 0,
  };
}

export async function processTaskElo({
  userId,
  taskId,
  track, // 'pro' | 'kids'
  taskElo = 850,
  passed = false,
  hintsUsed = 0,
  ranWithoutCrash = false,
  executionMs = 0,
}) {
  // 1. Current stats fetch karein (never crashes on RLS)
  const current = await fetchCurrentUserStats(userId);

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
    return {
      alreadyCompleted: true,
      previousElo: current.elo,
      newElo: current.elo,
      delta: 0,
      xpEarned: 0,
      newXp: current.xp,
      newLevel: current.level,
      tier: getEloTier(current.elo),
      score,
    };
  }

  // 4. Exact Elo & XP calculate karein
  const eloResult = calculateEloUpdate({
    userElo: current.elo,
    taskElo: Number(taskElo),
    score,
    completedTasksCount: current.completedCount,
  });

  const newXp = current.xp + eloResult.xpEarned;
  const newLevel = Math.floor(newXp / 250) + 1;
  const newCompletedCount = current.completedCount + (passed ? 1 : 0);

  // 5. Tables update karein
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
  const [current, histRes, progRes] = await Promise.all([
    fetchCurrentUserStats(userId),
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

  return {
    elo: current.elo,
    tier: getEloTier(current.elo),
    xp: current.xp,
    level: current.level,
    completedTasksCount: current.completedCount,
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