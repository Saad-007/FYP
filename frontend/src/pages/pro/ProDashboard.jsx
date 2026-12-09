import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

import { ThemeProvider, useTheme } from './data/ThemeContext'
import Sidebar     from './components/Sidebar'
import Topbar      from './components/Topbar'
import { Spinner } from './components/UI'
import ChatUI      from '../../components/ChatUI'

import Overview       from './views/Overview'
import LearningPath   from './views/LearningPath'
import AIWorkspace    from './views/AIWorkspace'
import RagTheoryModal from './views/RagTheoryModal'
import Analytics      from './views/Analytics'
import Achievements   from './views/Achievements'

import { CAREER_TRACKS } from './data/constants'

/* ─────────────────────────────────────────────────────────────
   BREAKPOINTS
   mobile  : < 768      -> drawer sidebar, compact layout
   tablet  : 768-1023   -> sidebar auto-collapsed (icon rail)
   desktop : >= 1024    -> full sidebar (user can collapse)
   ───────────────────────────────────────────────────────────── */
const BP = { tablet: 768, desktop: 1024 }

function readBreakpoint() {
  if (typeof window === 'undefined') return 'desktop'
  const w = window.innerWidth
  if (w < BP.tablet) return 'mobile'
  if (w < BP.desktop) return 'tablet'
  return 'desktop'
}

// matchMedia use karta hai: resize par har pixel ke baad re-render nahi hota,
// sirf tab jab breakpoint sach mein badalta hai (rotate / split-screen bhi cover).
function useBreakpoint() {
  const [bp, setBp] = useState(readBreakpoint)

  useEffect(() => {
    const queries = [
      window.matchMedia(`(max-width: ${BP.tablet - 1}px)`),
      window.matchMedia(`(max-width: ${BP.desktop - 1}px)`),
    ]
    const update = () => setBp(readBreakpoint())

    queries.forEach(q => (q.addEventListener ? q.addEventListener('change', update) : q.addListener(update)))
    window.addEventListener('orientationchange', update)
    update()

    return () => {
      queries.forEach(q => (q.removeEventListener ? q.removeEventListener('change', update) : q.removeListener(update)))
      window.removeEventListener('orientationchange', update)
    }
  }, [])

  return bp
}

function Shell({ profile }) {
  const navigate = useNavigate()
  const { C } = useTheme()
  const bp = useBreakpoint()
  const isMobile  = bp === 'mobile'
  const isTablet  = bp === 'tablet'
  const isDesktop = bp === 'desktop'

  const mainRef = useRef(null)

  const [view, setView]                   = useState('overview')
  const [workspaceZone, setWorkspaceZone] = useState(null)
  const [theoryZone, setTheoryZone]       = useState(null)
  const [track, setTrack]                 = useState(CAREER_TRACKS[0])
  const [trackOpen, setTrackOpen]         = useState(false)
  const [collapsed, setCollapsed]         = useState(false)
  const [mobileMenuOpen, setMobileMenu]   = useState(false)

  // Live XP, Level, Elo & Streak state from Supabase
  const [xp, setXp]         = useState(0)
  const [level, setLevel]   = useState(1)
  const [streak, setStreak] = useState(1)
  const [elo, setElo]       = useState(1000)
  const xpMax               = level * 500

  const fetchProgress = useCallback(async () => {
    if (!profile?.id) return
    const { data } = await supabase
      .from('pro_progress')
      .select('*')
      .eq('user_id', profile.id)
      .maybeSingle()

    if (data) {
      setXp(data.total_xp ?? 0)
      setLevel(data.level ?? 1)
      setStreak(data.streak ?? 1)
      setElo(data.elo_rating ?? 1000)
    }
  }, [profile?.id])

  useEffect(() => {
    fetchProgress()
  }, [fetchProgress])

  useEffect(() => {
    const onProgressUpdated = () => fetchProgress()
    window.addEventListener('eduai-elo-updated', onProgressUpdated)
    return () => window.removeEventListener('eduai-elo-updated', onProgressUpdated)
  }, [fetchProgress])

  /* ── Responsive housekeeping ── */

  // Desktop/tablet par aate hi mobile drawer band
  useEffect(() => {
    if (!isMobile) setMobileMenu(false)
  }, [isMobile])

  // Escape se drawer band
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = e => { if (e.key === 'Escape') setMobileMenu(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileMenuOpen])

  // Drawer / workspace / modal khula ho to peeche ka page scroll na ho
  const overlayOpen = mobileMenuOpen || !!workspaceZone || !!theoryZone
  useEffect(() => {
    if (!overlayOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [overlayOpen])

  // View badalne par scroll upar
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [view])

  const handleNav = id => {
    setMobileMenu(false)
    if (id === 'workspace' || id === 'ai-workspace') {
      setWorkspaceZone('free-sandbox')
      return
    }
    setView(id)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  // Tablet par sidebar khud icon-rail ban jata hai
  const sidebarCollapsed = isTablet ? true : collapsed
  const handleToggle = isTablet ? () => {} : () => setCollapsed(p => !p)

  // Child views ko bhi pata ho ke kaunsi screen hai
  const responsive = { isMobile, isTablet, isDesktop, breakpoint: bp }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="pd-root"
        style={{
          display: 'flex',
          background: C.bg,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
          overflow: 'hidden',
          color: C.text,
        }}
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
          body { overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }

          /* 100vh mobile browsers par address bar ke peeche chala jata hai -> dvh */
          .pd-root {
            height: 100vh;
            height: 100dvh;
            width: 100%;
            /* notch / home-indicator se bachao */
            padding-top: env(safe-area-inset-top, 0px);
            padding-bottom: env(safe-area-inset-bottom, 0px);
            padding-left: env(safe-area-inset-left, 0px);
            padding-right: env(safe-area-inset-right, 0px);
          }

          .pd-main {
            flex: 1;
            min-height: 0;
            overflow-x: hidden;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior: contain;
            padding: clamp(12px, 2.4vw, 28px);
          }
          .pd-content {
            width: 100%;
            max-width: 1600px;   /* ultrawide screens par content failta nahi */
            margin: 0 auto;
            min-width: 0;
          }
          .pd-content img, .pd-content video { max-width: 100%; height: auto; }
          .pd-content pre, .pd-content table { max-width: 100%; overflow-x: auto; }

          ::-webkit-scrollbar { width: 3px; height: 3px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 99px; }
          button, input, textarea, select { font-family: inherit; }

          /* Touch devices: iOS input par zoom na kare (16px se kam par zoom hota hai) */
          @media (pointer: coarse) {
            input, textarea, select { font-size: 16px !important; }
            ::-webkit-scrollbar { width: 0; height: 0; }
          }

          /* Chhoti height (phone landscape) par vertical padding kam */
          @media (max-height: 480px) {
            .pd-main { padding-top: 8px; padding-bottom: 8px; }
          }
        `}</style>

        {!isMobile && (
          <Sidebar
            activeView={view} onNav={handleNav}
            profile={profile} level={level} onLogout={handleLogout}
            collapsed={sidebarCollapsed} onToggle={handleToggle}
          />
        )}

        {isMobile && (
          <Sidebar
            activeView={view} onNav={handleNav}
            profile={profile} level={level} onLogout={handleLogout}
            collapsed={false} onToggle={() => {}}
            mobileOpen={mobileMenuOpen}
            onMobileClose={() => setMobileMenu(false)}
          />
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Topbar
            track={track} trackOpen={trackOpen} setTrackOpen={setTrackOpen}
            onTrackSelect={t => { setTrack(t); setTrackOpen(false) }}
            xp={xp} xpMax={xpMax} streak={streak} level={level} elo={elo}
            isMobile={isMobile}
            isTablet={isTablet}
            onMobileMenuOpen={() => setMobileMenu(true)}
          />

          <main ref={mainRef} className="pd-main">
            <div className="pd-content">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ minWidth: 0 }}
                >
                  {view === 'overview' && (
                    <Overview
                      {...responsive}
                      track={track}
                      profile={profile}
                      xp={xp}
                      streak={streak}
                      level={level}
                      elo={elo}
                      onOpenWorkspace={(id) => setWorkspaceZone(id || 'free-sandbox')}
                      onOpenTheory={(zone) => setTheoryZone(zone)}
                    />
                  )}
                  {view === 'learning' && (
                    <LearningPath
                      {...responsive}
                      track={track}
                      onOpenWorkspace={(id) => setWorkspaceZone(id || 'free-sandbox')}
                      onOpenTheory={(zone) => setTheoryZone(zone)}
                    />
                  )}
                  {view === 'analytics'    && <Analytics {...responsive} />}
                  {view === 'achievements' && <Achievements {...responsive} />}
                  {view === 'chat'         && <ChatUI />}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        <AnimatePresence>
          {workspaceZone && (
            <AIWorkspace
              {...responsive}
              onClose={() => {
                setWorkspaceZone(null)
                fetchProgress()
              }}
              zoneId={workspaceZone}
              userId={profile?.id}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {theoryZone && (
            <RagTheoryModal
              {...responsive}
              zone={theoryZone}
              onClose={() => setTheoryZone(null)}
              onComplete={(moduleId) => {
                const completedZone = theoryZone
                setTheoryZone(null)
                fetchProgress()
                setWorkspaceZone(completedZone?.taskId || moduleId || 'free-sandbox')
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}

export default function ProDashboard() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const boot = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) return navigate('/login')
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
      if (!data?.username) return navigate('/profile-setup')
      setProfile(data)
      setLoading(false)
    }
    boot()
  }, [navigate])

  if (loading) return (
    <ThemeProvider>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0D0F12' }}>
        <style>{`@supports (height: 100dvh) { .pd-loading { min-height: 100dvh !important; } }`}</style>
        <div className="pd-loading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: '100vh' }}>
          <Spinner size={26} />
        </div>
      </div>
    </ThemeProvider>
  )

  return (
    <ThemeProvider>
      <Shell profile={profile} />
    </ThemeProvider>
  )
}