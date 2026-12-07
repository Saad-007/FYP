/**
 * AIBuddyHub.jsx: voice-first AI Buddy / Creative Studio
 * Route: /kids/buddy
 * Backend: POST /api/story-voice (multipart: audio) and POST /api/story-chat (json)
 * No scripted AI replies anywhere: if the backend fails, the chat shows a connection message with Retry.
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft, Mic, Square, Send, Loader2, RotateCcw, Volume2,
  BookOpen, Lightbulb, Puzzle, MessageCircle, Bot, User, WifiOff,
} from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const MAX_RECORD_MS = 60_000
const MAX_TEXT_CHARS = 400
const HISTORY_LIMIT = 12

const MODES = {
  story: {
    label: 'Story Maker', Icon: BookOpen, color: '#EC4899', tint: '#FDF2F8',
    scenario: 'Co-create an imaginative, interactive story with a child. Add one story beat at a time, then ask the child what happens next.',
    greeting: "Let's make a story together! Who or what should it be about?",
    starters: ['A dragon who is scared of fire', 'A robot who wants to bake a cake', 'A tiny astronaut on a big adventure'],
  },
  homework: {
    label: 'Homework & Curiosity', Icon: Lightbulb, color: '#D97706', tint: '#FFFBEB',
    scenario: 'Explain ideas simply for a child. For homework, guide with hints and questions. Never just give the final answer.',
    greeting: "Ask me anything you're curious about, or tell me what you're working on. I'll help you figure it out!",
    starters: ['Why is the sky blue?', 'How do plants make their food?', 'Can you help me understand fractions?'],
  },
  solver: {
    label: 'Problem Solver', Icon: Puzzle, color: '#059669', tint: '#ECFDF5',
    scenario: 'Brainstorm real-life solutions together with a child. Ask what they have tried, offer a few ideas, let the child choose.',
    greeting: "Got a problem to solve? Tell me about it and we'll think of ideas together.",
    starters: ['My room is always messy', 'How can we save water at home?', 'I keep forgetting my homework'],
  },
  free: {
    label: 'Free Talk', Icon: MessageCircle, color: '#2563EB', tint: '#EFF6FF',
    scenario: 'Open-ended friendly chat with a child. Be curious, warm and honest that you are an AI.',
    greeting: "Hi, I'm Buddy! What do you want to talk about today?",
    starters: ['Tell me a fun fact', "Let's play 20 questions", 'What should I do this weekend?'],
  },
}

const STATUS_LABEL = {
  idle: 'Ready when you are',
  listening: "I'm listening…",
  thinking: 'Thinking…',
  speaking: 'Buddy is talking',
}

const pickMime = () => {
  if (typeof MediaRecorder === 'undefined') return null
  const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
  return options.find(t => MediaRecorder.isTypeSupported?.(t)) || ''
}

let _id = 0
const nextId = () => `m${Date.now()}-${_id++}`

export default function AIBuddyHub() {
  const navigate = useNavigate()
  const location = useLocation()
  const initialMode = MODES[location.state?.mode] ? location.state.mode : 'free'
  const zoneStarter = location.state?.starter || null

  const [mode, setMode] = useState(initialMode)
  const [messages, setMessages] = useState(() => [
    { id: nextId(), role: 'bot', kind: 'greeting', text: MODES[initialMode].greeting },
  ])
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null) // { text, canRetry }
  const [textOnly, setTextOnly] = useState(
    typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined'
  )

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const recordTimerRef = useRef(null)
  const audioRef = useRef(null)
  const abortRef = useRef(null)
  const lastRequestRef = useRef(null)
  const bottomRef = useRef(null)
  const messagesRef = useRef(messages)
  messagesRef.current = messages

  const m = MODES[mode]
  const busy = status === 'thinking' || status === 'listening'

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, status, error])

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
  }, [])

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  // Cleanup on unmount
  useEffect(() => () => {
    clearTimeout(recordTimerRef.current)
    abortRef.current?.abort()
    stopAudio()
    stopStream()
  }, [stopAudio, stopStream])

  const buildHistory = (upTo) =>
    upTo
      .filter(x => x.kind !== 'greeting' && x.kind !== 'note' && x.kind !== 'error' && x.text)
      .slice(-HISTORY_LIMIT)
      .map(x => ({ role: x.role, text: x.text }))

  // ── Core request runner (used by text, voice and retry) ──
  const runRequest = useCallback(async (req, history) => {
    setStatus('thinking')
    setError(null)
    stopAudio()
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    lastRequestRef.current = { req, history }

    try {
      let replyText = ''
      let audioBase64 = null
      let transcript = null

      if (req.type === 'text') {
        const res = await fetch(`${API}/api/story-chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            userText: req.text,
            chatHistory: history,
            botName: 'Buddy',
            scenario: MODES[req.mode].scenario,
            mode: req.mode,
            language: 'en',
          }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        replyText = json.reply
      } else {
        const form = new FormData()
        form.append('audio', req.blob, `voice.${req.blob.type.includes('mp4') ? 'm4a' : 'webm'}`)
        form.append('botName', 'Buddy')
        form.append('scenario', MODES[req.mode].scenario)
        form.append('mode', req.mode)
        form.append('language', 'en')
        form.append('chatHistory', JSON.stringify(history))
        const res = await fetch(`${API}/api/story-voice`, { method: 'POST', body: form, signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        replyText = json.replyText
        audioBase64 = json.audioBase64
        transcript = json.transcript || null // optional: see backend notes
      }

      if (!replyText || !String(replyText).trim()) throw new Error('Empty reply')

      setMessages(prev => {
        let next = prev
        if (transcript && req.userMsgId) {
          next = next.map(x => (x.id === req.userMsgId ? { ...x, text: transcript } : x))
        }
        return [...next, { id: nextId(), role: 'bot', text: String(replyText).trim() }]
      })

      if (audioBase64) {
        const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`)
        audioRef.current = audio
        audio.onended = () => { audioRef.current = null; setStatus('idle') }
        audio.onerror = () => { audioRef.current = null; setStatus('idle') }
        setStatus('speaking')
        audio.play().catch(() => setStatus('idle')) // autoplay blocked: text is still on screen
      } else {
        setStatus('idle')
      }
    } catch (e) {
      if (e.name === 'AbortError') return
      setStatus('idle')
      setError({
        text: "I can't reach my brain right now. Check your internet, or ask a grown-up to help, then try again.",
        canRetry: true,
      })
    }
  }, [stopAudio])

  // ── Text ──
  const sendText = useCallback((raw) => {
    const text = raw.trim().slice(0, MAX_TEXT_CHARS)
    if (!text || busy) return
    const userMsg = { id: nextId(), role: 'user', text }
    const history = buildHistory(messagesRef.current)
    setMessages(prev => [...prev, userMsg])
    setInput('')
    runRequest({ type: 'text', text, mode }, history)
  }, [busy, mode, runRequest])

  // ── Voice ──
  const startRecording = async () => {
    setError(null)
    stopAudio()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = pickMime()
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      recorderRef.current = rec
      chunksRef.current = []
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = () => {
        clearTimeout(recordTimerRef.current)
        stopStream()
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        if (blob.size < 1500) { // too short to contain speech
          setStatus('idle')
          setError({ text: "I didn't catch that. Tap the microphone, talk, then tap again.", canRetry: false })
          return
        }
        const userMsg = { id: nextId(), role: 'user', text: '🎤 Voice message' }
        const history = buildHistory(messagesRef.current)
        setMessages(prev => [...prev, userMsg])
        runRequest({ type: 'voice', blob, mode, userMsgId: userMsg.id }, history)
      }
      rec.start()
      setStatus('listening')
      recordTimerRef.current = setTimeout(() => stopRecording(), MAX_RECORD_MS)
    } catch (e) {
      stopStream()
      setStatus('idle')
      if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
        setTextOnly(true)
        setError({ text: 'The microphone is blocked. Ask a grown-up to allow it in your browser settings, or type to Buddy instead.', canRetry: false })
      } else {
        setTextOnly(true)
        setError({ text: "I can't use the microphone on this device. You can type to Buddy instead.", canRetry: false })
      }
    }
  }

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop()
  }

  const onMicTap = () => {
    if (status === 'listening') return stopRecording()
    if (status === 'speaking') { stopAudio(); return setStatus('idle') }
    if (status === 'thinking') return
    startRecording()
  }

  const retry = () => {
    const last = lastRequestRef.current
    if (last) runRequest(last.req, last.history)
  }

  const switchMode = (key) => {
    if (key === mode || status === 'listening') return
    stopAudio()
    setStatus(s => (s === 'speaking' ? 'idle' : s))
    setMode(key)
    setError(null)
    setMessages(prev => [
      ...prev,
      { id: nextId(), role: 'bot', kind: 'note', text: `Switched to ${MODES[key].label}` },
      { id: nextId(), role: 'bot', kind: 'greeting', text: MODES[key].greeting },
    ])
  }

  const starters = [
    ...(zoneStarter ? [zoneStarter] : []),
    ...m.starters,
  ].slice(0, 4)
  const showStarters = messages.filter(x => x.role === 'user').length === 0

  // Mic button look per state
  const mic = {
    idle:      { bg: `linear-gradient(135deg, ${m.color}, #7C3AED)`, label: 'Tap to speak', Icon: Mic },
    listening: { bg: '#DC2626', label: 'Tap when you are done', Icon: Square },
    thinking:  { bg: '#A1A1AA', label: 'Thinking…', Icon: Loader2 },
    speaking:  { bg: '#0F766E', label: 'Tap to stop Buddy', Icon: Volume2 },
  }[status]

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#FAFAFA', fontFamily: "'Nunito',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Syne:wght@700;800;900&display=swap');
        .buddy-spin { animation: buddySpin 1s linear infinite; }
        @keyframes buddySpin { to { transform: rotate(360deg); } }
        .buddy-pills::-webkit-scrollbar { display: none; }
        .buddy-focus:focus-visible { outline: 3px solid #7C3AED; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .buddy-spin { animation: none; } }
      `}</style>

      {/* ── Header ── */}
      <header style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid #E4E4E7' }}>
        <button className="buddy-focus" onClick={() => { stopAudio(); navigate('/kids/dashboard') }} aria-label="Back to map"
          style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 12, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#52525B', fontWeight: 800, fontSize: 13, fontFamily: 'inherit' }}>
          <ArrowLeft size={16} strokeWidth={2.5} /> Map
        </button>
        <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
          {(status === 'listening' || status === 'speaking') && (
            <motion.div animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }}
              style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: `3px solid ${status === 'listening' ? '#DC2626' : m.color}` }} />
          )}
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: m.tint, border: `2px solid ${m.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}>
            <Bot size={24} color={m.color} />
          </div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", letterSpacing: '-0.3px' }}>Buddy</div>
          <div aria-live="polite" style={{ fontSize: 12, fontWeight: 700, color: '#71717A' }}>{STATUS_LABEL[status]}</div>
        </div>
      </header>

      {/* ── Mode pills ── */}
      <nav className="buddy-pills" aria-label="Choose what to do with Buddy"
        style={{ flexShrink: 0, display: 'flex', gap: 8, padding: '10px 16px', overflowX: 'auto', background: '#fff', borderBottom: '1px solid #E4E4E7', scrollbarWidth: 'none' }}>
        {Object.entries(MODES).map(([key, cfg]) => {
          const active = key === mode
          return (
            <button key={key} className="buddy-focus" onClick={() => switchMode(key)} aria-pressed={active}
              style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 7, padding: '9px 15px', borderRadius: 99, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap',
                background: active ? cfg.color : '#fff', color: active ? '#fff' : '#52525B',
                border: `2px solid ${active ? cfg.color : '#E4E4E7'}`, transition: 'all 0.2s' }}>
              <cfg.Icon size={16} /> {cfg.label}
            </button>
          )
        })}
      </nav>

      {/* ── Chat ── */}
      <main style={{ flex: 1, overflowY: 'auto', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 760, width: '100%', margin: '0 auto' }}>
        {messages.map(msg => {
          if (msg.kind === 'note') {
            return <div key={msg.id} style={{ alignSelf: 'center', fontSize: 11, fontWeight: 800, color: '#A1A1AA', background: '#F4F4F5', borderRadius: 99, padding: '4px 12px' }}>{msg.text}</div>
          }
          const isBot = msg.role === 'bot'
          return (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', justifyContent: isBot ? 'flex-start' : 'flex-end', alignItems: 'flex-end', gap: 8 }}>
              {isBot && (
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: m.tint, border: `2px solid ${m.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={17} color={m.color} />
                </div>
              )}
              <div style={{ maxWidth: '80%', padding: '12px 16px', fontSize: 16, lineHeight: 1.5, fontWeight: 700, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
                background: isBot ? '#fff' : m.color, color: isBot ? '#18181B' : '#fff',
                border: isBot ? '1px solid #E4E4E7' : 'none' }}>
                {msg.text}
              </div>
              {!isBot && (
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F4F4F5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <User size={16} color="#71717A" />
                </div>
              )}
            </motion.div>
          )
        })}

        {status === 'thinking' && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #E4E4E7', borderRadius: 18, padding: '10px 16px' }}>
            <Loader2 size={16} className="buddy-spin" color={m.color} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#71717A' }}>Buddy is thinking…</span>
          </div>
        )}

        {error && (
          <div role="alert" style={{ alignSelf: 'stretch', background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 16, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
            <WifiOff size={20} color="#DC2626" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 14, fontWeight: 700, color: '#7F1D1D', lineHeight: 1.45 }}>{error.text}</div>
            {error.canRetry && (
              <button className="buddy-focus" onClick={retry}
                style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 12, padding: '9px 14px', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                <RotateCcw size={14} /> Try again
              </button>
            )}
          </div>
        )}

        {showStarters && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            {starters.map(s => (
              <button key={s} className="buddy-focus" onClick={() => sendText(s)} disabled={busy}
                style={{ background: m.tint, color: m.color, border: `1.5px solid ${m.color}44`, borderRadius: 99, padding: '8px 14px', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      {/* ── Controls dock ── */}
      <footer style={{ flexShrink: 0, background: '#fff', borderTop: '1px solid #E4E4E7', padding: '12px 16px calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          {!textOnly && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <motion.button className="buddy-focus" onClick={onMicTap} whileTap={{ scale: 0.94 }}
                disabled={status === 'thinking'} aria-label={mic.label}
                animate={status === 'listening' ? { boxShadow: ['0 0 0 0 rgba(220,38,38,0.5)', '0 0 0 18px rgba(220,38,38,0)'] } : { boxShadow: '0 10px 24px rgba(0,0,0,0.18)' }}
                transition={status === 'listening' ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
                style={{ width: 84, height: 84, borderRadius: '50%', border: '4px solid #fff', background: mic.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: status === 'thinking' ? 'default' : 'pointer', transition: 'background 0.2s' }}>
                <mic.Icon size={34} className={status === 'thinking' ? 'buddy-spin' : ''} fill={status === 'listening' ? '#fff' : 'none'} />
              </motion.button>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#52525B' }}>{mic.label}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, width: '100%' }}>
            <input value={input} onChange={e => setInput(e.target.value.slice(0, MAX_TEXT_CHARS))}
              onKeyDown={e => e.key === 'Enter' && sendText(input)}
              disabled={status === 'listening'} aria-label="Type a message to Buddy"
              placeholder={textOnly ? 'Type to Buddy…' : 'Or type here…'}
              style={{ flex: 1, minWidth: 0, padding: '13px 18px', background: '#FAFAFA', border: '2px solid #E4E4E7', borderRadius: 99, fontSize: 16, fontWeight: 700, outline: 'none', fontFamily: 'inherit' }} />
            <button className="buddy-focus" onClick={() => sendText(input)} disabled={busy || !input.trim()} aria-label="Send"
              style={{ width: 48, height: 48, borderRadius: '50%', border: 'none', background: busy || !input.trim() ? '#D4D4D8' : m.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: busy || !input.trim() ? 'default' : 'pointer', flexShrink: 0 }}>
              <Send size={18} />
            </button>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#A1A1AA', textAlign: 'center' }}>
            Buddy is an AI. Never share your name, address, school or phone number.
          </div>
        </div>
      </footer>
    </div>
  )
}