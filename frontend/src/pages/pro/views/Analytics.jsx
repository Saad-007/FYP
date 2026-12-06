import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../data/ThemeContext'
import { supabase } from '../../../lib/supabase'
import { Spinner } from '../components/UI'
import { Trophy, Zap, Award, Flame, TrendingUp } from 'lucide-react'

function getRankFromElo(elo) {
  if (elo >= 1450) return 'AI Architect'
  if (elo >= 1250) return 'ML Practitioner'
  if (elo >= 1050) return 'Data Explorer'
  return 'Novice Coder'
}

export default function Analytics() {
  const { C } = useTheme()
  const [stats, setStats] = useState({
    totalSolved: 0,
    currentStreak: 1,
    eloRating: 1000,
    totalXP: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        setLoading(false)
        return
      }

      const { data: progressData } = await supabase
        .from('pro_progress')
        .select('*')
        .eq('user_id', session.user.id)
        .maybeSingle()

      const { count: tasksCount } = await supabase
        .from('completed_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id)

      setStats({
        totalSolved: tasksCount || 0,
        currentStreak: progressData?.streak ?? 1,
        eloRating: progressData?.elo_rating ?? 1000,
        totalXP: progressData?.total_xp ?? 0
      })
      setLoading(false)
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={24} />
      </div>
    )
  }

  const rankTitle = getRankFromElo(stats.eloRating)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 4 }}>Learning Analytics</h2>
        <p style={{ fontSize: 13, color: C.muted }}>Track your coding consistency, problem-solving progress, and Elo growth in real-time.</p>
      </div>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        
        {/* Total Solved */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Problems Solved</span>
              <Trophy size={16} color={C.accent} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.accent }}>{stats.totalSolved}</div>
          </div>
          <div style={{ fontSize: 11, color: C.green, marginTop: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <TrendingUp size={12} /> Active sandbox progress
          </div>
        </div>

        {/* Elo Rating */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Elo Rating</span>
              <Zap size={16} color="#F59E0B" />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F59E0B' }}>⚡ {stats.eloRating}</div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 12 }}>
            Competitive Rank: <span style={{ color: C.text, fontWeight: 600 }}>{rankTitle}</span>
          </div>
        </div>

        {/* Total XP */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', fontWeight: 600 }}>Total XP</span>
              <Award size={16} color={C.purple} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.purple }}>{stats.totalXP} XP</div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 12 }}>
            Level milestone progression
          </div>
        </div>

        {/* Streak */}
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

      {/* Performance Summary Banner */}
      <div style={{ background: C.raised, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: C.text, marginBottom: 8 }}>AI Tutor Insights</h3>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
          Your coding performance shows strong consistency in Python data manipulation and algorithm design inside the sandbox. Your Voice Tutor and AI review metrics indicate active debugging capabilities. Keep building practical modules to boost your Elo rating further!
        </p>
      </div>
    </motion.div>
  )
}

