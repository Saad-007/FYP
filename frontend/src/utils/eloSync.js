// src/utils/eloSync.js
// Keeps the child's ELO rating in Supabase (table: kid_ratings) so it follows them across devices.
// Local storage stays the fast copy; the newer of local/cloud wins.
import { supabase } from '../lib/supabase'
import { loadRatings, saveRatings } from './eloEngine'

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])

export async function pullRatings(userId) {
  const { data, error } = await supabase.from('kid_ratings').select('*').eq('user_id', userId).maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    visualElo: data.visual_elo, logicElo: data.logic_elo, overallElo: data.overall_elo,
    recentScores: { visual: [], logic: [], ...(data.recent_scores || {}) },
    updatedAt: Number(data.updated_ms) || 0,
  }
}

export async function pushRatings(userId, ratings) {
  try {
    const { error } = await supabase.from('kid_ratings').upsert({
      user_id: userId,
      visual_elo: ratings.visualElo, logic_elo: ratings.logicElo, overall_elo: ratings.overallElo,
      recent_scores: ratings.recentScores,
      updated_ms: ratings.updatedAt || Date.now(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    if (error) throw error
  } catch (e) {
    console.warn('Could not save rating to the cloud:', e?.message || e) // child keeps playing; next task retries
  }
}

/** Newer copy wins. Returns the ratings the app should use. Never throws. */
export async function syncRatingsFromCloud(userId, timeoutMs = 2500) {
  const local = loadRatings(userId)
  try {
    const remote = await withTimeout(pullRatings(userId), timeoutMs)
    if (remote && remote.updatedAt > (local.updatedAt || 0)) {
      saveRatings(remote, userId, false) // keep the cloud timestamp
      return remote
    }
    if (local.updatedAt && (!remote || local.updatedAt > remote.updatedAt)) pushRatings(userId, local)
  } catch (e) {
    console.warn('Rating sync skipped:', e?.message || e)
  }
  return local
}
