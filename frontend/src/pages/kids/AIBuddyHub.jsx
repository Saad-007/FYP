/**
 * AIBuddyHub.jsx: voice-first AI Buddy / Creative Studio (v2: Buddy talks back)
 * Route: /kids/buddy
 * Backend: POST /api/story-voice (multipart: audio) and POST /api/story-chat (json)
 *
 * Voice:
 *  - Buddy SPEAKS every reply. If the server sends audioBase64 it is played, otherwise the browser voice reads the text.
 *  - The child can tap the mic, talk, and just stop talking: Buddy notices the silence and answers.
 *  - Hands-free mode: after Buddy finishes, the mic opens again by itself (a real back-and-forth chat).
 *  - Tap the mic while Buddy talks to interrupt. Every Buddy bubble has a Listen button. Voice, speed and on/off are saved.
 * No scripted AI replies anywhere: if the backend fails, the chat shows a connection message with Retry.
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft, Mic, Square, Send, Loader2, RotateCcw, Volume2, VolumeX, Headphones, Settings,
  BookOpen, Lightbulb, Puzzle, MessageCircle, Bot, User, WifiOff, X,
} from 'lucide-react'
import { BuddyTTS, rankVoices, createVad } from '../../utils/buddyVoice'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const MAX_RECORD_MS = 60_000
const MAX_TEXT_CHARS = 400
const HISTORY_LIMIT = 12
const VOICE_PLACEHOLDER = '🎤 Voice message'
const PREF_KEY = 'buddy_prefs'
const SPEEDS = [{ label: 'Slow', v: 0.85 }, { label: 'Normal', v: 1 }, { label: 'Fast', v: 1.15 }]

const MODES = {
  story: {
    label: 'Story Maker', Icon: BookOpen, color: '#EC4899', tint: '#FDF2F8', speech: { rate: 0.95, pitch: 1.15 },
    scenario: 'Co-create an imaginative, interactive story with a child. Add one story beat at a time, then ask the child what happens next.',
    greeting: "Let's make a story together! Who or what should it be about?",
    starters: ['A dragon who is scared of fire', 'A robot who wants to bake a cake', 'A tiny astronaut on a big adventure'],
  },
  homework: {
    label: 'Homework & Curiosity', Icon: Lightbulb, color: '#D97706', tint: '#FFFBEB', speech: { rate: 0.95, pitch: 1.05 },
    scenario: 'Explain ideas simply for a child. For homework, guide with hints and questions. Never just give the final answer.',
    greeting: "Ask me anything you're curious about, or tell me what you're working on. I'll help you figure it out!",
    starters: ['Why is the sky blue?', 'How do plants make their food?', 'Can you help me understand fractions?'],
  },
  solver: {
    label: 'Problem Solver', Icon: Puzzle, color: '#059669', tint: '#ECFDF5', speech: { rate: 1, pitch: 1.05 },
    scenario: 'Brainstorm real-life solutions together with a child. Ask what they have tried, offer a few ideas, let the child choose.',
    greeting: "Got a problem to solve? Tell me about it and we'll think of ideas together.",
    starters: ['My room is always messy', 'How can we save water at home?', 'I keep forgetting my homework'],
  },
  free: {
    label: 'Free Talk', Icon: MessageCircle, color: '#2563EB', tint: '#EFF6FF', speech: { rate: 1, pitch: 1.1 },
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

const loadPrefs = () => {
  const base = { voiceOn: true, voiceURI: null, speed: 1 }
  try { return { ...base, ...JSON.parse(localStorage.getItem(PREF_KEY)) } } catch { return base }
}

let _id = 0
const nextId = () => `m${Date.now()}-${_id++}`

// The word Buddy is saying right now is highlighted (only when the voice reports word positions)
function BubbleText({ text, active, charIndex }) {
  if (!active || charIndex == null || charIndex < 0 || charIndex >= text.length) return text
  const m = text.slice(charIndex).match(/^\S+/)
  if (!m) return text
  const end = charIndex + m[0].length
  return (
    <>
      {text.slice(0, charIndex)}
      <mark data-testid="spoken-word" style={{ background: '#FDE68A', color: 'inherit', borderRadius: 4, padding: '0 2px' }}>{text.slice(charIndex, end)}</mark>
      {text.slice(end)}
    </>
  )
}

function Equalizer({ mode, level, color }) {
  const bars = [0.5, 0.8, 1, 0.7, 0.9, 0.6, 0.4]
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 3, height: 24 }}>
      {bars.map((b, i) => (
        <div key={i} className={mode === 'speaking' ? 'buddy-eq' : ''}
          style={{ width: 4, borderRadius: 3, background: color, transition: 'height 0.08s', animationDelay: `${i * 0.09}s`,
            height: mode === 'listening' ? Math.max(4, 6 + level * 24 * b) : mode === 'speaking' ? 20 : 4 }} />
      ))}
    </div>
  )
}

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

  // ── Voice state ──
  const [prefs, setPrefs] = useState(loadPrefs)
  const [voices, setVoices] = useState([])
  const [handsFree, setHandsFree] = useState(false)
  const [level, setLevel] = useState(0)            // how loud the child is (0..1)
  const [speaking, setSpeaking] = useState(null)   // { id, charIndex } of the message being read
  const [showVoice, setShowVoice] = useState(false)

  const ttsRef = useRef(null)
  if (!ttsRef.current) ttsRef.current = new BuddyTTS()
  const tts = ttsRef.current

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const recordTimerRef = useRef(null)
  const vadRef = useRef(null)
  const heardRef = useRef(false)
  const cancelRecRef = useRef(false)
  const recAutoRef = useRef(false)
  const abortRef = useRef(null)
  const lastRequestRef = useRef(null)
  const bottomRef = useRef(null)
  const startRecordingRef = useRef(null)

  const messagesRef = useRef(messages); messagesRef.current = messages
  const prefsRef = useRef(prefs); prefsRef.current = prefs
  const modeRef = useRef(mode); modeRef.current = mode
  const statusRef = useRef(status); statusRef.current = status
  const handsFreeRef = useRef(handsFree); handsFreeRef.current = handsFree

  const m = MODES[mode]
  const busy = status === 'thinking' || status === 'listening'
  const canTalkBack = tts.canSpeak

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, status, error])
  useEffect(() => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)) } catch { /* ignore */ } }, [prefs])

  // Browser voices load a moment after the page opens
  useEffect(() => {
    const load = () => setVoices(rankVoices(tts.getVoices()))
    load()
    tts.synth?.addEventListener?.('voiceschanged', load)
    return () => tts.synth?.removeEventListener?.('voiceschanged', load)
  }, [tts])

  const stopSpeaking = useCallback(() => {
    tts.stop()
    setSpeaking(null)
    setStatus(s => (s === 'speaking' ? 'idle' : s))
  }, [tts])

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  const stopRecording = useCallback(() => {
    clearTimeout(recordTimerRef.current)
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop()
  }, [])

  const cancelRecording = useCallback(() => { cancelRecRef.current = true; stopRecording() }, [stopRecording])

  // Cleanup on unmount
  useEffect(() => () => {
    clearTimeout(recordTimerRef.current)
    abortRef.current?.abort()
    vadRef.current?.stop()
    tts.stop()
    stopStream()
  }, [tts, stopStream])

  // Leaving the tab: Buddy goes quiet and the mic closes
  useEffect(() => {
    const onHide = () => {
      if (!document.hidden) return
      stopSpeaking()
      if (recorderRef.current?.state === 'recording') cancelRecording()
      setHandsFree(false)
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [stopSpeaking, cancelRecording])

  const buildHistory = (upTo) =>
    upTo
      .filter(x => x.kind !== 'greeting' && x.kind !== 'note' && x.kind !== 'error' && x.text && x.text !== VOICE_PLACEHOLDER)
      .slice(-HISTORY_LIMIT)
      .map(x => ({ role: x.role, text: x.text }))

  // ── Buddy talks ──
  // auto=true: when Buddy finishes and hands-free is on, the mic opens again.
  const speakMessage = useCallback((id, text, audio, { auto = true } = {}) => {
    const p = prefsRef.current
    const done = () => {
      setSpeaking(null)
      setStatus(s => (s === 'speaking' ? 'idle' : s))
      if (auto && handsFreeRef.current) {
        setTimeout(() => {
          if (handsFreeRef.current && statusRef.current === 'idle') startRecordingRef.current?.({ auto: true })
        }, 450) // small pause so the mic does not hear the end of Buddy's voice
      }
    }
    if (!p.voiceOn || (!audio && !tts.canSpeak)) { done(); return }
    setStatus('speaking')
    setSpeaking({ id, charIndex: null })
    if (audio) {
      tts.playAudio(audio, { rate: p.speed, onEnd: done })
    } else {
      const cfg = MODES[modeRef.current].speech
      tts.speak(text, {
        voiceURI: p.voiceURI, rate: p.speed * cfg.rate, pitch: cfg.pitch,
        onBoundary: (i) => setSpeaking({ id, charIndex: i }), onEnd: done,
      })
    }
  }, [tts])

  // ── Core request runner (used by text, voice and retry) ──
  const runRequest = useCallback(async (req, history) => {
    setStatus('thinking')
    setError(null)
    stopSpeaking()
    setStatus('thinking')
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
        audioBase64 = json.audioBase64 || null // optional: if the server already made the voice, use it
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
        audioBase64 = json.audioBase64 || null
        transcript = json.transcript || null // optional: see backend notes
      }

      if (!replyText || !String(replyText).trim()) throw new Error('Empty reply')

      const botMsg = { id: nextId(), role: 'bot', text: String(replyText).trim(), audio: audioBase64 }
      setMessages(prev => {
        let next = prev
        if (transcript && req.userMsgId) {
          next = next.map(x => (x.id === req.userMsgId ? { ...x, text: transcript } : x))
        }
        return [...next, botMsg]
      })
      setStatus('idle')
      speakMessage(botMsg.id, botMsg.text, audioBase64)
    } catch (e) {
      if (e.name === 'AbortError') return
      setStatus('idle')
      setHandsFree(false)
      setError({
        text: "I can't reach my brain right now. Check your internet, or ask a grown-up to help, then try again.",
        canRetry: true,
      })
    }
  }, [stopSpeaking, speakMessage])

  // ── Text ──
  const sendText = useCallback((raw) => {
    const text = raw.trim().slice(0, MAX_TEXT_CHARS)
    if (!text || busy) return
    tts.unlock()
    const userMsg = { id: nextId(), role: 'user', text }
    const history = buildHistory(messagesRef.current)
    setMessages(prev => [...prev, userMsg])
    setInput('')
    runRequest({ type: 'text', text, mode }, history)
  }, [busy, mode, runRequest, tts])

  // ── Voice in ──
  const startRecording = useCallback(async ({ auto = false } = {}) => {
    if (statusRef.current === 'listening' || statusRef.current === 'thinking') return
    tts.unlock()
    setError(null)
    stopSpeaking()
    recAutoRef.current = auto
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      streamRef.current = stream
      const mime = pickMime()
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      recorderRef.current = rec
      chunksRef.current = []
      cancelRecRef.current = false
      heardRef.current = false
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = () => {
        clearTimeout(recordTimerRef.current)
        vadRef.current?.stop()
        vadRef.current = null
        setLevel(0)
        stopStream()
        if (cancelRecRef.current) { setStatus('idle'); return }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        if (!heardRef.current || blob.size < 1500) { // silence or too short to contain speech
          setStatus('idle')
          if (recAutoRef.current) {
            setHandsFree(false)
            setError({ text: 'Hands-free is paused because I did not hear you. Tap the microphone when you want to talk!', canRetry: false })
          } else {
            setError({ text: "I didn't hear anything. Tap the microphone, talk, and I'll answer when you stop.", canRetry: false })
          }
          return
        }
        const userMsg = { id: nextId(), role: 'user', text: VOICE_PLACEHOLDER }
        const history = buildHistory(messagesRef.current)
        setMessages(prev => [...prev, userMsg])
        runRequest({ type: 'voice', blob, mode: modeRef.current, userMsgId: userMsg.id }, history)
      }
      rec.start()
      setStatus('listening')
      const vad = createVad(stream, {
        onLevel: setLevel,
        onSpeech: () => { heardRef.current = true },
        onSilence: () => stopRecording(), // the child stopped talking (or never started)
      })
      if (vad.unsupported) heardRef.current = true // cannot listen for silence: the child taps to finish
      vadRef.current = vad
      recordTimerRef.current = setTimeout(() => stopRecording(), MAX_RECORD_MS)
    } catch (e) {
      stopStream()
      setStatus('idle')
      setHandsFree(false)
      setTextOnly(true)
      if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
        setError({ text: 'The microphone is blocked. Ask a grown-up to allow it in your browser settings, or type to Buddy instead.', canRetry: false })
      } else {
        setError({ text: "I can't use the microphone on this device. You can type to Buddy instead.", canRetry: false })
      }
    }
  }, [tts, stopSpeaking, stopStream, stopRecording, runRequest])
  startRecordingRef.current = startRecording

  const onMicTap = () => {
    if (status === 'listening') return stopRecording()
    if (status === 'thinking') return
    startRecording() // while Buddy talks this interrupts him and starts listening
  }

  const toggleHandsFree = () => {
    tts.unlock()
    if (handsFree) {
      setHandsFree(false)
      if (status === 'listening') cancelRecording()
      return
    }
    setHandsFree(true)
    handsFreeRef.current = true
    if (status === 'idle') startRecording({ auto: true })
  }

  const retry = () => {
    const last = lastRequestRef.current
    if (last) runRequest(last.req, last.history)
  }

  const switchMode = (key) => {
    if (key === mode || status === 'listening') return
    stopSpeaking()
    modeRef.current = key
    setMode(key)
    setError(null)
    const greet = { id: nextId(), role: 'bot', kind: 'greeting', text: MODES[key].greeting }
    setMessages(prev => [...prev, { id: nextId(), role: 'bot', kind: 'note', text: `Switched to ${MODES[key].label}` }, greet])
    tts.unlock()
    speakMessage(greet.id, greet.text, null, { auto: false })
  }

  // ── Voice settings ──
  const setPref = (patch) => setPrefs(p => ({ ...p, ...patch }))
  const toggleVoice = () => {
    tts.unlock()
    if (prefs.voiceOn) stopSpeaking()
    setPref({ voiceOn: !prefs.voiceOn })
  }
  const testVoice = (patch = {}) => {
    tts.unlock()
    prefsRef.current = { ...prefsRef.current, ...patch, voiceOn: true }
    speakMessage('test', 'Hi! I am Buddy. This is how I sound.', null, { auto: false })
  }

  const starters = [...(zoneStarter ? [zoneStarter] : []), ...m.starters].slice(0, 4)
  const showStarters = messages.filter(x => x.role === 'user').length === 0

  const mic = {
    idle:      { bg: `linear-gradient(135deg, ${m.color}, #7C3AED)`, label: 'Tap to talk', Icon: Mic },
    listening: { bg: '#DC2626', label: 'Listening… stop talking and I will answer', Icon: Square },
    thinking:  { bg: '#A1A1AA', label: 'Thinking…', Icon: Loader2 },
    speaking:  { bg: '#0F766E', label: 'Tap to interrupt and talk', Icon: Mic },
  }[status]

  return (
    <div className="buddy-root" style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#FAFAFA', fontFamily: "'Nunito',sans-serif", overflow: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Syne:wght@700;800;900&display=swap');
        .buddy-spin { animation: buddySpin 1s linear infinite; }
        @keyframes buddySpin { to { transform: rotate(360deg); } }
        .buddy-eq { animation: buddyEq 0.7s ease-in-out infinite alternate; }
        @keyframes buddyEq { from { transform: scaleY(0.3); } to { transform: scaleY(1); } }
        .buddy-pills::-webkit-scrollbar { display: none; }
        .buddy-focus:focus-visible { outline: 3px solid #7C3AED; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .buddy-spin, .buddy-eq { animation: none; } }

        /* ── Responsive ── */
        .buddy-root, .buddy-root * { box-sizing: border-box; }
        .buddy-root { height: 100vh; height: 100dvh; -webkit-text-size-adjust: 100%; }
        .buddy-pad { padding-left: max(16px, env(safe-area-inset-left)); padding-right: max(16px, env(safe-area-inset-right)); }
        .buddy-main { min-height: 0; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
        .buddy-title { overflow: hidden; }
        .buddy-title > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .buddy-bubblecol { max-width: 82%; min-width: 0; }
        .buddy-dock { display: flex; flex-direction: column; align-items: center; gap: 12px; max-width: 760px; margin: 0 auto; width: 100%; }
        .buddy-voice { display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .buddy-micbox { position: relative; width: var(--mic); height: var(--mic); flex-shrink: 0; }
        .buddy-mic { width: var(--mic) !important; height: var(--mic) !important; }
        .buddy-root { --mic: 84px; }
        .buddy-inputrow { display: flex; gap: 8px; width: 100%; min-width: 0; }
        .buddy-statusrow { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 24px; max-width: 100%; }
        .buddy-statusrow span { min-width: 0; }
        .buddy-error { flex-wrap: wrap; }
        .buddy-error > div { min-width: 180px; }
        .buddy-popover { max-height: calc(100dvh - 90px); overflow-y: auto; }

        /* very small phones */
        @media (max-width: 380px) {
          .buddy-pad { padding-left: max(12px, env(safe-area-inset-left)); padding-right: max(12px, env(safe-area-inset-right)); }
          .buddy-header { gap: 8px !important; }
          .buddy-maplabel { display: none; }
          .buddy-eqbars { display: none !important; }
          .buddy-bubblecol { max-width: 86%; }
          .buddy-bubble { font-size: 15px !important; padding: 10px 14px !important; }
          .buddy-avatar { display: none !important; }
          .buddy-hf { font-size: 12px !important; padding: 7px 12px !important; }
        }
        /* short phones (portrait) */
        @media (max-height: 700px) and (orientation: portrait) {
          .buddy-root { --mic: 68px; }
          .buddy-eqbars, .buddy-disclaimer { display: none !important; }
          .buddy-dock { gap: 8px; }
        }
        /* landscape phones: controls sit in one row, chat gets the height */
        @media (max-height: 520px) {
          .buddy-root { --mic: 54px; }
          .buddy-dock { flex-direction: row; align-items: center; gap: 12px; max-width: none; }
          .buddy-voice { flex-direction: row; gap: 10px; flex-shrink: 0; }
          .buddy-statusrow, .buddy-disclaimer, .buddy-hflabel { display: none !important; }
          .buddy-hf { padding: 0 !important; width: 44px; height: 44px; justify-content: center; border-radius: 50% !important; }
          .buddy-inputrow { flex: 1; }
          .buddy-header { padding-top: 6px !important; padding-bottom: 6px !important; }
          .buddy-nav { padding-top: 6px !important; padding-bottom: 6px !important; }
          .buddy-foot { padding-top: 8px !important; padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px)) !important; }
          .buddy-main { padding-top: 10px !important; padding-bottom: 10px !important; }
          .buddy-bubblecol { max-width: 70%; }
        }
        /* tablets and up */
        @media (min-width: 768px) {
          .buddy-bubblecol { max-width: 72%; }
          .buddy-bubble { font-size: 17px !important; }
        }
        @media (min-width: 1100px) {
          .buddy-main, .buddy-dock { max-width: 860px !important; }
          .buddy-bubble { font-size: 18px !important; }
        }
      `}</style>

      {/* ── Header ── */}
      <header className="buddy-header buddy-pad" style={{ position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12, paddingTop: 10, paddingBottom: 10, background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid #E4E4E7' }}>
        <button className="buddy-focus" onClick={() => { stopSpeaking(); navigate('/kids/dashboard') }} aria-label="Back to map"
          style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 12, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#52525B', fontWeight: 800, fontSize: 13, fontFamily: 'inherit' }}>
          <ArrowLeft size={16} strokeWidth={2.5} /> <span className="buddy-maplabel">Map</span>
        </button>
        <div className="buddy-avatar" style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
          {(status === 'listening' || status === 'speaking') && (
            <motion.div animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }}
              style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: `3px solid ${status === 'listening' ? '#DC2626' : m.color}` }} />
          )}
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: m.tint, border: `2px solid ${m.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}>
            <Bot size={24} color={m.color} />
          </div>
        </div>
        <div className="buddy-title" style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#09090B', fontFamily: "'Syne',sans-serif", letterSpacing: '-0.3px' }}>Buddy</div>
          <div data-testid="status" aria-live="polite" style={{ fontSize: 12, fontWeight: 700, color: '#71717A' }}>{STATUS_LABEL[status]}</div>
        </div>
        <button className="buddy-focus" data-testid="voice-toggle" onClick={toggleVoice} aria-pressed={prefs.voiceOn}
          aria-label={prefs.voiceOn ? 'Turn Buddy voice off' : 'Turn Buddy voice on'}
          style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 12, border: `1.5px solid ${prefs.voiceOn ? m.color : '#E4E4E7'}`, background: prefs.voiceOn ? m.tint : '#fff', color: prefs.voiceOn ? m.color : '#A1A1AA', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {prefs.voiceOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <button className="buddy-focus" data-testid="voice-settings" onClick={() => setShowVoice(v => !v)} aria-expanded={showVoice} aria-label="Voice settings"
          style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 12, border: '1.5px solid #E4E4E7', background: showVoice ? '#F4F4F5' : '#fff', color: '#52525B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Settings size={18} />
        </button>

        <AnimatePresence>
          {showVoice && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} role="dialog" aria-label="Voice settings" className="buddy-popover"
              style={{ position: 'absolute', right: 12, top: 'calc(100% + 6px)', zIndex: 30, width: 'min(320px, calc(100vw - 24px))', background: '#fff', border: '1px solid #E4E4E7', borderRadius: 18, padding: 16, boxShadow: '0 16px 40px rgba(0,0,0,0.14)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 15, fontWeight: 900, color: '#09090B' }}>Buddy's voice</span>
                <button onClick={() => setShowVoice(false)} aria-label="Close" style={{ background: '#F4F4F5', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', display: 'flex' }}><X size={14} /></button>
              </div>

              {!canTalkBack && (
                <div style={{ fontSize: 12, fontWeight: 700, color: '#92400E', background: '#FEF3C7', borderRadius: 10, padding: '8px 10px', marginBottom: 12 }}>
                  This browser cannot read out loud, so Buddy will only show text. (Voices sent by the server still play.)
                </div>
              )}

              <div style={{ fontSize: 12, fontWeight: 800, color: '#71717A', marginBottom: 6 }}>How fast?</div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {SPEEDS.map(s => (
                  <button key={s.label} data-testid={`speed-${s.label}`} onClick={() => { setPref({ speed: s.v }); testVoice({ speed: s.v }) }} aria-pressed={prefs.speed === s.v}
                    style={{ flex: 1, padding: '8px 0', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 800, fontSize: 13, border: `2px solid ${prefs.speed === s.v ? m.color : '#E4E4E7'}`, background: prefs.speed === s.v ? m.tint : '#fff', color: prefs.speed === s.v ? m.color : '#52525B' }}>
                    {s.label}
                  </button>
                ))}
              </div>

              {voices.length > 0 && (
                <>
                  <label htmlFor="buddy-voice" style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#71717A', marginBottom: 6 }}>Pick a voice</label>
                  <select id="buddy-voice" data-testid="voice-select" value={prefs.voiceURI || ''} onChange={e => { setPref({ voiceURI: e.target.value || null }); testVoice({ voiceURI: e.target.value || null }) }}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '2px solid #E4E4E7', fontSize: 14, fontWeight: 700, fontFamily: 'inherit', background: '#fff', marginBottom: 14 }}>
                    <option value="">Buddy's best voice (automatic)</option>
                    {voices.slice(0, 10).map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
                  </select>
                </>
              )}

              <button className="buddy-focus" onClick={() => testVoice()} disabled={!canTalkBack}
                style={{ width: '100%', padding: '10px', borderRadius: 12, border: 'none', background: canTalkBack ? m.color : '#D4D4D8', color: '#fff', fontWeight: 800, fontSize: 14, cursor: canTalkBack ? 'pointer' : 'default', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Volume2 size={16} /> Hear Buddy
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Mode pills ── */}
      <nav className="buddy-pills buddy-nav buddy-pad" aria-label="Choose what to do with Buddy"
        style={{ flexShrink: 0, display: 'flex', gap: 8, paddingTop: 10, paddingBottom: 10, overflowX: 'auto', overflowY: 'hidden', WebkitOverflowScrolling: 'touch', background: '#fff', borderBottom: '1px solid #E4E4E7', scrollbarWidth: 'none' }}>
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
      <main className="buddy-main buddy-pad" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', paddingTop: 18, paddingBottom: 18, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 760, width: '100%', margin: '0 auto' }}>
        {messages.map(msg => {
          if (msg.kind === 'note') {
            return <div key={msg.id} style={{ alignSelf: 'center', fontSize: 11, fontWeight: 800, color: '#A1A1AA', background: '#F4F4F5', borderRadius: 99, padding: '4px 12px' }}>{msg.text}</div>
          }
          const isBot = msg.role === 'bot'
          const isReading = speaking?.id === msg.id
          const canListen = isBot && (canTalkBack || msg.audio)
          return (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', justifyContent: isBot ? 'flex-start' : 'flex-end', alignItems: 'flex-end', gap: 8 }}>
              {isBot && (
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: m.tint, border: `2px solid ${m.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={17} color={m.color} />
                </div>
              )}
              <div className="buddy-bubblecol" style={{ display: 'flex', flexDirection: 'column', alignItems: isBot ? 'flex-start' : 'flex-end', gap: 6 }}>
                <div className="buddy-bubble" style={{ padding: '12px 16px', fontSize: 16, lineHeight: 1.5, fontWeight: 700, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                  borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
                  background: isBot ? '#fff' : m.color, color: isBot ? '#18181B' : '#fff',
                  border: isBot ? `1px solid ${isReading ? m.color : '#E4E4E7'}` : 'none', boxShadow: isReading ? `0 0 0 3px ${m.color}22` : 'none' }}>
                  {isBot ? <BubbleText text={msg.text} active={isReading} charIndex={speaking?.charIndex} /> : msg.text}
                </div>
                {canListen && (
                  <button className="buddy-focus" data-testid="listen"
                    onClick={() => { tts.unlock(); if (isReading) stopSpeaking(); else { prefsRef.current = { ...prefsRef.current, voiceOn: true }; speakMessage(msg.id, msg.text, msg.audio, { auto: false }) } }}
                    aria-label={isReading ? 'Stop Buddy' : 'Listen to this message'}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, background: isReading ? m.color : m.tint, color: isReading ? '#fff' : m.color, border: 'none', borderRadius: 99, padding: '5px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                    {isReading ? <><Square size={11} fill="#fff" /> Stop</> : <><Volume2 size={13} /> Listen</>}
                  </button>
                )}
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
          <div role="alert" className="buddy-error" style={{ alignSelf: 'stretch', background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 16, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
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
      <footer className="buddy-foot buddy-pad" style={{ flexShrink: 0, background: '#fff', borderTop: '1px solid #E4E4E7', paddingTop: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="buddy-dock">
          {!textOnly && (
            <div className="buddy-voice">
              <div className="buddy-micbox">
                {status === 'listening' && (
                  <div aria-hidden="true" style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: 'rgba(220,38,38,0.18)', transform: `scale(${1 + level * 0.5})`, transition: 'transform 0.06s' }} />
                )}
                <motion.button className="buddy-focus buddy-mic" data-testid="mic" onClick={onMicTap} whileTap={{ scale: 0.94 }}
                  disabled={status === 'thinking'} aria-label={mic.label}
                  style={{ position: 'relative', borderRadius: '50%', border: '4px solid #fff', background: mic.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: status === 'thinking' ? 'default' : 'pointer', boxShadow: '0 10px 24px rgba(0,0,0,0.18)', transition: 'background 0.2s' }}>
                  <mic.Icon size={34} className={status === 'thinking' ? 'buddy-spin' : ''} fill={status === 'listening' ? '#fff' : 'none'} />
                </motion.button>
              </div>
              <div className="buddy-statusrow">
                <span className="buddy-eqbars"><Equalizer mode={status} level={level} color={status === 'listening' ? '#DC2626' : m.color} /></span>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#52525B', textAlign: 'center' }}>{mic.label}</span>
                <span className="buddy-eqbars"><Equalizer mode={status} level={level} color={status === 'listening' ? '#DC2626' : m.color} /></span>
              </div>
              <button className="buddy-focus buddy-hf" data-testid="handsfree" onClick={toggleHandsFree} aria-pressed={handsFree} aria-label={handsFree ? 'Hands-free is on. Tap to stop' : 'Start hands-free chat'}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 99, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 800,
                  background: handsFree ? '#0F766E' : '#fff', color: handsFree ? '#fff' : '#0F766E', border: '2px solid #0F766E' }}>
                <Headphones size={16} /> <span className="buddy-hflabel">{handsFree ? 'Hands-free is ON (tap to stop)' : 'Hands-free chat'}</span>
              </button>
            </div>
          )}

          <div className="buddy-inputrow">
            <input value={input} onChange={e => setInput(e.target.value.slice(0, MAX_TEXT_CHARS))}
              onKeyDown={e => e.key === 'Enter' && sendText(input)}
              disabled={status === 'listening'} aria-label="Type a message to Buddy"
              placeholder={textOnly ? 'Type to Buddy…' : 'Or type here…'}
              style={{ flex: 1, minWidth: 0, padding: '13px 18px', background: '#FAFAFA', border: '2px solid #E4E4E7', borderRadius: 99, fontSize: 16, fontWeight: 700, outline: 'none', fontFamily: 'inherit' }} />
            <button className="buddy-focus" data-testid="send" onClick={() => sendText(input)} disabled={busy || !input.trim()} aria-label="Send"
              style={{ width: 48, height: 48, borderRadius: '50%', border: 'none', background: busy || !input.trim() ? '#D4D4D8' : m.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: busy || !input.trim() ? 'default' : 'pointer', flexShrink: 0 }}>
              <Send size={18} />
            </button>
          </div>
          <div className="buddy-disclaimer" style={{ fontSize: 11, fontWeight: 700, color: '#A1A1AA', textAlign: 'center' }}>
            Buddy is an AI. Never share your name, address, school or phone number.
          </div>
        </div>
      </footer>
    </div>
  )
}