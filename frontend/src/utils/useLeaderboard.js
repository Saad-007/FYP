// src/utils/useLeaderboard.js
// Weekly leaderboard: saves this child's weekly XP + Brain Power, and reads the ranks.
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { loadRatings } from './eloEngine'

const TOP_N = 20

/** Monday of the current week (UTC) as YYYY-MM-DD. */
export function currentWeekStart(d = new Date()) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7))
  return x.toISOString().slice(0, 10)
}

// XP earned since Monday = total XP now minus total XP when the week started.
function weeklyXp(userId, totalXp, weekStart) {
  const key = `eduai_week_${userId}`
  let base = null
  try { base = JSON.parse(localStorage.getItem(key)) } catch { /* ignore */ }
  if (!base || base.weekStart !== weekStart || base.startXp > totalXp) {
    base = { weekStart, startXp: totalXp }
    try { localStorage.setItem(key, JSON.stringify(base)) } catch { /* ignore */ }
  }
  return Math.max(0, totalXp - base.startXp)
}

export function useLeaderboard({ userId, username, xp, enabled }) {
  const [state, setState] = useState({ rows: [], total: 0, myRank: null, loading: true, error: null })
  const busy = useRef(false)
  const weekStart = currentWeekStart()

  const refresh = useCallback(async () => {
    if (!enabled || !userId || busy.current) return
    busy.current = true
    try {
      const xpWeek = weeklyXp(userId, xp, weekStart)
      const brain = loadRatings(userId).overallElo

      const up = await supabase.from('weekly_scores').upsert(
        { user_id: userId, week_start: weekStart, username: username || 'Explorer', xp_week: xpWeek, brain_power: brain, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,week_start' })
      if (up.error) throw up.error

      const [top, all, ahead] = await Promise.all([
        supabase.from('weekly_scores').select('user_id,username,xp_week,brain_power').eq('week_start', weekStart)
          .order('xp_week', { ascending: false }).order('brain_power', { ascending: false }).limit(TOP_N),
        supabase.from('weekly_scores').select('user_id', { count: 'exact', head: true }).eq('week_start', weekStart),
        supabase.from('weekly_scores').select('user_id', { count: 'exact', head: true }).eq('week_start', weekStart)
          // same order as the list: more XP first, then higher Brain Power
          .or(`xp_week.gt.${xpWeek},and(xp_week.eq.${xpWeek},brain_power.gt.${brain})`),
      ])
      const err = top.error || all.error || ahead.error
      if (err) throw err

      setState({ rows: top.data || [], total: all.count || 0, myRank: (ahead.count || 0) + 1, myXp: xpWeek, myBrain: brain, loading: false, error: null })
    } catch (e) {
      console.warn('Leaderboard unavailable:', e?.message || e)
      setState(s => ({ ...s, loading: false, error: e?.message || 'error' }))
    } finally {
      busy.current = false
    }
  }, [enabled, userId, username, xp, weekStart])

  useEffect(() => { refresh() }, [refresh])

  return { ...state, weekStart, refresh }
}
