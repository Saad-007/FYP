import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as Icons from 'lucide-react'
import { Mic, Square, Send, Trophy, User, Play, Loader2, Sparkles, Lock, MessageSquare } from 'lucide-react'
import { XP_MAP } from '../../../data/kids/zoneData'

const DynamicIcon = ({ name, size = 20, color = 'currentColor', ...props }) => {
  const IconComponent = Icons[name] || Icons.Bot
  return <IconComponent size={size} color={color} {...props} />
}

// Smart fallback responses for endless chatting if backend server is offline
const ENDLESS_FALLBACK_REPLIES = [
  "Whoa, that is such a smart thought! Tell me more about what you think! 🌟",
  "SubhanAllah! You know so much about technology! What else can AI do in this situation? 🤖",
  "Haha, I love chatting with you! Ask me another question or tell me your next idea! 🚀",
  "Zabardast! My neural network is learning so much from you today! Keep going! 🧠✨"
]

export default function StoryTask({ zone, data, onComplete }) {
  const mode = data?.mode || 'voice'
  const isVoiceMode = mode === 'voice'
  const isChoiceMode = mode === 'choice'

  // Minimum 3 to 4 messages required before user is allowed to move forward
  const MIN_REQUIRED_TURNS = isChoiceMode ? (data?.rounds?.length || 2) : (data?.minTurns || 4)

  const [lang, setLang] = useState('en')
  const [messages, setMessages] = useState([
    { role: 'bot', text: data?.prompts?.[0] || data?.rounds?.[0]?.prompt || "Assalam-o-Alaikum! Let's chat!", id: 0, audioUrl: null }
  ])
  const [input, setInput] = useState('')
  const [recording, setRecording] = useState(false)
  const [canComplete, setCanComplete] = useState(false) // True once 4 messages are done, but chat stays open!
  const [processing, setProcessing] = useState(false)
  const [turnCount, setTurnCount] = useState(0)
  const [lockWarning, setLockWarning] = useState(false)

  // ── CHOICE MODE STATE ──
  const [roundIndex, setRoundIndex] = useState(0)
  const [wrongOptionId, setWrongOptionId] = useState(null)
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const bottomRef = useRef(null)

  // ── RESET ON ZONE CHANGE ──
  useEffect(() => {
    const firstMsg = mode === 'choice' ? data?.rounds?.[0]?.prompt : data?.prompts?.[0]
    setMessages([{ role: 'bot', text: firstMsg || "Hello friend! Let's talk!", id: 0, audioUrl: null }])
    setTurnCount(0)
    setCanComplete(false)
    setProcessing(false)
    setInput('')
    setRoundIndex(0)
    setWrongOptionId(null)
    setAnsweredCorrectly(false)
    setLockWarning(false)
  }, [data, mode])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, processing])

  // ── DYNAMIC CONVERSATION HANDLER (Supports Endless Chatting!) ──
  const advanceConversation = (backendReplyText = null, botAudioUrl = null) => {
    setTurnCount(prev => {
      const nextTurn = prev + 1
      const prompts = data?.prompts || []

      // Use real AI backend reply if available; otherwise use scripted prompt or endless smart fallback
      let fallbackText = prompts[nextTurn]
      if (!fallbackText) {
        fallbackText = ENDLESS_FALLBACK_REPLIES[(nextTurn - prompts.length) % ENDLESS_FALLBACK_REPLIES.length]
      }

      const finalReply = backendReplyText || fallbackText

      setMessages(m => [...m, { role: 'bot', text: finalReply, audioUrl: botAudioUrl, id: Date.now() + 1 }])

      // Unlock "Finish & Move On" ONLY after reaching MIN_REQUIRED_TURNS (4 turns)
      if (nextTurn >= MIN_REQUIRED_TURNS) {
        setCanComplete(true)
      }
      return nextTurn
    })
  }

  // ── TEXT OR MAGIC-WORD SUBMIT ──
  const submitText = async (text) => {
    if (!text.trim() || processing) return
    const newUserMsg = { role: 'user', text, id: Date.now() }

    setMessages(p => [...p, newUserMsg])
    setInput('')
    setProcessing(true)
    setLockWarning(false)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/story-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText: text,
          chatHistory: [...messages, newUserMsg].slice(0, -1).map(m => ({ role: m.role, text: m.text })),
          botName: data?.botName || "AI",
          scenario: data?.scenario || "Educational AI conversation for kids",
          language: lang
        })
      })
      if (!response.ok) throw new Error('Backend error')
      const aiData = await response.json()
      advanceConversation(aiData.reply)
    } catch {
      advanceConversation(null)
    } finally {
      setProcessing(false)
    }
  }

  // ── VOICE RECORDING ──
  const toggleRecording = async () => {
    if (recording) {
      stopRecording()
    } else {
      await startRecording()
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        if (audioBlob.size < 400) {
          setProcessing(false)
          return
        }
        const userAudioUrl = URL.createObjectURL(audioBlob)
        const newUserMsg = { role: 'user', text: "🎤 Voice Message", audioUrl: userAudioUrl, id: Date.now() }

        setMessages(p => [...p, newUserMsg])
        setProcessing(true)
        setLockWarning(false)
        await sendAudioToBackend(audioBlob, newUserMsg)
      }

      mediaRecorder.start()
      setRecording(true)
    } catch {
      alert("Microphone access not available! Please use the text box or magic word buttons below.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop()
      setRecording(false)
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
    }
  }

  const sendAudioToBackend = async (audioBlob, newUserMsg) => {
    const formData = new FormData()
    formData.append('audio', audioBlob, 'user_voice.webm')
    formData.append('botName', data?.botName || "AI")
    formData.append('scenario', data?.scenario || "Chatting")
    formData.append('language', lang)

    const history = [...messages, newUserMsg].slice(0, -1).map(m => ({ role: m.role, text: m.text }))
    formData.append('chatHistory', JSON.stringify(history))

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/story-voice`, {
        method: 'POST',
        body: formData
      })
      if (!response.ok) throw new Error('Voice route error')

      const aiData = await response.json()
      const botAudioUrl = aiData.audioBase64 ? `data:audio/mp3;base64,${aiData.audioBase64}` : null

      if (botAudioUrl) {
        const audio = new Audio(botAudioUrl)
        audio.play().catch(() => {})
      }
      advanceConversation(aiData.replyText, botAudioUrl)
    } catch {
      advanceConversation(null, null)
    } finally {
      setProcessing(false)
    }
  }

  // ── CHOICE MODE LOGIC ──
  const handleOptionTap = (option) => {
    if (answeredCorrectly) return
    if (!option.correct) {
      setWrongOptionId(option.id)
      setTimeout(() => setWrongOptionId(null), 700)
      return
    }

    setAnsweredCorrectly(true)
    setMessages(p => [...p, { role: 'user', text: option.label, id: Date.now() }])
    setTurnCount(t => t + 1)

    const rounds = data?.rounds || []
    const isLastRound = roundIndex >= rounds.length - 1

    setTimeout(() => {
      if (isLastRound) {
        setMessages(p => [...p, { role: 'bot', text: "Shabash! You answered all rounds! You can now chat freely with me below or tap Finish Task! 🌟", id: Date.now() + 1 }])
        setCanComplete(true)
      } else {
        const nextRound = rounds[roundIndex + 1]
        setMessages(p => [...p, { role: 'bot', text: nextRound.prompt, id: Date.now() + 1 }])
        setRoundIndex(r => r + 1)
        setAnsweredCorrectly(false)
      }
    }, 800)
  }

  const handleTryMoveForward = () => {
    if (canComplete) {
      onComplete()
    } else {
      setLockWarning(true)
      setTimeout(() => setLockWarning(false), 2500)
    }
  }

  const playAudio = (url) => {
    if (url) new Audio(url).play()
  }

  const currentOptions = isChoiceMode && !canComplete ? (data?.rounds?.[roundIndex]?.options || []) : []
  const remainingMsgs = Math.max(0, MIN_REQUIRED_TURNS - turnCount)

  return (
    <div className="story-task-wrapper" style={{ margin: '-32px', padding: '20px 18px', borderRadius: '32px', background: 'linear-gradient(180deg, #B2D8D8 0%, #E9DCA3 100%)', minHeight: '750px', display: 'flex', flexDirection: 'column', position: 'relative' }}>

      <style>{`
        .spin-animation { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        .shake { animation: shake 0.35s ease; }
      `}</style>

      {/* ── TOP STATUS & PROGRESS BAR (Locks navigation until 4 messages are completed) ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50, marginBottom: 12,
        background: canComplete ? '#DCFCE7' : '#ffffff',
        border: `2px solid ${canComplete ? '#22C55E' : lockWarning ? '#EF4444' : '#E5E7EB'}`,
        borderRadius: 20, padding: '10px 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
        boxShadow: '0 6px 18px rgba(0,0,0,0.08)', transition: 'all 0.3s'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {canComplete ? (
            <Trophy size={20} color="#16A34A" />
          ) : (
            <MessageSquare size={18} color="#6366F1" />
          )}
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: canComplete ? '#166534' : '#1F2937' }}>
              {canComplete
                ? `🎉 Goal Reached! (+${XP_MAP.story} XP) — Keep chatting or move on!`
                : `Chat Progress: ${turnCount} / ${MIN_REQUIRED_TURNS} Messages`}
            </div>
            {!canComplete && (
              <div style={{ fontSize: 11, fontWeight: 700, color: lockWarning ? '#DC2626' : '#6B7280' }}>
                {lockWarning
                  ? `⚠️ Send ${remainingMsgs} more message${remainingMsgs > 1 ? 's' : ''} to unlock Next Task!`
                  : `Send ${remainingMsgs} more message${remainingMsgs > 1 ? 's' : ''} to unlock Next Task`}
              </div>
            )}
          </div>
        </div>

        {/* Finish / Locked Button */}
        <motion.button
          className={lockWarning ? 'shake' : ''}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleTryMoveForward}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: canComplete ? 'linear-gradient(90deg, #16A34A, #059669)' : '#F3F4F6',
            color: canComplete ? '#ffffff' : '#6B7280',
            border: canComplete ? 'none' : '1.5px solid #D1D5DB',
            borderRadius: 99, padding: '8px 16px', fontSize: 12, fontWeight: 900,
            cursor: canComplete ? 'pointer' : 'not-allowed',
            boxShadow: canComplete ? '0 4px 12px rgba(22,163,74,0.3)' : 'none'
          }}
        >
          {canComplete ? (
            <>Finish Task ➜</>
          ) : (
            <><Lock size={13} /> Locked ({turnCount}/{MIN_REQUIRED_TURNS})</>
          )}
        </motion.button>
      </div>

      {/* ── Title & Language Toggle ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1A1A1A', margin: 0, fontFamily: "'Syne',serif" }}>
          {isVoiceMode ? `🎙️ Walkie-Talkie with ${data?.botName || "AI"}` : isChoiceMode ? `🤔 Help ${data?.botName || "AI"} Decide!` : `💬 Chat with ${data?.botName || "AI"}`}
        </h2>

        <button
          onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
          style={{ padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', background: '#fff', color: '#7C3AED', fontWeight: 800, fontSize: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          Language: {lang === 'en' ? '🇬🇧 English' : '🇵🇰 اردو'}
        </button>
      </div>

      <p style={{ fontSize: 12, fontWeight: 800, color: '#374151', margin: '0 0 12px' }}>
        {data?.scenario}
      </p>

      {/* ── Chat Window ── */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 16, paddingRight: 4 }}>
        {messages.map(msg => (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', justifyContent: msg.role === 'bot' ? 'flex-start' : 'flex-end', gap: 10, alignItems: 'flex-end' }}>
            {msg.role === 'bot' && (
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '2px solid #fff' }}>
                <DynamicIcon name={data?.botAvatar || 'Bot'} size={20} color="#1E3A8A" />
              </div>
            )}

            <div className="chat-bubble" style={{
              maxWidth: '78%', padding: '14px 18px', borderRadius: msg.role === 'bot' ? '20px 20px 20px 4px' : '20px 20px 4px 20px',
              background: msg.role === 'bot' ? '#ffffff' : 'linear-gradient(90deg, #EC4899, #8B5CF6)', color: msg.role === 'bot' ? '#1F2937' : '#ffffff',
              fontSize: 14, fontWeight: 800, boxShadow: '0 4px 12px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 10
            }}>
              <span>{msg.text}</span>
              {msg.audioUrl && (
                <button onClick={() => playAudio(msg.audioUrl)} style={{ background: '#F3E8FF', border: 'none', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#7C3AED', flexShrink: 0 }}>
                  <Play size={14} style={{ marginLeft: 2 }} />
                </button>
              )}
            </div>

            {msg.role === 'user' && (
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FBCFE8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '2px solid #fff' }}>
                <User size={18} color="#9D174D" />
              </div>
            )}
          </motion.div>
        ))}

        {processing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ background: '#ffffff', borderRadius: '20px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Loader2 size={16} className="spin-animation" color="#7C3AED" />
              <span style={{ fontSize: 12, fontWeight: 800, color: '#6B7280' }}>{data?.botName || 'AI'} is thinking...</span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} style={{ height: 10 }} />
      </div>

      {/* ── CHOICE MODE BUTTONS (While rounds are active) ── */}
      {isChoiceMode && !canComplete && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {currentOptions.map(option => {
            const isWrong = wrongOptionId === option.id
            return (
              <motion.button
                key={option.id}
                className={isWrong ? 'shake' : ''}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => handleOptionTap(option)}
                disabled={answeredCorrectly}
                style={{
                  width: '100%', padding: '15px 18px', borderRadius: 18, textAlign: 'left',
                  background: isWrong ? '#FEE2E2' : '#ffffff',
                  border: `2.5px solid ${isWrong ? '#EF4444' : '#E4E4E7'}`,
                  fontSize: 14, fontWeight: 800, color: '#1F2937', cursor: answeredCorrectly ? 'default' : 'pointer',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                }}>
                {option.label}
              </motion.button>
            )
          })}
        </div>
      )}

      {/* ── VOICE & TEXT CONTROLS (ALWAYS STAY OPEN EVEN AFTER COMPLETION!) ── */}
      {(!isChoiceMode || canComplete) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
          {/* Magic Keyword Chips */}
          {data?.keywords?.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(255,255,255,0.65)', padding: '8px 12px', borderRadius: 16 }}>
              <span style={{ fontSize: 11, fontWeight: 900, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Sparkles size={13} color="#7C3AED" /> Quick Ideas:
              </span>
              {data.keywords.map(kw => (
                <button
                  key={kw}
                  onClick={() => submitText(kw)}
                  disabled={processing}
                  style={{ background: '#EEF2FF', color: '#4338CA', border: '1.5px solid #C7D2FE', borderRadius: 99, padding: '4px 12px', fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'capitalize' }}
                >
                  "{kw}"
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <motion.button
              onClick={toggleRecording}
              whileTap={{ scale: 0.95 }}
              style={{
                flex: 1, minWidth: 160, padding: '14px 18px', borderRadius: 30,
                background: recording ? '#EF4444' : 'linear-gradient(90deg, #9333EA, #6366F1)',
                color: '#fff', border: 'none', fontSize: 14, fontWeight: 900,
                display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8,
                boxShadow: '0 8px 20px rgba(99,102,241,0.3)', cursor: 'pointer'
              }}
            >
              {recording ? <><Square size={18} fill="#fff" /> Tap to Send Voice</> : <><Mic size={20} /> Tap to Speak</>}
            </motion.button>

            <div style={{ display: 'flex', flex: 1.4, minWidth: 200, gap: 6 }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submitText(input)}
                placeholder="Ask anything or type your reply..."
                style={{ flex: 1, padding: '14px 16px', background: '#ffffff', border: '2px solid #E5E7EB', borderRadius: 30, fontSize: 13, fontWeight: 800, outline: 'none' }}
              />
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => submitText(input)}
                disabled={processing}
                style={{ width: 48, height: 48, borderRadius: '50%', background: '#10B981', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', cursor: 'pointer', flexShrink: 0 }}
              >
                <Send size={18} />
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}