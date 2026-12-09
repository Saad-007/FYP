import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import { Sparkles, Trash2, Loader2, Target, SlidersHorizontal, CheckCircle2, RefreshCw } from 'lucide-react'
import { useTaskTelemetry } from '../../../utils/useTaskTelemetry'
import TaskHint from './TaskHint'

const DynamicIcon = ({ name, size = 20, color = 'currentColor', ...props }) => {
  const IconComponent = Icons[name] || Icons.HelpCircle
  return <IconComponent size={size} color={color} {...props} />
}

const DEFAULT_DRAW_CATEGORIES = [
  { id: 'circle', name: 'Circle', emoji: '⭕' },
  { id: 'box', name: 'Box', emoji: '⬛' }
]

const PALETTE_COLORS = ['#09090B', '#EF4444', '#0EA5E9', '#10B981', '#D946EF', '#F59E0B']

export default function VisualTask({ zone, data, onComplete }) {
  const taskMode = data?.type || 'sort'
  const telemetry = useTaskTelemetry(data)

  // ── SORT STATE ──
  const [activeBin, setActiveBin] = useState(data?.bins?.[0]?.id)
  const [unassigned, setUnassigned] = useState(data?.items || [])
  const [bins, setBins] = useState({})

  // ── DRAW STATE ──
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawnStrokes, setHasDrawnStrokes] = useState(false)
  const [penColor, setPenColor] = useState('#09090B')
  const [currentDrawTask, setCurrentDrawTask] = useState(null)
  const [isEvaluating, setIsEvaluating] = useState(false)

  // ── FIND STATE ──
  const [foundIds, setFoundIds] = useState([])
  const [wrongTapId, setWrongTapId] = useState(null)

  // ── SELECT STATE ──
  const [selectedIds, setSelectedIds] = useState([])

  // ── SLIDER STATE ──
  const [sliderValue, setSliderValue] = useState(data?.min ?? 0)

  // ── SHARED STATE ──
  const [success, setSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const [timeLeft, setTimeLeft] = useState(100)

  const pickRandomTask = () => {
    const categories = data?.targetDrawings || DEFAULT_DRAW_CATEGORIES
    const randomTask = categories[Math.floor(Math.random() * categories.length)]
    setCurrentDrawTask(randomTask)
    setHasDrawnStrokes(false)
  }

  // ── Data Sync ──
  useEffect(() => {
    if (data?.bins) {
      const initialBins = data.bins.reduce((acc, bin) => ({ ...acc, [bin.id]: [] }), {})
      setBins(initialBins)
      setActiveBin(data.bins[0].id)
      setUnassigned(data.items || [])
    }
    setFoundIds([])
    setWrongTapId(null)
    setSelectedIds([])
    setSliderValue(data?.min ?? 0)
    setSuccess(false)
    setErrorMsg(null)
    setTimeLeft(100)
    setHasDrawnStrokes(false)
    if (taskMode === 'draw') pickRandomTask()
  }, [data, taskMode])

  // ── Timer Logic ──
  useEffect(() => {
    if (success) return
    const timer = setInterval(() => setTimeLeft(p => Math.max(0, p - 0.5)), 500)
    return () => clearInterval(timer)
  }, [success])

  // ── SORT LOGIC ──
  const handleItemTap = (item, source) => {
    if (success) return
    if (source === 'unassigned') {
      setUnassigned(prev => prev.filter(i => i.id !== item.id))
      setBins(prev => ({ ...prev, [activeBin]: [...(prev[activeBin] || []), item] }))
    } else {
      setBins(prev => ({ ...prev, [source]: prev[source].filter(i => i.id !== item.id) }))
      setUnassigned(prev => [...prev, item])
    }
    setErrorMsg(null)
  }

  const handleCheckSort = () => {
    if (telemetry.isDone() || telemetry.isLocked()) return
    if (unassigned.length > 0) {
      setErrorMsg("Hint: Tap all items below to put them into the folders above first! 🌟")
      setTimeout(() => setErrorMsg(null), 2200)
      return
    }

    const isCorrect = data.bins.every(bin =>
      bins[bin.id].every(item => item.type === bin.id || item.type === 'any')
    )

    if (isCorrect) {
      setSuccess(true)
      setErrorMsg("Awesome Sorting! 🎯")
      const metrics = telemetry.finish()
      setTimeout(() => onComplete(metrics), 1000)
    } else {
      telemetry.addWrong(2000)
      setErrorMsg("Oops! Some items are in the wrong box. Let's try again! 🧐")
      setTimeout(() => {
        setUnassigned(data.items)
        const initialBins = data.bins.reduce((acc, bin) => ({ ...acc, [bin.id]: [] }), {})
        setBins(initialBins)
        setErrorMsg(null)
      }, 2000)
    }
  }

  // ── FIND LOGIC ──
  const handleFindTap = (item) => {
    if (telemetry.isDone() || foundIds.includes(item.id) || wrongTapId === item.id) return
    if (item.isTarget) {
      const next = [...foundIds, item.id]
      setFoundIds(next)
      setErrorMsg(null)
      if (next.length >= (data.targetCount || 1)) {
        setSuccess(true)
        setErrorMsg("You found them all! 🎉")
        const metrics = telemetry.finish()
        setTimeout(() => onComplete(metrics), 1000)
      }
    } else {
      telemetry.addWrong()
      setWrongTapId(item.id)
      setErrorMsg(`Not ${item.label || 'that one'} — keep looking! 🔍`)
      setTimeout(() => { setWrongTapId(null); setErrorMsg(null) }, 1100)
    }
  }

  // ── SELECT LOGIC ──
  const handleSelectToggle = (item) => {
    if (success) return
    setSelectedIds(prev => {
      if (prev.includes(item.id)) return prev.filter(id => id !== item.id)
      if (prev.length >= (data.requiredCount || 1)) {
        // Replace oldest selection if only 1 is required
        if ((data.requiredCount || 1) === 1) return [item.id]
        return prev
      }
      return [...prev, item.id]
    })
    setErrorMsg(null)
  }

  const handleCheckSelect = () => {
    if (telemetry.isDone() || telemetry.isLocked()) return
    const requiredCount = data.requiredCount || 1
    if (selectedIds.length < requiredCount) {
      setErrorMsg(`Tap ${requiredCount} item${requiredCount > 1 ? 's' : ''} first! ✨`)
      setTimeout(() => setErrorMsg(null), 2000)
      return
    }

    if (Array.isArray(data.correctIds) && data.correctIds.length) {
      const correctSet = new Set(data.correctIds)
      const selectedSet = new Set(selectedIds)
      const isCorrect = correctSet.size === selectedSet.size && [...correctSet].every(id => selectedSet.has(id))
      if (!isCorrect) {
        telemetry.addWrong(2000)
        setErrorMsg("Hmm, one of those doesn't belong! Try again! 🧐")
        setTimeout(() => { setSelectedIds([]); setErrorMsg(null) }, 2000)
        return
      }
    }

    setSuccess(true)
    setErrorMsg('Superb Choice! ✨')
    const metrics = telemetry.finish()
    setTimeout(() => onComplete(metrics), 1000)
  }

  // ── SLIDER LOGIC ──
  const handleCheckSlider = () => {
    if (telemetry.isDone() || telemetry.isLocked()) return
    const target = data.target ?? 100
    const isPass = data.exactTarget
      ? Math.abs(sliderValue - target) <= (data.step || 5)
      : sliderValue >= target

    if (isPass) {
      setSuccess(true)
      setErrorMsg('Target Reached! 🎯')
      const metrics = telemetry.finish()
      setTimeout(() => onComplete(metrics), 1000)
    } else {
      telemetry.addWrong(1800)
      setErrorMsg(`Slide the bar to ${target}${data.unit ? ` ${data.unit}` : ''}! 🎯`)
      setTimeout(() => setErrorMsg(null), 1800)
    }
  }

  // ── DRAW LOGIC ──
  useEffect(() => {
    if (taskMode === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current
      canvas.width = canvas.offsetWidth * 2
      canvas.height = canvas.offsetHeight * 2
      const ctx = canvas.getContext('2d')
      ctx.scale(2, 2)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 7
      ctx.fillStyle = '#FAFAFA'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.strokeStyle = penColor
      ctxRef.current = ctx
    }
  }, [taskMode, data])

  useEffect(() => {
    if (ctxRef.current) ctxRef.current.strokeStyle = penColor
  }, [penColor])

  const getCoordinates = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
    }
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }
  }

  const startDrawing = (e) => {
    e.preventDefault()
    const { x, y } = getCoordinates(e)
    ctxRef.current.beginPath()
    ctxRef.current.moveTo(x, y)
    setIsDrawing(true)
    setHasDrawnStrokes(true)
  }

  const draw = (e) => {
    if (!isDrawing) return
    e.preventDefault()
    const { x, y } = getCoordinates(e)
    ctxRef.current.lineTo(x, y)
    ctxRef.current.stroke()
  }

  const stopDrawing = () => {
    if (!ctxRef.current) return
    ctxRef.current.closePath()
    setIsDrawing(false)
  }

  const clearCanvas = () => {
    if (!ctxRef.current || !canvasRef.current) return
    ctxRef.current.fillStyle = '#FAFAFA'
    ctxRef.current.fillRect(0, 0, canvasRef.current.offsetWidth, canvasRef.current.offsetHeight)
    setHasDrawnStrokes(false)
    setErrorMsg(null)
  }

  const handleCheckDraw = async () => {
    if (!canvasRef.current || telemetry.isDone()) return
    if (!hasDrawnStrokes) {
      setErrorMsg(`Please draw a ${currentDrawTask?.name || 'shape'} on the canvas first! ✏️`)
      return
    }

    setIsEvaluating(true)
    setErrorMsg(null)

    const imageData = canvasRef.current.toDataURL('image/png')

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/evaluate-drawing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageData,
          expectedCategory: currentDrawTask?.name || "Circle"
        }),
      })

      const resData = await response.json()
      if (!response.ok) throw new Error(resData.error)

      setIsEvaluating(false)

      if (resData.isCorrect || resData.score >= 55) {
        setSuccess(true)
        setErrorMsg(`AI Recognized your ${currentDrawTask?.name}! 🎉`)
        const metrics = telemetry.finish()
        setTimeout(() => onComplete(metrics), 1300)
      } else {
        telemetry.addWrong()
        setErrorMsg(`AI says: ${resData.feedback || 'Make it bigger and clearer!'} 🎨`)
      }
    } catch (error) {
      console.error(error)
      setIsEvaluating(false)
      setErrorMsg("Server offline — Auto-passing your cool drawing for demo! 🎨✨")
      setSuccess(true)
      const metrics = telemetry.finish({ unrated: true }) // AI never judged it
      setTimeout(() => onComplete(metrics), 1500)
    }
  }

  const checkHandlers = {
    sort: handleCheckSort,
    draw: handleCheckDraw,
    find: null,
    select: handleCheckSelect,
    slider: handleCheckSlider,
  }
  const checkLabels = {
    sort: 'Sorting',
    draw: 'Drawing',
    find: 'Targets',
    select: 'Selection',
    slider: 'Slider',
  }

  return (
    <div className="visual-task-wrapper" style={{
      margin: '-32px', padding: '24px 16px', borderRadius: '32px',
      background: 'linear-gradient(180deg, #FF7B89 0%, #FFD166 18%, #FF7B89 40%, #68488E 100%)',
      minHeight: '700px', display: 'flex', flexDirection: 'column', position: 'relative'
    }}>

      <style>{`
        @media (max-width: 768px) {
          .visual-task-wrapper { margin: -16px !important; padding: 16px 12px !important; border-radius: 24px !important; min-height: auto !important; }
          .ipad-frame { padding: 8px !important; border-width: 2px !important; border-radius: 20px !important; }
          .canvas-area { min-height: 260px !important; padding: 12px 8px !important; }
        }
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        .shake { animation: shake 0.35s ease; }
      `}</style>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <h2 className="task-title" style={{ fontSize: 22, fontWeight: 900, color: '#1A1A1A', margin: '0 0 10px', fontFamily: "'Syne',sans-serif" }}>
          {taskMode === 'draw'
            ? `Draw a ${currentDrawTask?.name || 'Shape'} ${currentDrawTask?.emoji || '🎨'}`
            : data?.title || 'Visual Challenge'}
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#FDE68A', padding: '6px 16px', borderRadius: 99, width: 'fit-content', margin: '0 auto', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
          <span style={{ fontSize: 11, fontWeight: 900, color: '#92400E' }}>Energy Bar</span>
          <div style={{ width: 120, height: 10, background: '#FEF3C7', borderRadius: 99, overflow: 'hidden' }}>
            <motion.div animate={{ width: `${timeLeft}%` }} transition={{ duration: 0.5 }} style={{ height: '100%', background: '#16A34A', borderRadius: 99 }} />
          </div>
        </div>
      </div>

      {/* ── GRAY IPAD WRAPPER ── */}
      <div className="ipad-frame" style={{ background: '#D1D5DB', padding: '12px', borderRadius: 28, marginBottom: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', border: '3px solid #9CA3AF', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div className="canvas-area" style={{ background: '#FAFAFA', borderRadius: 20, padding: '16px 12px', minHeight: 290, position: 'relative', display: 'flex', flexDirection: 'column', border: '1.5px solid #E5E7EB', flex: 1, overflow: 'hidden' }}>

          {/* ================== SORT ================== */}
          {taskMode === 'sort' && data?.bins && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#6B7280', textAlign: 'center', marginBottom: 8 }}>
                1️⃣ Tap a folder to select it • 2️⃣ Tap items below to move them inside!
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.bins.length}, 1fr)`, gap: 10, marginBottom: 16 }}>
                {data.bins.map(bin => (
                  <motion.div
                    key={bin.id} whileTap={{ scale: 0.97 }} onClick={() => setActiveBin(bin.id)}
                    style={{
                      background: activeBin === bin.id ? bin.activeBg : '#ffffff',
                      border: `2.5px solid ${activeBin === bin.id ? bin.borderColor : '#E4E4E7'}`,
                      borderRadius: 14, padding: '10px 8px', textAlign: 'center', cursor: 'pointer',
                      boxShadow: activeBin === bin.id ? `0 4px 12px ${bin.borderColor}40` : '0 2px 4px rgba(0,0,0,0.03)',
                      minHeight: 100, display: 'flex', flexDirection: 'column'
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 900, color: '#111827', marginBottom: 8 }}>
                      {bin.label} {activeBin === bin.id ? '👈' : ''}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 'auto' }}>
                      {bins[bin.id]?.map(item => (
                        <motion.div layoutId={item.id} key={item.id} onClick={(e) => { e.stopPropagation(); handleItemTap(item, bin.id) }}
                          style={{ padding: '4px 8px', background: item.color, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.08)', cursor: 'pointer', border: `1px solid ${item.iconColor}40` }}>
                          <DynamicIcon name={item.icon} size={15} color={item.iconColor} strokeWidth={2.5} />
                          {item.label && <span style={{ fontSize: 10, fontWeight: 800, color: '#1F2937' }}>{item.label}</span>}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div style={{ height: 2, background: '#E5E7EB', borderRadius: 2, margin: '0 10px 14px' }} />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', flex: 1, alignContent: 'center' }}>
                {unassigned.map((item) => (
                  <motion.button layoutId={item.id} key={item.id} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }} onClick={() => handleItemTap(item, 'unassigned')}
                    style={{ minWidth: 84, padding: '10px 12px', borderRadius: 14, background: item.color, border: `2px solid ${item.iconColor}40`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}
                  >
                    <DynamicIcon name={item.icon} size={26} color={item.iconColor} strokeWidth={2} />
                    {item.label && <span style={{ fontSize: 11, fontWeight: 800, color: '#111827', textAlign: 'center', lineHeight: 1.1 }}>{item.label}</span>}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* ================== DRAW ================== */}
          {taskMode === 'draw' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 900, color: '#4B5563' }}>
                  Target: {currentDrawTask?.name} {currentDrawTask?.emoji}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => { clearCanvas(); pickRandomTask(); }} disabled={isEvaluating} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#E0E7FF', color: '#4338CA', border: 'none', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                    <RefreshCw size={13} /> Change Shape
                  </button>
                  <button onClick={clearCanvas} disabled={isEvaluating} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#FEE2E2', color: '#EF4444', border: 'none', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                    <Trash2 size={13} /> Clear
                  </button>
                </div>
              </div>

              {isEvaluating && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(250,250,250,0.75)', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, backdropFilter: 'blur(2px)' }}>
                  <div style={{ background: '#fff', padding: '12px 24px', borderRadius: 99, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', display: 'flex', gap: 10, alignItems: 'center', fontWeight: 800, color: '#09090B' }}>
                    <Loader2 size={18} className="spin-animation" color="#6366F1" /> CNN Vision AI is scanning...
                  </div>
                </div>
              )}

              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseOut={stopDrawing}
                onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
                style={{ flex: 1, width: '100%', minHeight: 220, background: '#FAFAFA', borderRadius: 12, border: '2px dashed #CBD5E1', touchAction: 'none', cursor: 'crosshair' }}
              />
            </div>
          )}

          {/* ================== FIND ================== */}
          {taskMode === 'find' && data?.grid && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 99, padding: '6px 16px' }}>
                <Target size={15} color="#2563EB" />
                <span style={{ fontSize: 12, fontWeight: 900, color: '#2563EB' }}>Found: {foundIds.length} / {data.targetCount || 1}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(data.grid.length, 3)}, 1fr)`, gap: 14 }}>
                {data.grid.map(item => {
                  const isFound = foundIds.includes(item.id)
                  const isWrong = wrongTapId === item.id
                  return (
                    <motion.button
                      key={item.id}
                      className={isWrong ? 'shake' : ''}
                      whileHover={!isFound ? { scale: 1.06 } : {}}
                      whileTap={!isFound ? { scale: 0.94 } : {}}
                      onClick={() => handleFindTap(item)}
                      disabled={isFound}
                      style={{
                        minWidth: 92, minHeight: 88, padding: '10px 8px', borderRadius: 18,
                        background: isFound ? '#DCFCE7' : isWrong ? '#FEE2E2' : '#ffffff',
                        border: `2.5px solid ${isFound ? '#16A34A' : isWrong ? '#EF4444' : `${item.color}55`}`,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
                        cursor: isFound ? 'default' : 'pointer',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.06)'
                      }}>
                      {isFound ? <CheckCircle2 size={28} color="#16A34A" /> : <DynamicIcon name={item.icon} size={28} color={item.color} strokeWidth={2.2} />}
                      {item.label && <span style={{ fontSize: 11, fontWeight: 800, color: '#1F2937', textAlign: 'center' }}>{item.label}</span>}
                    </motion.button>
                  )
                })}
              </div>
            </div>
          )}

          {/* ================== SELECT ================== */}
          {taskMode === 'select' && data?.items && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center', gap: 18 }}>
              <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 900, color: '#4F46E5' }}>
                Selected: {selectedIds.length} / {data.requiredCount || 1}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
                {data.items.map(item => {
                  const isSelected = selectedIds.includes(item.id)
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleSelectToggle(item)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                        padding: '14px 16px', borderRadius: 16, minWidth: 100,
                        background: isSelected ? '#EEF2FF' : '#ffffff',
                        border: `2.5px solid ${isSelected ? '#6366F1' : '#E4E4E7'}`,
                        cursor: 'pointer', boxShadow: isSelected ? '0 4px 14px rgba(99,102,241,0.25)' : '0 2px 6px rgba(0,0,0,0.04)'
                      }}>
                      <DynamicIcon name={item.icon} size={28} color={isSelected ? '#4F46E5' : '#71717A'} />
                      <span style={{ fontSize: 12, fontWeight: 800, color: isSelected ? '#4F46E5' : '#27272A', textAlign: 'center' }}>{item.label}</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          )}

          {/* ================== SLIDER ================== */}
          {taskMode === 'slider' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: '0 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F5F3FF', border: '2px solid #DDD6FE', borderRadius: 99, padding: '8px 18px' }}>
                <SlidersHorizontal size={16} color="#7C3AED" />
                <span style={{ fontSize: 15, fontWeight: 900, color: '#7C3AED' }}>
                  {sliderValue}{data?.unit ? ` ${data.unit}` : ''}
                </span>
              </div>
              <input
                type="range"
                min={data?.min ?? 0}
                max={data?.max ?? 100}
                step={data?.step ?? 5}
                value={sliderValue}
                onChange={(e) => setSliderValue(Number(e.target.value))}
                style={{ width: '100%', maxWidth: 320, accentColor: '#7C3AED', height: 10, cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: 320, fontSize: 12, fontWeight: 800, color: '#6B7280' }}>
                <span>{data?.min ?? 0}</span>
                <span style={{ color: '#7C3AED' }}>Target: {data?.target ?? 100}{data?.unit ? ` ${data.unit}` : ''}</span>
                <span>{data?.max ?? 100}</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Palette (drawing mode only) ── */}
        {taskMode === 'draw' && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            {PALETTE_COLORS.map(color => (
              <motion.div key={color} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setPenColor(color)}
                style={{ width: 32, height: 32, borderRadius: '50%', background: color, border: penColor === color ? '3.5px solid #4F46E5' : '2px solid #ffffff', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Instruction / Hint Banner ── */}
      <div style={{ background: '#FFFBEB', padding: '12px 16px', borderRadius: 14, textAlign: 'center', marginBottom: 16, boxShadow: '0 4px 10px rgba(0,0,0,0.06)', color: errorMsg ? '#DC2626' : '#1F2937', fontWeight: 800, fontSize: 13 }}>
        {errorMsg || (taskMode === 'draw' ? `Draw a big, clear ${currentDrawTask?.name} ${currentDrawTask?.emoji} in the box above!` : (data?.instruction || data?.hint || 'Complete the challenge!'))}
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ background: '#FFFBEB', borderRadius: 14, width: 'fit-content', maxWidth: '100%', margin: '0 auto', padding: data?.hint && !data?.hideHint ? 6 : 0 }}>
          <TaskHint data={data} onUse={telemetry.addHint} />
        </div>
      </div>

      {taskMode !== 'find' && (
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}
          onClick={checkHandlers[taskMode]}
          disabled={isEvaluating}
          style={{ width: '100%', padding: '15px', background: isEvaluating ? '#9CA3AF' : 'linear-gradient(90deg, #14B8A6, #047857)', color: '#fff', border: '2px solid #064E3B', borderRadius: 16, fontSize: 16, fontWeight: 900, cursor: isEvaluating ? 'not-allowed' : 'pointer', fontFamily: "'Syne',sans-serif", boxShadow: '0 6px 20px rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          {isEvaluating ? (
            <><Loader2 size={18} className="spin-animation" /> AI is Checking...</>
          ) : (
            <><Sparkles size={18} /> Let AI Check My {checkLabels[taskMode]}!</>
          )}
        </motion.button>
      )}
    </div>
  )
}