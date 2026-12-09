import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Zap, Star, CheckCircle2, Flame, Play, Clock, Briefcase, Database, Cpu, Brain } from 'lucide-react'
import { ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { useTheme } from '../data/ThemeContext'
import { CAREER_TRACKS, MODULES_DATA, PROJECTS, TYPE_CFG } from '../data/constants'
import { StatCard, SectionHeader, Badge, ProgressBar, Divider, ModuleRow } from '../components/UI'
import { supabase } from '../../../lib/supabase'

const TRACK_ICON = { Database, Cpu, Brain }

const SKILL_TASK_MAP = {
  Python:        ['ds_1', 'ds_2', 'ds_4', 'ds_6', 'ds_9'],
  Statistics:    ['ds_3', 'ds_5', 'ds_10'],
  'Data Cleaning': ['ds_2', 'ds_4', 'ml_103', 'ml_108'],
  'ML Theory':   ['ds_5', 'ds_7', 'ds_8', 'ml_104', 'ml_105', 'ml_106', 'ml_107'],
  Algorithms:    ['ds_8', 'ds_9', 'ml_102', 'ml_109', 'ml_110', 'ai_202', 'ai_208'],
  'Deep Learning': ['ml_101', 'ai_201', 'ai_203', 'ai_204', 'ai_205', 'ai_206', 'ai_207', 'ai_209', 'ai_210'],
}

function getTierFromElo(elo) {
  if (elo < 950) return 'Explorer'
  if (elo < 1150) return 'Builder'
  if (elo < 1400) return 'Practitioner'
  if (elo < 1600) return 'Specialist'
  return 'AI Master'
}

function useBreakpoint() {
  const [bp, setBp] = useState(() => window.innerWidth)
  useEffect(() => {
    const h = () => setBp(window.innerWidth)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return { isMobile: bp < 640, isTablet: bp >= 640 && bp < 1024, isDesktop: bp >= 1024 }
}

export default function Overview({ track, profile, xp, streak, level, onOpenWorkspace, onOpenTheory }) {
  const { C } = useTheme()
  const { isMobile, isTablet, isDesktop } = useBreakpoint()

  const [completedIds, setCompletedIds] = useState([])
  const [historyRows, setHistoryRows] = useState([])
  const [liveStats, setLiveStats] = useState({
    xp: xp ?? 0,
    level: level ?? 1,
    streak: streak ?? 1,
    elo: 850,
  })

  const fetchOverviewData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) return

    const [{ data: prog }, { data: taskRows }, { data: histRows }] = await Promise.all([
      supabase
        .from('pro_progress')
        .select('elo_rating, total_xp, level, streak')
        .eq('user_id', session.user.id)
        .maybeSingle(),
      supabase
        .from('user_task_progress')
        .select('task_id')
        .eq('user_id', session.user.id)
        .eq('passed', true),
      supabase
        .from('elo_history')
        .select('xp_earned, recorded_at')
        .eq('user_id', session.user.id)
        .order('recorded_at', { ascending: true }),
    ])

    const dbXp = prog?.total_xp ?? 0
    setLiveStats({
      xp: dbXp,
      level: prog?.level ?? (Math.floor(dbXp / 250) + 1),
      streak: prog?.streak ?? streak ?? 1,
      elo: prog?.elo_rating ?? 850,
    })
    setCompletedIds((taskRows || []).map(r => String(r.task_id)))
    setHistoryRows(histRows || [])
  }, [streak])

  useEffect(() => {
    fetchOverviewData()
    const onUpdate = () => fetchOverviewData()
    window.addEventListener('eduai-elo-updated', onUpdate)
    window.addEventListener('focus', onUpdate)
    return () => {
      window.removeEventListener('eduai-elo-updated', onUpdate)
      window.removeEventListener('focus', onUpdate)
    }
  }, [fetchOverviewData])

  const completedSet = useMemo(() => new Set(completedIds), [completedIds])

  const rawModules = MODULES_DATA[track.id] || MODULES_DATA.data_scientist
  const modules = useMemo(
    () =>
      rawModules.map(m => ({
        ...m,
        status: completedSet.has(String(m.taskId)) || completedSet.has(String(m.id)) ? 'done' : 'active',
      })),
    [rawModules, completedSet]
  )

  const done = modules.filter(m => m.status === 'done').length
  const trackProgress = modules.length > 0 ? Math.round((done / modules.length) * 100) : 0

  // Pick next incomplete module closest to user's live Elo inside current track
  const active = useMemo(() => {
    const remaining = modules.filter(m => m.status !== 'done')
    if (remaining.length === 0) return null
    return [...remaining].sort(
      (a, b) => Math.abs((a.task_elo || 850) - liveStats.elo) - Math.abs((b.task_elo || 850) - liveStats.elo)
    )[0]
  }, [modules, liveStats.elo])

  // Real Skill Proficiency derived from completed labs
  const liveSkillData = useMemo(() => {
    return Object.entries(SKILL_TASK_MAP).map(([skill, ids]) => {
      const hit = ids.filter(id => completedSet.has(id)).length
      return { skill, A: Math.round((hit / ids.length) * 100) }
    })
  }, [completedSet])

  // Real Weekly XP Activity derived from elo_history (last 7 days)
  const liveActivityData = useMemo(() => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const buckets = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      buckets.push({ key, day: dayNames[d.getDay()], xp: 0 })
    }
    const map = Object.fromEntries(buckets.map(b => [b.key, b]))
    for (const row of historyRows) {
      if (!row.recorded_at) continue
      const key = String(row.recorded_at).slice(0, 10)
      if (map[key]) map[key].xp += Number(row.xp_earned || 0)
    }
    return buckets.map(({ day, xp: dayXp }) => ({ day, xp: dayXp }))
  }, [historyRows])

  const tier = getTierFromElo(liveStats.elo)
  // minmax(0, 1fr): a wide chart or long text can never stretch the column past the screen
  const statCols = 'repeat(auto-fit, minmax(min(100%, 136px), 1fr))'
  const mainCols = isDesktop ? 'minmax(0, 1fr) 320px' : 'minmax(0, 1fr)'
  const sideCols = isTablet ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)'

  return (
    <div style={{ maxWidth: 1160, width: '100%', minWidth: 0, margin: '0 auto' }}>
      {/* Heading */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 'clamp(17px, 3vw, 20px)', fontWeight: 700, color: C.text, letterSpacing: '-0.03em', marginBottom: 3, overflowWrap: 'anywhere' }}>
          Welcome back, {profile?.username || 'Developer'}
        </h1>
        <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
          {track.title} · {done} of {modules.length} modules complete · {trackProgress}% through the track · Elo {liveStats.elo} ({tier})
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: statCols, gap: 10, marginBottom: 20 }}>
        <StatCard label="Total XP"      value={liveStats.xp.toLocaleString()} sub={`${tier} · ${liveStats.elo} Elo`} Icon={Zap}          accent={C.amber}  delay={0}    />
        <StatCard label="Level"         value={`Lvl ${liveStats.level}`}      sub={track.title}                      Icon={Star}         accent={C.accent} delay={0.05} />
        <StatCard label="Modules Done"  value={`${done}/${modules.length}`}   sub={`${trackProgress}% done`}         Icon={CheckCircle2} accent={C.green}  delay={0.1}  />
        <StatCard label="Streak"        value={`${liveStats.streak}d`}        sub="Keep it going"                    Icon={Flame}        accent={C.red}    delay={0.15} />
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: mainCols, gap: 16 }}>

        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>

          {/* Adaptive Recommended Hero */}
          {active && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: C.raised, border: `1px solid ${C.borderL}`, borderRadius: 14, padding: isMobile ? '16px' : '20px 22px', display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', gap: 16, flexDirection: isMobile ? 'column' : 'row' }}
            >
              <div style={{ flex: 1, minWidth: 0, width: isMobile ? '100%' : 'auto' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: C.accent, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>
                  Adaptive Next Lab · Matched to Elo {liveStats.elo}
                </div>
                <div style={{ fontSize: isMobile ? 15 : 17, fontWeight: 700, color: C.text, marginBottom: 10, overflowWrap: 'anywhere' }}>{active.title}</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {active.dur}</span>
                  <span style={{ fontSize: 12, color: C.amber, display: 'flex', alignItems: 'center', gap: 4 }}><Zap size={12} /> Elo {active.task_elo}</span>
                  <Badge label={TYPE_CFG[active.type].label} color={TYPE_CFG[active.type].color} bg={TYPE_CFG[active.type].bg} />
                </div>
              </div>

              <button
                onClick={() => active.type === 'theory' ? onOpenTheory(active) : onOpenWorkspace(active.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 7, background: C.text, color: C.bg, padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap', alignSelf: isMobile ? 'stretch' : 'auto', justifyContent: 'center', minHeight: 44 }}
              >
                <Play size={13} fill={C.bg} /> {active.type === 'theory' ? 'Start Theory' : 'Start Coding'}
              </button>
            </motion.div>
          )}

          {/* Module list */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '13px 16px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 1 }}>Learning Path</div>
                <div style={{ fontSize: 11, color: C.muted }}>{done} done · {modules.length - done} remaining</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 70 }}><ProgressBar value={trackProgress} color={track.accent} height={4} /></div>
                <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{trackProgress}%</span>
              </div>
            </div>
            <div style={{ padding: '6px', maxHeight: isMobile ? 300 : 400, overflowY: 'auto' }}>
              {modules.map((m, i) => (
                <ModuleRow
                  key={m.id}
                  mod={m}
                  index={i}
                  onStartWorkspace={() => onOpenWorkspace(m.id)}
                  onStartTheory={() => onOpenTheory(m)}
                />
              ))}
            </div>
          </div>

          {/* Projects */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14 }}>
            <div style={{ padding: '14px 16px 0' }}>
              <SectionHeader title="Recommended Projects" sub="Real-world builds to cement your skills" action="View all" />
            </div>
            <div style={{ padding: '0 10px 10px' }}>
              {PROJECTS.map((proj, i) => (
                <motion.div key={proj.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                  style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', gap: 12, padding: '10px 8px', borderRadius: 10, marginBottom: 2, flexWrap: isMobile ? 'wrap' : 'nowrap', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = C.raised}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: `${proj.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Briefcase size={15} color={proj.accent} />
                  </div>
                  <div style={{ flex: 1, minWidth: isMobile ? 'calc(100% - 52px)' : 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 4, overflowWrap: 'anywhere' }}>{proj.title}</div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {proj.tech.map(t => <span key={t} style={{ fontSize: 10, color: C.muted, background: C.raised, border: `1px solid ${C.border}`, padding: '2px 6px', borderRadius: 4 }}>{t}</span>)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: isMobile ? 48 : 0 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.amber }}>+{proj.xp.toLocaleString()} XP</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{proj.dur}</div>
                    </div>
                    <button onClick={() => onOpenWorkspace('free-sandbox')}
                      style={{ background: C.raised, border: `1px solid ${C.border}`, color: C.textSub, padding: '8px 14px', minHeight: 36, borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.12s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = C.accent; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = C.accent }}
                      onMouseLeave={e => { e.currentTarget.style.background = C.raised; e.currentTarget.style.color = C.textSub; e.currentTarget.style.borderColor = C.border }}
                    >Start</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: 'grid', gridTemplateColumns: sideCols, gap: 14, alignContent: 'start', minWidth: 0 }}>

          {/* Live Skill Radar */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px', minWidth: 0 }}>
            <SectionHeader title="Skill Proficiency" sub="Computed live from passed labs" />
            <ResponsiveContainer width="100%" height={190}>
              <RadarChart data={liveSkillData} outerRadius={isMobile ? '58%' : '70%'} margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
                <PolarGrid stroke={C.border} />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: isMobile ? 9 : 10, fill: C.muted }} />
                <Radar dataKey="A" stroke={C.accent} fill={C.accent} fillOpacity={0.15} strokeWidth={1.5} dot={false} />
              </RadarChart>
            </ResponsiveContainer>
            <Divider my={10} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 12px' }}>
              {liveSkillData.map(s => (
                <div key={s.skill}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 11, color: C.muted, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.skill}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.textSub }}>{s.A}%</span>
                  </div>
                  <ProgressBar value={s.A} color={C.accent} height={3} />
                </div>
              ))}
            </div>
          </div>

          {/* Live Weekly Activity */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px', minWidth: 0 }}>
            <SectionHeader title="Weekly Activity" sub="Live XP earned (last 7 days)" />
            <ResponsiveContainer width="100%" height={110}>
              <AreaChart data={liveActivityData} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={C.accent} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={C.accent} stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke={C.border} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: C.muted }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: C.raised, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 11, color: C.text }} />
                <Area type="monotone" dataKey="xp" stroke={C.accent} strokeWidth={1.5} fill="url(#ag)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* All tracks (Live Progress) */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px', minWidth: 0, gridColumn: isTablet ? '1 / -1' : 'auto' }}>
            <SectionHeader title="All Tracks" sub="30 Auto-Graded Labs" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {CAREER_TRACKS.map(t => {
                const TIcon = TRACK_ICON[t.iconName]
                const isActive = t.id === track.id
                const tMods = MODULES_DATA[t.id] || []
                const tDone = tMods.filter(m => completedSet.has(String(m.taskId)) || completedSet.has(String(m.id))).length
                const tPct = tMods.length > 0 ? Math.round((tDone / tMods.length) * 100) : 0
                return (
                  <div key={t.id}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2px 8px', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        {TIcon && <TIcon size={13} color={t.accent} />}
                        <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? C.text : C.muted }}>{t.title}</span>
                        {isActive && <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.accent }} />}
                      </div>
                      <span style={{ fontSize: 11, color: C.muted }}>{tDone}/{tMods.length} ({tPct}%)</span>
                    </div>
                    <ProgressBar value={tPct} color={t.accent} height={3} />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}