// src/utils/progressSync.js
// Child progress lives in localStorage (fast) AND Supabase (kid_progress, task_events).
// On load we merge both: nothing earned on either side is lost.
import { supabase } from '../lib/supabase'
import { XP_MAP, XP_PER_LEVEL } from '../data/kids/zoneData'

const pKey = (id) => `eduai_progress_${id}`
const sKey = (id) => `eduai_shop_${id}`
const eKey = (id) => `eduai_events_${id}`

const read = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb } catch { return fb } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full/blocked */ } }
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])
export const localDate = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA') // YYYY-MM-DD, device time

export const readProgress = (id) => ({ xp: 0, level: 1, completedTasks: [], streak: 0, lastActive: null, ...read(pKey(id), {}) })
export const readShop = (id) => ({ gems: 250, ownedItems: [], activeFrame: null, activeTheme: null, updatedAt: 0, ...read(sKey(id), {}) })

const taskXp = (tasks) => tasks.reduce((s, t) => s + (XP_MAP[String(t).split('_').pop()] || 0), 0)

/** Union of finished tasks; XP never goes down; streak comes from whichever side was active last. */
export function mergeProgress(l, r) {
  if (!r) return l
  const completedTasks = [...new Set([...(l.completedTasks || []), ...(r.completedTasks || [])])]
  const xp = Math.max(l.xp || 0, r.xp || 0, taskXp(completedTasks))
  const last = (l.lastActive || '') >= (r.lastActive || '') ? l : r
  return { ...l, xp, level: Math.floor(xp / XP_PER_LEVEL) + 1, completedTasks, streak: last.streak || 0, lastActive: last.lastActive || null }
}
/** Shop (gems can be spent) -> the newer copy wins. */
export const mergeShop = (l, r) => (!r ? l : (r.updatedAt || 0) > (l.updatedAt || 0) ? r : l)

export async function pullProgress(userId) {
  const { data, error } = await supabase.from('kid_progress').select('*').eq('user_id', userId).maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    progress: { xp: data.xp, level: data.level, completedTasks: data.completed_tasks || [], streak: data.streak || 0, lastActive: data.last_active || null },
    shop: { gems: data.gems, ownedItems: data.owned_items || [], activeFrame: data.active_frame || null, activeTheme: data.active_theme || null, updatedAt: Number(data.shop_updated_ms) || 0 },
  }
}

export async function pushProgress(userId) {
  const p = readProgress(userId), s = readShop(userId)
  try {
    const { error } = await supabase.from('kid_progress').upsert({
      user_id: userId, xp: p.xp, level: p.level, completed_tasks: p.completedTasks, streak: p.streak || 0, last_active: p.lastActive || null,
      gems: s.gems, owned_items: s.ownedItems, active_frame: s.activeFrame, active_theme: s.activeTheme, shop_updated_ms: s.updatedAt || 0,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    if (error) throw error
  } catch (e) {
    console.warn('Could not save progress to the cloud:', e?.message || e) // stays in localStorage; next save retries
  }
}

/** Merge cloud + local, store the result locally, push back if the cloud is behind. Never throws. */
export async function syncProgressFromCloud(userId, timeoutMs = 2500) {
  const lp = readProgress(userId), ls = readShop(userId)
  try {
    const remote = await withTimeout(pullProgress(userId), timeoutMs)
    const p = mergeProgress(lp, remote?.progress), s = mergeShop(ls, remote?.shop)
    if (JSON.stringify(p) !== JSON.stringify(lp)) write(pKey(userId), p)
    if (s !== ls) write(sKey(userId), s)
    const cloudBehind = remote
      ? p.xp !== remote.progress.xp || p.completedTasks.length !== remote.progress.completedTasks.length || p.lastActive !== remote.progress.lastActive || s.updatedAt !== remote.shop.updatedAt
      : p.xp > 0 || p.completedTasks.length > 0
    if (cloudBehind) pushProgress(userId)
    return { progress: p, shop: s }
  } catch (e) {
    console.warn('Progress sync skipped:', e?.message || e)
    return { progress: lp, shop: ls }
  }
}

/** Day streak: +1 if the last active day was yesterday, 1 if it was longer ago. Call once per dashboard visit. */
export function touchStreak(userId) {
  const p = readProgress(userId)
  const today = localDate()
  if (p.lastActive === today && p.streak > 0) return p.streak
  const streak = p.lastActive === localDate(Date.now() - 864e5) ? (p.streak || 0) + 1 : 1
  write(pKey(userId), { ...p, streak, lastActive: today })
  pushProgress(userId)
  return streak
}

/** One row per finished task (local copy + cloud). Duplicates are ignored by the cloud. */
export function logTaskEvent(userId, e) {
  const ev = { ...e, created_at: new Date().toISOString() }
  const list = read(eKey(userId), [])
  if (!list.some(x => x.zone_id === ev.zone_id && x.task_type === ev.task_type)) write(eKey(userId), [...list, ev].slice(-300))
  Promise.resolve(supabase.from('task_events').upsert({ user_id: userId, ...ev }, { onConflict: 'user_id,zone_id,task_type', ignoreDuplicates: true }))
    .then(r => r?.error && console.warn('Could not save task history:', r.error.message))
    .catch(err => console.warn('Could not save task history:', err?.message || err))
}

/** Last `days` days of events, newest first (cloud + local, one per task). */
export async function fetchEvents(userId, days = 14) {
  const since = new Date(Date.now() - days * 864e5).toISOString()
  const local = read(eKey(userId), []).filter(e => e.created_at >= since)
  let cloud = []
  try {
    const { data, error } = await withTimeout(
      supabase.from('task_events').select('zone_id,task_type,tier,xp,score,created_at').eq('user_id', userId).gte('created_at', since).order('created_at', { ascending: false }).limit(200), 2500)
    if (error) throw error
    cloud = data || []
  } catch (e) { console.warn('History from cloud unavailable:', e?.message || e) }
  const seen = new Set(), out = []
  for (const e of [...cloud, ...local]) { const k = `${e.zone_id}_${e.task_type}`; if (!seen.has(k)) { seen.add(k); out.push(e) } }
  return out.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
}
