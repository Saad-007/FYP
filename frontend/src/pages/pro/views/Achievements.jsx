import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Zap, Flame, Lock, CheckCircle2, Star, Clock, Users, Brain } from 'lucide-react'
import { useTheme } from '../data/ThemeContext'
import { ACHIEVEMENTS_DATA } from '../data/constants'
import { StatCard, Spinner } from '../components/UI'
import { supabase } from '../../../lib/supabase'

const ICON_MAP = { CheckCircle2, Zap, Star, Clock, Users, Brain, Lock }

// Grids adapt to the space they get (1 column on phones, 2-3 on tablets and desktops), so no resize listener is needed
const CARD_GRID  = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 10 }
const STAT_GRID  = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 10, marginBottom: 24 }

function AchievementCard({ achievement, index }) {
  const { C } = useTheme()
  const Icon = ICON_MAP[achievement.iconName] || Zap
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.26 }}
      style={{ background: C.surface, border: `1px solid ${achievement.done ? C.borderL : C.border}`, borderRadius: 12, padding: '15px', opacity: achievement.done ? 1 : 0.45 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, flexShrink: 0, background: achievement.done ? `${achievement.accent}20` : C.raised, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {achievement.done ? <Icon size={17} color={achievement.accent} /> : <Lock size={15} color={C.faint} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: achievement.done ? C.text : C.textSub, marginBottom: 3, overflowWrap: 'anywhere' }}>{achievement.title}</div>
          <div style={{ fontSize: 11, color: C.muted, marginBottom: 9, lineHeight: 1.5, overflowWrap: 'anywhere' }}>{achievement.desc}</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: C.amber, display: 'flex', alignItems: 'center', gap: 3 }}><Zap size={10} />+{achievement.xp} XP</span>
            {achievement.done
              ? <span style={{ fontSize: 10, fontWeight: 600, color: C.green, background: `${C.green}18`, padding: '2px 7px', borderRadius: 5 }}>Earned</span>
              : <span style={{ fontSize: 10, color: C.faint }}>Locked</span>
            }
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function Achievements() {
  const { C } = useTheme()
  const [loading, setLoading] = useState(true)
  const [solvedCount, setSolvedCount] = useState(0)
  const [userLevel, setUserLevel] = useState(1)
  const [userStreak, setUserStreak] = useState(1)

  useEffect(() => {
    const fetchUserStats = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        setLoading(false)
        return
      }

      const { count } = await supabase
        .from('completed_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id)

      const { data: progress } = await supabase
        .from('pro_progress')
        .select('level, streak')
        .eq('user_id', session.user.id)
        .maybeSingle()

      setSolvedCount(count || 0)
      if (progress) {
        setUserLevel(progress.level ?? 1)
        setUserStreak(progress.streak ?? 1)
      }
      setLoading(false)
    }

    fetchUserStats()
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={24} />
      </div>
    )
  }

  const dynamicAchievements = ACHIEVEMENTS_DATA.map((ach, idx) => {
    let isDone = ach.done
    if (idx === 0 && solvedCount >= 1) isDone = true
    if (idx === 1 && solvedCount >= 3) isDone = true
    if (idx === 2 && userLevel >= 2) isDone = true
    return { ...ach, done: isDone }
  })

  const earned = dynamicAchievements.filter(a => a.done)
  const locked = dynamicAchievements.filter(a => !a.done)
  const totalXP = earned.reduce((s, a) => s + a.xp, 0)

  return (
    <div style={{ maxWidth: 900, width: '100%', margin: '0 auto', minWidth: 0 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 'clamp(17px, 3vw, 20px)', fontWeight: 700, color: C.text, letterSpacing: '-0.03em', marginBottom: 3 }}>Achievements</h1>
        <p style={{ fontSize: 12, color: C.muted }}>Earn badges by hitting milestones across all tracks</p>
      </div>

      <div style={STAT_GRID}>
        <StatCard label="Earned" value={`${earned.length} / ${dynamicAchievements.length}`} sub="All time" Icon={Trophy} accent={C.amber} delay={0} />
        <StatCard label="Achievement XP" value={totalXP.toLocaleString()} sub="From badges" Icon={Zap} accent={C.accent} delay={0.05} />
        <StatCard label="Streak" value={`${userStreak} ${userStreak === 1 ? 'day' : 'days'}`} sub={`Best: ${Math.max(userStreak, 1)} days`} Icon={Flame} accent={C.red} delay={0.1} />
      </div>

      <section style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          Earned · {earned.length}
        </div>
        <div style={CARD_GRID}>
          {earned.map((a, i) => <AchievementCard key={a.title} achievement={a} index={i} />)}
        </div>
      </section>

      <section>
        <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          Locked · {locked.length} remaining
        </div>
        <div style={CARD_GRID}>
          {locked.map((a, i) => <AchievementCard key={a.title} achievement={a} index={earned.length + i} />)}
        </div>
      </section>
    </div>
  )
}