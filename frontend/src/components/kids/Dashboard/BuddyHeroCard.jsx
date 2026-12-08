import { motion } from 'framer-motion'
import { Mic, Bot, ChevronRight } from 'lucide-react'

/**
 * Hero entry point for the AI Buddy hub.
 * Usage (KidsDashboard): <BuddyHeroCard onOpen={() => navigate('/kids/buddy')} />
 */
export default function BuddyHeroCard({ onOpen }) {
  return (
    <motion.button
      onClick={onOpen}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label="Talk to Buddy, your AI friend"
      style={{
        width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: "'Nunito',sans-serif",
        display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', marginBottom: 20,
        borderRadius: 28, border: '2px solid #C4B5FD', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(120deg, #FFFFFF 0%, #F5F3FF 55%, #FDF2F8 100%)',
        boxShadow: '0 14px 36px rgba(124,58,237,0.18)',
      }}
    >
      <motion.div
        aria-hidden
        animate={{ scale: [1, 1.5], opacity: [0.35, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        style={{ position: 'absolute', left: 14, top: '50%', width: 76, height: 76, marginTop: -38, borderRadius: '50%', background: '#A78BFA', pointerEvents: 'none' }}
      />
      <div style={{ position: 'relative', width: 76, height: 76, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(124,58,237,0.35)' }}>
        <Bot size={38} color="#fff" />
        <div style={{ position: 'absolute', right: -4, bottom: -4, width: 30, height: 30, borderRadius: '50%', background: '#fff', border: '2px solid #7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Mic size={15} color="#7C3AED" />
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <div style={{ fontSize: 'clamp(18px,3.6vw,22px)', fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", letterSpacing: '-0.4px', lineHeight: 1.15 }}>
          Talk to Buddy
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#52525B', marginTop: 4, lineHeight: 1.4 }}>
          Make up stories, ask questions, solve problems. Just tap and speak!
        </div>
      </div>

      <div style={{ position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4, background: '#7C3AED', color: '#fff', borderRadius: 99, padding: '10px 16px', fontSize: 13, fontWeight: 900 }}>
        Start <ChevronRight size={15} strokeWidth={3} />
      </div>
    </motion.button>
  )
}