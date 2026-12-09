// src/components/kids/Dashboard/LeaderboardWidget.jsx
import { motion } from 'framer-motion'
import { Trophy, ChevronRight } from 'lucide-react'

function headline(lb) {
  if (lb.loading) return { pre: 'Loading the ranks', hi: '…', post: '' }
  if (lb.error || !lb.myRank) return { pre: 'Join the', hi: 'weekly race', post: '🚀' }
  if (lb.total < 2) return { pre: "You're the", hi: 'first Explorer', post: 'this week! 🚀' }
  if (lb.myRank === 1) return { pre: "You're", hi: '#1 Explorer', post: 'this week! 🏆' }
  if (lb.total >= 5) {
    const pct = Math.max(1, Math.ceil((lb.myRank / lb.total) * 100))
    if (pct <= 50) return { pre: "You're in the", hi: `Top ${pct}%`, post: 'of Explorers! 🚀' }
  }
  return { pre: "You're", hi: `#${lb.myRank}`, post: `of ${lb.total} Explorers. Keep climbing! 🚀` }
}

export default function LeaderboardWidget({ lb, onOpen }) {
  const h = headline(lb)
  return (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 100%)', border: '2px solid #4F46E5', borderRadius: 24, padding: '16px clamp(14px,4vw,24px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, boxShadow: '0 12px 30px rgba(49, 46, 129, 0.4)', marginBottom: 32, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, background: 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, transparent 70%)', filter: 'blur(20px)', pointerEvents: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, zIndex: 1, flex: '1 1 220px', minWidth: 0 }}>
        <div style={{ background: 'linear-gradient(135deg, #FBBF24, #D97706)', padding: 12, borderRadius: 16, flexShrink: 0, boxShadow: '0 4px 12px rgba(251,191,36,0.3)' }}>
          <Trophy size={28} color="#ffffff" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontSize: 12, color: '#A5B4FC', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 }}>Weekly Leaderboard</div>
          <div data-testid="lb-headline" style={{ fontSize: 16, color: '#ffffff', fontWeight: 800, fontFamily: "'Syne', sans-serif" }}>
            {h.pre} <span style={{ color: '#FCD34D', fontWeight: 900, textShadow: '0 0 10px rgba(251,191,36,0.5)' }}>{h.hi}</span> {h.post}
          </div>
        </div>
      </div>
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onOpen}
        style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 14, padding: '10px 16px', color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, backdropFilter: 'blur(4px)', zIndex: 1, flexShrink: 0, whiteSpace: 'nowrap', minHeight: 44 }}>
        View Ranks <ChevronRight size={16} strokeWidth={3} />
      </motion.button>
    </motion.div>
  )
}