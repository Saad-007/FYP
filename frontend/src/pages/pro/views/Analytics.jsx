import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { useTheme } from '../data/ThemeContext'
import { supabase } from '../../../lib/supabase'
import { Spinner } from '../components/UI'
import { Trophy, Zap, Award, Flame, TrendingUp } from 'lucide-react'

function getRankFromElo(elo) {
  if (elo < 950) return 'Explorer'
  if (elo < 1150) return 'Builder'
  if (elo < 1400) return 'Practitioner'
  if (elo < 1600) return 'Specialist'
  return 'AI Master'
}

export default function Analytics() {
  const { C } = useTheme()
  const [stats, setStats] = useState({
    totalSolved: 0,
    currentStreak: 1,
    eloRating: 850,
    totalXP: 0,
    level: 1,
  })
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchAnalytics = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      setLoading(false)
      return
    }

    const [{ data: progressData }, { count: passedCount }, { data: histRows }] = await Promise.all([
      supabase
        .from('pro_progress')
        .select('*')
        .eq('user_id', session.user.id)
        .maybeSingle(),
      supabase
        .from('user_task_progress')
        .select('task_id', { count: 'exact', head: true })
        .eq('user_id', session.user.id)
        .eq('passed', true),
      supabase
        .from('elo_history')
        .select('id, task_id, task_elo, score_s, elo_before, elo_after, delta, xp_earned, recorded_at')
        .eq('user_id', session.user.id)
        .order('recorded_at', { ascending: true }),
    ])

    const xp = progressData?.total_xp ?? 0
    setStats({
      totalSolved: passedCount || 0,
      currentStreak: progressData?.streak ?? 1,
      eloRating: progressData?.elo_rating ?? 850,
      totalXP: xp,
      level: progressData?.level ?? (Math.floor(xp / 250) + 1),
    })
    setHistory(histRows || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchAnalytics()
    const onUpdate = () => fetchAnalytics()
    window.addEventListener('eduai-elo-updated', onUpdate)
    return () => window.removeEventListener('eduai-elo-updated', onUpdate)
  }, [fetchAnalytics])

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={24} />
      </div>
    )
  }

  const rankTitle = getRankFromElo(stats.eloRating)

  const chartData = [
    { label: 'Start', elo: history.length > 0 ? history[0].elo_before : 850 },
    ...history.map((h, i) => ({
      label: `#${i + 1} (${h.task_id})`,
      elo: h.elo_after,
    })),
  ]

  const recentAttempts = [...history].reverse().slice(0, 8)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 4 }}>Learning Analytics</h2>
        <p style={{ fontSize: 13, color: C.muted }}>Track your auto-graded lab mastery, adaptive Elo progression, and XP growth in real-time.</p>
      </div>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Labs Passed</span>
              <Trophy size={16} color={C.accent} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.accent }}>{stats.totalSolved} / 30</div>
          </div>
          <div style={{ fontSize: 11, color: C.green, marginTop: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <TrendingUp size={12} /> {Math.round((stats.totalSolved / 30) * 100)}% of 3-level curriculum
          </div>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Elo Rating</span>
              <Zap size={16} color="#F59E0B" />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F59E0B' }}>⚡ {stats.eloRating}</div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 12 }}>
            Tier: <span style={{ color: C.text, fontWeight: 600 }}>{rankTitle}</span>
          </div>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Total XP</span>
              <Award size={16} color={C.purple} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.purple }}>{stats.totalXP} XP</div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 12 }}>
            Current Level: <span style={{ color: C.text, fontWeight: 600 }}>Level {stats.level}</span>
          </div>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Active Streak</span>
              <Flame size={16} color={C.red} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.red }}>
              🔥 {stats.currentStreak} {stats.currentStreak === 1 ? 'Day' : 'Days'}
            </div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 12 }}>
            Consistent daily coding
          </div>
        </div>
      </div>

      {/* Live Elo Progression Graph */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: C.text, margin: 0 }}>Adaptive Elo Progression</h3>
            <p style={{ fontSize: 12, color: C.muted, margin: '3px 0 0' }}>
              Live rating trajectory from Supabase ({history.length} graded {history.length === 1 ? 'attempt' : 'attempts'})
            </p>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#F59E0B' }}>{rankTitle}</span>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="eloGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
            <YAxis domain={['dataMin - 30', 'dataMax + 30']} tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: C.raised, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12, color: C.text }} />
            <Area type="monotone" dataKey="elo" stroke="#F59E0B" strokeWidth={2} fill="url(#eloGrad)" dot={{ r: 3, fill: '#F59E0B' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Graded Attempts */}
      {recentAttempts.length > 0 && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: C.text, margin: '0 0 12px' }}>Recent Auto-Graded Attempts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentAttempts.map(row => {
              const isGain = row.delta >= 0
              return (
                <div key={row.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '10px 12px', background: C.raised, borderRadius: 8, border: `1px solid ${C.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.text, fontFamily: 'monospace' }}>{row.task_id}</span>
                    <span style={{ fontSize: 11, color: C.muted }}>Lab Elo {row.task_elo} · Score {row.score_s}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 12, color: C.muted }}>{row.elo_before} → <strong style={{ color: C.text }}>{row.elo_after}</strong></span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: isGain ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)', color: isGain ? C.green : C.red }}>
                      {isGain ? `+${row.delta}` : row.delta} Elo
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.purple }}>+{row.xp_earned} XP</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Dynamic AI Tutor Insights */}
      <div style={{ background: C.raised, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: C.text, marginBottom: 8 }}>Adaptive Engine Insights</h3>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
          {stats.totalSolved === 0
            ? `You are starting at Elo ${stats.eloRating} (${rankTitle} Tier). Launch Module 1 in the Python Docker Sandbox — passing cleanly without hints accelerates your Elo into the Builder tier (950+), while failed attempts automatically recommend foundational remedial labs.`
            : `You have passed ${stats.totalSolved} of 30 auto-graded labs at Elo ${stats.eloRating} (${rankTitle} Tier). Your adaptive Zone of Proximal Development currently targets labs between Elo ${Math.max(820, stats.eloRating - 50)} and ${stats.eloRating + 100}.`}
        </p>
      </div>
    </motion.div>
  )
}