// src/components/kids/mission/BrainPowerMeter.jsx
import { getBadge } from '../../../utils/eloEngine'

const TIERS = {
  'Explorer':      { icon: '🧭', lo: 900,  hi: 1050, next: 'Smart Thinker' },
  'Smart Thinker': { icon: '🧠', lo: 1050, hi: 1200, next: 'Logic Master' },
  'Logic Master':  { icon: '🏆', lo: 1200, hi: 1350, next: null },
}

export default function BrainPowerMeter({ ratings, delta = null, compact = false }) {
  const elo = ratings.overallElo
  const badge = getBadge(elo)
  const t = TIERS[badge]
  const pct = Math.round(Math.min(1, Math.max(0, (elo - t.lo) / (t.hi - t.lo))) * 100)

  if (compact) {
    return (
      <div title={`Brain Power: ${elo}`} style={{ background: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: 12, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span>{t.icon}</span>
        <span style={{ fontSize: 13, fontWeight: 900, color: '#6D28D9', fontFamily: "'DM Mono',monospace" }}>{elo}</span>
      </div>
    )
  }

  return (
    <div style={{ background: '#F5F3FF', border: '2px solid #DDD6FE', borderRadius: 20, padding: '16px 20px', maxWidth: 360, margin: '24px auto 0', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 900, color: '#5B21B6' }}>{t.icon} {badge}</span>
        <span style={{ fontSize: 14, fontWeight: 900, color: '#5B21B6', fontFamily: "'DM Mono',monospace" }}>
          Brain Power: {elo}{delta > 0 ? ` (+${delta} ⚡)` : ''}
        </span>
      </div>
      <div style={{ height: 10, background: '#EDE9FE', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#8B5CF6,#EC4899)', borderRadius: 99, transition: 'width 0.6s' }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#7C3AED', marginTop: 8 }}>
        {delta !== null && delta <= 0 ? 'Great effort! Every try builds your brain 🌱' : t.next ? `Keep going to become a ${t.next}!` : 'You are a Logic Master!'}
      </div>
    </div>
  )
}
