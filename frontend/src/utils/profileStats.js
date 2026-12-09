// src/utils/profileStats.js — everything the Profile page shows, computed from real data.
import { supabase } from '../lib/supabase'
import { ZONES_LIST, zoneComplete, XP_PER_LEVEL } from '../data/kids/zoneData'
import { getBadge } from './eloEngine'
import { syncRatingsFromCloud } from './eloSync'
import { syncProgressFromCloud, fetchEvents, localDate } from './progressSync'

const DAY = 864e5
const clamp = (n) => Math.max(0, Math.min(100, n))
/** Rating 900 -> 0%, 1300 -> 100% (a new child at 1000 starts around 25%). */
export const eloToPercent = (elo) => clamp(Math.round(((elo - 900) / 400) * 100))

export function timeAgo(iso, now = Date.now()) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000))
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`
  const d = Math.round(h / 24)
  return `${d} day${d > 1 ? 's' : ''} ago`
}

export function computeStats({ progress, shop, ratings, events, now = Date.now() }) {
  const completedTasks = progress.completedTasks || []
  const zonesDone = ZONES_LIST.filter(z => zoneComplete(z.id, completedTasks)).length
  const xp = progress.xp || 0
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const streak = progress.streak || 0

  // last 7 days (oldest -> today) and the 7 days before
  const dayXp = {}
  for (const e of events) { const k = localDate(Date.parse(e.created_at)); dayXp[k] = (dayXp[k] || 0) + (e.xp || 0) }
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const t = now - (6 - i) * DAY
    return { day: new Date(t).toLocaleDateString('en-US', { weekday: 'short' }), xp: dayXp[localDate(t)] || 0 }
  })
  const thisWeek = weekly.reduce((s, d) => s + d.xp, 0)
  const prevWeek = Array.from({ length: 7 }, (_, i) => dayXp[localDate(now - (7 + i) * DAY)] || 0).reduce((a, b) => a + b, 0)
  const weekChange = prevWeek > 0 ? Math.round(((thisWeek - prevWeek) / prevWeek) * 100) : null

  const recent = events.slice(0, 3).map((e, i) => {
    const z = ZONES_LIST.find(z => z.id === e.zone_id)
    return { id: i, title: `${z?.label || e.zone_id} · ${e.task_type === 'visual' ? 'Visual Task' : 'Logic Task'}`, zone: z ? `Zone ${z.order}` : 'Zone', time: timeAgo(e.created_at, now), xp: e.xp || 0 }
  })

  const elo = ratings.overallElo
  const B = (title, iconKey, color, bg, earned) => ({ title, iconKey, color, bg, earned })
  const badges = [
    B('Novice',        'sparkles', '#FBBF24', '#FFFBEB', completedTasks.length >= 1),
    B('Explorer',      'rocket',   '#3B82F6', '#EFF6FF', zonesDone >= 1),
    B('Guardian',      'shield',   '#10B981', '#ECFDF5', zonesDone >= 3),
    B('Master',        'award',    '#EC4899', '#FDF2F8', zonesDone >= 6),
    B('Genius',        'brain',    '#8B5CF6', '#F5F3FF', zonesDone >= 12),
    B('Legend',        'trophy',   '#F43F5E', '#FFF1F2', zonesDone >= 24),
    B('On Fire',       'flame',    '#F97316', '#FFF7ED', streak >= 3),
    B('Week Warrior',  'zap',      '#EAB308', '#FEFCE8', streak >= 7),
    B('Smart Thinker', 'activity', '#06B6D4', '#ECFEFF', elo >= 1050),
    B('Logic Master',  'target',   '#16A34A', '#F0FDF4', elo >= 1200),
    B('Level 5',       'star',     '#D97706', '#FFFBEB', level >= 5),
    B('Collector',     'diamond',  '#7C3AED', '#F5F3FF', (shop.ownedItems || []).length >= 1),
  ]

  return {
    xp, level, streak, gems: shop.gems ?? 0, activeFrame: shop.activeFrame || null, completedTasks, zonesDone,
    weekly, weekChange, recent, badges,
    skills: { logic: eloToPercent(ratings.logicElo), visual: eloToPercent(ratings.visualElo), zones: Math.round((zonesDone / ZONES_LIST.length) * 100) },
    brain: { elo, badge: getBadge(elo) },
  }
}

/** Loads real data (merging cloud + local) so the page works after a refresh or on a new device. */
export async function loadProfileData(routeState) {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) return { noUser: true }
  const [profile, synced, ratings, events] = await Promise.all([
    routeState?.profile ? routeState.profile : supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(r => r.data).catch(() => null),
    syncProgressFromCloud(user.id),
    syncRatingsFromCloud(user.id),
    fetchEvents(user.id, 14),
  ])
  return { user, profile, ...computeStats({ progress: synced.progress, shop: synced.shop, ratings, events }) }
}
