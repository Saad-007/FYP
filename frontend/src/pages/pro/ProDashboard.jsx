import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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

function useWindowWidth() {
  const [w, setW] = useState(() => window.innerWidth)
  useEffect(() => {
    const h = () => setW(window.innerWidth)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return w
}

function Shell({ profile }) {
  const navigate = useNavigate()
  const { C } = useTheme()
  const width = useWindowWidth()
  const isMobile = width < 768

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

  const handleNav = id => {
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

  return (
    <div style={{
      display: 'flex', height: '100vh',
      background: C.bg,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      overflow: 'hidden', color: C.text,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 99px; }
        button, input, textarea, select { font-family: inherit; }
      `}</style>

      {!isMobile && (
        <Sidebar
          activeView={view} onNav={handleNav}
          profile={profile} level={level} onLogout={handleLogout}
          collapsed={collapsed} onToggle={() => setCollapsed(p => !p)}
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
          onMobileMenuOpen={() => setMobileMenu(true)}
        />

        <main style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px' : '24px 28px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {view === 'overview' && (
                <Overview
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
                  track={track}
                  onOpenWorkspace={(id) => setWorkspaceZone(id || 'free-sandbox')}
                  onOpenTheory={(zone) => setTheoryZone(zone)}
                />
              )}
              {view === 'analytics'    && <Analytics />}
              {view === 'achievements' && <Achievements />}
              {view === 'chat'         && <ChatUI />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {workspaceZone && (
          <AIWorkspace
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
        <Spinner size={26} />
      </div>
    </ThemeProvider>
  )

  return (
    <ThemeProvider>
      <Shell profile={profile} />
    </ThemeProvider>
  )
}

