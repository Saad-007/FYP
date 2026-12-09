// src/components/kids/Dashboard/LeaderBoardModal.jsx
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trophy } from 'lucide-react'
import { getBadge } from '../../../utils/eloEngine'

const MEDAL = ['🥇', '🥈', '🥉']
const BADGE = { 'Explorer': '🧭', 'Smart Thinker': '🧠', 'Logic Master': '🏆' }

function Row({ rank, name, xp, brain, me }) {
  return (
    <div data-testid={me ? 'lb-me' : 'lb-row'} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 14, background: me ? '#EEF2FF' : '#fff', border: `2px solid ${me ? '#6366F1' : '#F4F4F5'}` }}>
      <div style={{ width: 34, textAlign: 'center', fontWeight: 900, fontSize: rank <= 3 ? 20 : 14, color: '#52525B', fontFamily: "'DM Mono',monospace" }}>{MEDAL[rank - 1] || `#${rank}`}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 900, fontSize: 14, color: '#09090B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}{me ? ' (You)' : ''}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#7C3AED' }}>{BADGE[getBadge(brain)]} {getBadge(brain)} · Brain Power {brain}</div>
      </div>
      <div style={{ fontWeight: 900, fontSize: 13, whiteSpace: 'nowrap', flexShrink: 0, color: '#D97706', fontFamily: "'DM Mono',monospace" }}>{xp} XP</div>
    </div>
  )
}

export default function LeaderBoardModal({ isOpen, onClose, lb, userId }) {
  const inTop = lb.rows.some(r => r.user_id === userId)
  const meRow = !inTop && lb.myRank ? { username: 'You', xp_week: lb.myXp ?? 0, brain_power: lb.myBrain ?? 1000 } : null
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(9,9,11,0.45)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}
            style={{ background: '#FAFAFA', borderRadius: 28, width: '100%', maxWidth: 440, maxHeight: 'min(85vh, 85dvh)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ background: 'linear-gradient(135deg,#1E1B4B,#3730A3)', padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <Trophy size={26} color="#FCD34D" />
              <div style={{ flex: 1 }}>
                <div style={{ color: '#fff', fontWeight: 900, fontSize: 18, fontFamily: "'Syne',sans-serif" }}>Weekly Leaderboard</div>
                <div style={{ color: '#A5B4FC', fontSize: 11, fontWeight: 700 }}>Most XP this week · starts fresh every Monday</div>
              </div>
              <button onClick={onClose} aria-label="Close" style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer', color: '#fff', display: 'flex' }}><X size={18} /></button>
            </div>
            <div style={{ padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lb.loading && <div style={{ textAlign: 'center', padding: 24, fontWeight: 800, color: '#71717A' }}>Loading ranks…</div>}
              {!lb.loading && lb.error && <div style={{ textAlign: 'center', padding: 24, fontWeight: 800, color: '#71717A' }}>The ranks are taking a nap 😴 Try again soon!</div>}
              {!lb.loading && !lb.error && lb.rows.map((r, i) => (
                <Row key={r.user_id} rank={i + 1} name={r.username} xp={r.xp_week} brain={r.brain_power} me={r.user_id === userId} />
              ))}
              {meRow && (<>
                <div style={{ textAlign: 'center', color: '#A1A1AA', fontWeight: 900, letterSpacing: 4 }}>···</div>
                <Row rank={lb.myRank} name={meRow.username} xp={meRow.xp_week} brain={meRow.brain_power} me />
              </>)}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}