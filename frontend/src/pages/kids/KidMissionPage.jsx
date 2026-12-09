import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { ArrowLeft, Star, CheckCircle2, ChevronRight, Sparkles, MessageCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'

import VisualTask        from '../../components/kids/mission/VisualTask'
import LogicTask         from '../../components/kids/mission/LogicTask'
import BadgeCelebration  from '../../components/kids/mission/BadgeCelebration'
import BrainPowerMeter   from '../../components/kids/mission/BrainPowerMeter'
import TaskTabBar        from '../../components/kids/Shared/TaskTabBar'
import AIMascot          from '../../components/kids/Shared/AIMascot'
import { ZONE_CURRICULUM, XP_MAP, TASK_TYPES, XP_PER_LEVEL } from '../../data/kids/zoneData'
import { createRatings, loadRatings, saveRatings, applyTaskResult, calculateExpectedScore, K_FACTOR, determineNextTaskVariant, TASK_RATINGS } from '../../utils/eloEngine'
import { buildTaskVariant } from '../../utils/taskVariants'
import { syncRatingsFromCloud, pushRatings } from '../../utils/eloSync'
import { syncProgressFromCloud, pushProgress, logTaskEvent } from '../../utils/progressSync'

const DynamicIcon = ({ name, size = 20, color = 'currentColor', ...props }) => {
  const IconComponent = Icons[name] || Icons.HelpCircle
  return <IconComponent size={size} color={color} {...props} />
}

// Single source of truth: whatever TASK_TYPES says (now: visual, logic)
const ORDER = TASK_TYPES.map(t => t.id)

const DEFAULT_PLAN = { tier: 'medium', reason: 'steady', label: null, suggestBuddy: false }

// Starting level for a skill, from the child's saved rating and last score.
function planForSkill(ratings, skill) {
  const recent = ratings.recentScores[skill] || []
  return determineNextTaskVariant({ elo: ratings[`${skill}Elo`], lastScore: recent[recent.length - 1] ?? 0.7, recentScores: recent })
}

export default function KidMissionPage() {
  const { zoneId, taskType } = useParams()
  const navigate = useNavigate()
  const zone = ZONE_CURRICULUM[zoneId]

  const [userId, setUserId]         = useState(null)
  const [activeTask, setActiveTask] = useState(ORDER.includes(taskType) ? taskType : ORDER[0])
  const [completed, setCompleted]   = useState([])
  const [totalXp, setTotalXp]       = useState(0)
  const [showBadge, setShowBadge]   = useState(false)

  // ── Adaptive ELO ──
  const [ratings, setRatings]       = useState(createRatings)
  const [plan, setPlan]             = useState({})          // { visual: {tier,label,...}, logic: {...} }
  const [lastResult, setLastResult] = useState(null)        // { skill, delta }

  // ── ARIA mascot ──
  const [ariaMode, setAriaMode] = useState('idle')
  const [ariaMsg, setAriaMsg]   = useState(null)
  const ariaTimerRef = useRef(null)

  const triggerAria = useCallback((mode, msg, revertTime = 4000) => {
    setAriaMode(mode)
    setAriaMsg(msg)
    if (ariaTimerRef.current) clearTimeout(ariaTimerRef.current)
    if (revertTime) {
      ariaTimerRef.current = setTimeout(() => {
        setAriaMode('idle')
        setAriaMsg(null)
      }, revertTime)
    }
  }, [])

  useEffect(() => () => clearTimeout(ariaTimerRef.current), [])

  // Load user + already-completed tasks for this zone
  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUserId(session.user.id)
        await syncProgressFromCloud(session.user.id) // merge cloud + local before reading
        try {
          const saved = localStorage.getItem(`eduai_progress_${session.user.id}`)
          if (saved) {
            const p = JSON.parse(saved)
            // Only count current task types; stale legacy "story" keys are ignored.
            const done = (p.completedTasks || [])
              .filter(t => t.startsWith(`${zoneId}_`))
              .map(t => t.replace(`${zoneId}_`, ''))
              .filter(t => ORDER.includes(t))
            setCompleted(done)
            // If the URL didn't pick a task, jump to the first unfinished one
            if (!ORDER.includes(taskType)) {
              setActiveTask(ORDER.find(t => !done.includes(t)) || ORDER[0])
            }
          }
        } catch { /* corrupted storage: start fresh */ }
      }
      const r = loadRatings(session?.user?.id || 'guest')
      setRatings(r)
      setPlan({ visual: planForSkill(r, 'visual'), logic: planForSkill(r, 'logic') })
      // Signed-in child: pick up a newer rating from the cloud (e.g. played on another device)
      if (session?.user) syncRatingsFromCloud(session.user.id).then(m => {
        if (m.updatedAt !== r.updatedAt) { setRatings(m); setPlan({ visual: planForSkill(m, 'visual'), logic: planForSkill(m, 'logic') }) }
      })
      if (zone) triggerAria('thinking', `Briefing incoming for ${zone.label}...`, 4000)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone, zoneId, triggerAria])

  // Sync active task from URL
  useEffect(() => {
    if (taskType && ORDER.includes(taskType)) {
      setActiveTask(taskType)
      const taskMeta = TASK_TYPES.find(t => t.id === taskType)
      triggerAria('idle', `Let's tackle the ${taskMeta?.label}!`, 4000)
    }
  }, [taskType, triggerAria])

  // ── Save XP, task and gems (idempotent) ──
  const saveProgressGlobally = useCallback((taskId, earnedXp, metrics, tier, elo) => {
    if (!userId) return

    const progressKey = `eduai_progress_${userId}`
    let progress = { xp: 0, level: 1, completedTasks: [] }
    try {
      const saved = localStorage.getItem(progressKey)
      if (saved) progress = JSON.parse(saved)
    } catch { /* ignore */ }

    const fullTaskId = `${zoneId}_${taskId}`
    if (progress.completedTasks.includes(fullTaskId)) return // already rewarded: no XP or gems twice

    progress.completedTasks.push(fullTaskId)
    progress.xp += earnedXp
    progress.level = Math.floor(progress.xp / XP_PER_LEVEL) + 1 // matches the dashboard's bar
    localStorage.setItem(progressKey, JSON.stringify(progress))

    const shopKey = `eduai_shop_${userId}`
    let shop = { gems: 250, ownedItems: [], activeFrame: null, activeTheme: null }
    try {
      const savedShop = localStorage.getItem(shopKey)
      if (savedShop) shop = JSON.parse(savedShop)
    } catch { /* ignore */ }
    shop.gems = (shop.gems || 0) + 15
    shop.updatedAt = Date.now()
    localStorage.setItem(shopKey, JSON.stringify(shop))

    // Cloud copy + history row (failures are ignored; localStorage keeps working)
    pushProgress(userId)
    logTaskEvent(userId, {
      zone_id: zoneId, task_type: taskId, tier: tier || null, xp: earnedXp,
      score: metrics?.unrated ? null : (metrics?.performanceScore ?? null),
      wrong_count: metrics?.wrongCount ?? 0, hints_used: metrics?.hintsUsed ?? 0, time_spent: metrics?.timeSpent ?? 0,
      ...(elo || {}), // skill, task_elo, expected_e, k_factor, elo_before, elo_after, delta (empty when the result was not rated)
    })
  }, [userId, zoneId])

  const variant = plan[activeTask] || DEFAULT_PLAN
  const tier = variant.tier

  // Task content for the chosen level (zoneData itself is never changed)
  const taskData = useMemo(() => (zone?.[activeTask] ? buildTaskVariant(zone[activeTask], tier) : null), [zone, activeTask, tier])

  const handleComplete = useCallback((metrics) => {
    if (completed.includes(activeTask)) return // guard against double-fire

    const xpEarned = XP_MAP[activeTask]
    const next = [...completed, activeTask]

    setTotalXp(p => p + xpEarned)
    setCompleted(next)

    // Update the ELO rating (skipped when the result was not judged, e.g. offline drawing demo)
    let elo = null
    if (!metrics?.unrated) {
      const score = metrics?.performanceScore ?? 0.7
      const skillKey = `${activeTask}Elo`
      const res = applyTaskResult(ratings, { skill: activeTask, difficultyRating: TASK_RATINGS[tier], performanceScore: score })
      elo = {
        skill: activeTask, task_elo: TASK_RATINGS[tier], k_factor: K_FACTOR,
        expected_e: Number(calculateExpectedScore(ratings[skillKey], TASK_RATINGS[tier]).toFixed(3)),
        elo_before: ratings[skillKey], elo_after: res.ratings[skillKey], delta: res.delta,
      }
      setRatings(res.ratings)
      const saved = saveRatings(res.ratings, userId || 'guest')
      if (userId) pushRatings(userId, saved) // cloud copy; failures are ignored
      setLastResult({ skill: activeTask, delta: res.ratings.overallElo - ratings.overallElo }) // meter shows the overall rating, so show its change
      const other = ORDER.find(t => !next.includes(t))
      if (other) {
        setPlan(p => ({ ...p, [other]: determineNextTaskVariant({
          elo: res.ratings[`${other}Elo`], lastScore: score, recentScores: res.ratings.recentScores[activeTask],
        }) }))
      }
    }
    saveProgressGlobally(activeTask, xpEarned, metrics, tier, elo) // progress + history row (with the rating maths)

    if (ORDER.every(t => next.includes(t))) {
      triggerAria('happy', `+${xpEarned} XP! Zone complete. You're a true AI Hero!`, 8000)
      setTimeout(() => setShowBadge(true), 400)
    } else {
      triggerAria('happy', `+${xpEarned} XP & 15 Gems earned! You're on fire!`, 4000)
      const nextTask = ORDER.find(t => !next.includes(t))
      if (nextTask) setTimeout(() => setActiveTask(nextTask), 2800) // long enough to read the Brain Power meter
    }
  }, [activeTask, completed, ratings, tier, userId, triggerAria, saveProgressGlobally])

  if (!zone) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Nunito',sans-serif", background: '#FAFAFA' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 14 }}>🚀</div>
        <button onClick={() => navigate('/kids/dashboard')}
          style={{ padding: '14px 28px', background: '#09090B', color: '#fff', border: 'none', borderRadius: 16, cursor: 'pointer', fontWeight: 800 }}>
          ← Back to Map
        </button>
      </div>
    </div>
  )

  const meta = TASK_TYPES.find(t => t.id === activeTask)
  const allDone = ORDER.every(t => completed.includes(t))

  return (
    <div className="mission-root" style={{ minHeight: '100vh', background: '#FAFAFA', fontFamily: "'Nunito',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Syne:wght@700;800;900&family=DM+Mono:wght@500;600&display=swap');

        .mission-root { min-height: 100vh; min-height: 100dvh; overflow-x: hidden; -webkit-text-size-adjust: 100%; }
        .mission-root, .mission-root * { box-sizing: border-box; }
        .top-bar-container { padding-left: max(24px, env(safe-area-inset-left)) !important; padding-right: max(24px, env(safe-area-inset-right)) !important; }
        .top-bar-title-wrap { min-width: 0; }
        .top-bar-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .main-content { padding-left: max(20px, env(safe-area-inset-left)) !important; padding-right: max(20px, env(safe-area-inset-right)) !important; padding-bottom: max(80px, calc(60px + env(safe-area-inset-bottom))) !important; }
        .task-container { min-width: 0; }
        .task-container img, .task-container svg, .task-container canvas, .task-container video { max-width: 100%; }
        .instruction-box span { min-width: 0; overflow-wrap: anywhere; }
        .mission-title { overflow-wrap: anywhere; }
        .next-btn { max-width: 100%; }
        @media (min-width: 1100px) {
          .main-content { max-width: 880px !important; }
          .task-container { padding: 40px !important; }
        }
        @media (max-width: 768px) {
          .top-bar-container { padding-left: max(12px, env(safe-area-inset-left)) !important; padding-right: max(12px, env(safe-area-inset-right)) !important; gap: 8px !important; height: 60px !important; }
          .main-content { padding-left: max(12px, env(safe-area-inset-left)) !important; padding-right: max(12px, env(safe-area-inset-right)) !important; }
          .top-bar-subtitle { display: none !important; }
          .top-bar-title { font-size: 14px !important; }
          .top-bar-back-btn { padding: 6px 10px !important; font-size: 12px !important; gap: 4px !important; }
          .top-bar-xp { padding: 6px 10px !important; font-size: 11px !important; gap: 4px !important; }
          .main-content { padding-top: 20px !important; }
          .next-btn { padding: 14px 26px !important; font-size: 15px !important; }
          .task-container { padding: 20px 16px !important; border-radius: 24px !important; }
          .task-header-meta { flex-wrap: wrap; gap: 8px !important; margin-bottom: 16px !important; }
          .task-xp-badge { margin-left: 0 !important; }
          .instruction-box { flex-direction: column !important; gap: 8px !important; padding: 12px 16px !important; }
          .instruction-box svg { display: none !important; }
          .progress-strip { flex-wrap: wrap !important; gap: 12px !important; padding: 12px 16px !important; border-radius: 16px !important; }
        }
        @media (max-width: 380px) {
          .top-bar-back-btn span.back-label { display: none; }
          .top-bar-xp .xp-session { display: none; }
          .task-container { padding: 16px 12px !important; border-radius: 20px !important; }
          .task-header-meta span { letter-spacing: 1px !important; }
        }
        /* landscape phones: keep the bar slim so the task has room */
        @media (max-height: 480px) {
          .top-bar-container { height: 48px !important; }
          .main-content { padding-top: 12px !important; }
          .task-container { padding: 16px 20px !important; }
        }
        @media (max-width: 480px) {
          .progress-label-text { display: none !important; }
          .progress-strip { gap: 8px !important; justify-content: space-around !important; }
          .progress-strip span { font-size: 10px !important; }
        }
      `}</style>

      {/* ── Top bar ── */}
      <div className="top-bar-container" style={{ position: 'sticky', top: 0, zIndex: 50, height: 70, display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', background: 'rgba(250,250,250,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #E4E4E7', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
        <motion.button className="top-bar-back-btn" whileTap={{ scale: 0.93 }} onClick={() => navigate('/kids/dashboard')}
          style={{ background: '#ffffff', border: '1px solid #E4E4E7', borderRadius: 12, padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#52525B', fontWeight: 800, fontSize: 14, fontFamily: "'Nunito',sans-serif", flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <ArrowLeft size={16} strokeWidth={2.5} /> <span className="back-label">Map</span>
        </motion.button>
        <div className="top-bar-title-wrap" style={{ flex: 1, minWidth: 0 }}>
          <div className="top-bar-title" style={{ fontSize: 16, fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", letterSpacing: '-0.3px' }}>{zone.label}</div>
          <div className="top-bar-subtitle" style={{ fontSize: 12, color: '#71717A', fontWeight: 700 }}>Finish both tasks to earn your badge</div>
        </div>
        <BrainPowerMeter ratings={ratings} compact />
        {totalXp > 0 && (
          <motion.div className="top-bar-xp" initial={{ scale: 0 }} animate={{ scale: 1 }}
            style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 12px rgba(217,119,6,0.1)' }}>
            <Star size={14} color="#D97706" fill="#D97706" />
            <span style={{ fontSize: 13, fontWeight: 900, color: '#92400E', fontFamily: "'DM Mono',monospace" }}>+{totalXp} XP<span className="xp-session"> Session</span></span>
          </motion.div>
        )}
      </div>

      {/* ── Main ── */}
      <div className="main-content" style={{ maxWidth: 780, margin: '0 auto', padding: '32px 20px 80px' }}>

        <TaskTabBar activeTask={activeTask} completed={completed} zoneId={zoneId}
          onSelect={(id) => {
            setActiveTask(id)
            triggerAria('idle', `Switched to ${TASK_TYPES.find(t => t.id === id)?.label}`, 3000)
          }} />

        <motion.div className="task-container" key={activeTask} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          style={{ background: '#ffffff', border: '1px solid #E4E4E7', borderRadius: 32, padding: '32px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>

          <div style={{ marginBottom: 28 }}>
            <div className="task-header-meta" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ background: `${meta.color}15`, padding: 10, borderRadius: 14 }}>
                <DynamicIcon name={meta.icon || meta.badgeIcon} size={22} color={meta.color} strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1.6, color: meta.color }}>{meta.label}</span>
              <div className="task-xp-badge" style={{ marginLeft: 'auto', background: `${meta.color}0D`, border: `1px solid ${meta.color}30`, borderRadius: 99, padding: '6px 14px', fontSize: 12, fontWeight: 900, color: meta.color, fontFamily: "'DM Mono',monospace" }}>+{meta.xp} XP</div>
            </div>

            {!completed.includes(activeTask) && variant.label && variant.reason !== 'steady' && (
              <div style={{ display: 'inline-block', marginBottom: 12, background: variant.reason === 'challenge' ? '#FEF3C7' : '#E0F2FE', color: variant.reason === 'challenge' ? '#92400E' : '#075985', borderRadius: 99, padding: '6px 14px', fontSize: 12, fontWeight: 900 }}>
                {variant.label}
              </div>
            )}

            {!completed.includes(activeTask) && variant.suggestBuddy && (
              <div style={{ background: '#F5F3FF', border: '2px solid #DDD6FE', borderRadius: 16, padding: '12px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#5B21B6', flex: 1, minWidth: 180 }}>💡 Want a quick chat with Buddy first? It can help you get ready!</span>
                <button onClick={() => navigate('/kids/buddy', { state: { starter: zone.buddyStarter || null, mode: 'free' } })}
                  style={{ background: '#7C3AED', color: '#fff', border: 'none', borderRadius: 12, padding: '8px 16px', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
                  <MessageCircle size={14} style={{ verticalAlign: -2, marginRight: 6 }} />Ask Buddy
                </button>
              </div>
            )}

            <h2 className="mission-title" style={{ fontSize: 'clamp(20px,4vw,28px)', fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", marginBottom: 16, lineHeight: 1.2, letterSpacing: '-0.5px' }}>
              {taskData?.title || 'Task Title'}
            </h2>

            {(taskData?.instruction || taskData?.scenario) && (
              <div className="instruction-box" style={{ background: '#FAFAFA', border: '1px solid #E4E4E7', borderRadius: 16, padding: '16px 20px', fontSize: 14, color: '#52525B', lineHeight: 1.6, display: 'flex', gap: 12, fontWeight: 600 }}>
                <Sparkles size={18} color={meta.color} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{taskData.instruction || taskData.scenario}</span>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {completed.includes(activeTask) ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '48px 20px' }}>
                <div style={{ width: 88, height: 88, borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '6px solid #DCFCE7', boxShadow: '0 10px 30px rgba(16,185,129,0.2)' }}>
                  <CheckCircle2 size={44} color="#ffffff" strokeWidth={3} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", marginBottom: 8 }}>Task Completed!</div>
                <div style={{ fontSize: 15, color: '#71717A', fontWeight: 600 }}>You earned <span style={{ color: '#10B981', fontWeight: 800 }}>+{XP_MAP[activeTask]} XP</span></div>
                {lastResult?.skill === activeTask && <BrainPowerMeter ratings={ratings} delta={lastResult.delta} />}

                {!allDone && (
                  <motion.button className="next-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTask(ORDER.find(t => !completed.includes(t)))}
                    style={{ marginTop: 32, padding: '18px 36px', background: zone.color, color: '#ffffff', border: 'none', borderRadius: 16, fontSize: 16, fontWeight: 900, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", display: 'inline-flex', alignItems: 'center', gap: 10, boxShadow: `0 10px 25px ${zone.glow}` }}>
                    Next Task <ChevronRight size={18} strokeWidth={3} />
                  </motion.button>
                )}
                {!allDone && plan[ORDER.find(t => !completed.includes(t))]?.reason !== 'steady' && plan[ORDER.find(t => !completed.includes(t))]?.label && (
                  <div style={{ marginTop: 12, fontSize: 13, fontWeight: 800, color: '#7C3AED' }}>{plan[ORDER.find(t => !completed.includes(t))].label}</div>
                )}

                {allDone && (
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/kids/buddy', { state: { starter: zone.buddyStarter || null, mode: 'free' } })}
                    style={{ marginTop: 32, padding: '16px 30px', background: '#ffffff', color: '#6D28D9', border: '2px solid #DDD6FE', borderRadius: 16, fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <MessageCircle size={18} /> Talk to Buddy about this zone
                  </motion.button>
                )}
              </motion.div>
            ) : activeTask === 'visual' ? (
              <VisualTask key={`v-${zoneId}-${tier}`} zone={zone} data={taskData} onComplete={handleComplete} />
            ) : (
              <LogicTask  key={`l-${zoneId}-${tier}`} zone={zone} data={taskData} onComplete={handleComplete} />
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Progress strip ── */}
        <div className="progress-strip" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 24, padding: '18px 24px', background: '#ffffff', border: '1px solid #E4E4E7', borderRadius: 20, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
          <span className="progress-label-text" style={{ fontSize: 13, fontWeight: 800, color: '#A1A1AA', textTransform: 'uppercase', letterSpacing: 1 }}>Progress</span>
          {ORDER.map(tid => {
            const tMeta = TASK_TYPES.find(t => t.id === tid)
            const isDone = completed.includes(tid)
            const isActive = activeTask === tid
            return (
              <div key={tid} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: isDone ? '#10B981' : isActive ? tMeta.color : '#F4F4F5', border: `2px solid ${isDone ? '#10B981' : isActive ? tMeta.color : '#E4E4E7'}`, transition: 'all 0.3s' }} />
                <span style={{ fontSize: 12, fontWeight: 800, color: isDone ? '#10B981' : isActive ? tMeta.color : '#A1A1AA' }}>{tMeta.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {showBadge && <BadgeCelebration zone={zone} totalXp={totalXp} onDone={() => navigate('/kids/dashboard')} />}
      </AnimatePresence>

      <AIMascot mode={ariaMode} customMessage={ariaMsg} isActive={ariaMode === 'happy'} />
    </div>
  )
}