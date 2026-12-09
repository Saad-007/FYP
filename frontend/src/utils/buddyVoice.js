// src/utils/buddyVoice.js
// Voice engine for the AI Buddy: speaking (browser voices or server audio) and hearing when the child stops talking.

// ── Text → speech ────────────────────────────────────────────────────────────
// Emojis and markdown marks are replaced by spaces of the SAME length, so word positions
// in the spoken text still match the text on screen (used for the highlighted word).
export function cleanForSpeech(text) {
  return String(text)
    .replace(/[\p{Extended_Pictographic}‍️]+/gu, m => ' '.repeat(m.length))
    .replace(/[*_#`~>|]/g, ' ')
}

/** Short pieces (about one sentence) with their start position. Long texts are cut off by browsers, so we chunk. */
export function splitSpeech(text, max = 170) {
  const out = []
  const re = /[^.!?…\n]+(?:[.!?…]+|\n|$)\s*/g
  let m
  while ((m = re.exec(text))) {
    let s = m[0], start = m.index
    while (s.length > max) {
      let cut = s.lastIndexOf(' ', max)
      if (cut < 40) cut = max
      out.push({ text: s.slice(0, cut), start })
      s = s.slice(cut); start += cut
    }
    if (s.trim()) out.push({ text: s, start })
  }
  return out
}

/** Friendliest English voices first (natural/neural and well-known clear voices). */
export function rankVoices(voices) {
  const score = (v) => {
    let s = 0
    if (/natural|neural|online/i.test(v.name)) s += 5
    if (/google/i.test(v.name)) s += 4
    if (/samantha|ava|allison|aria|jenny|zira|karen|moira|serena|tessa|susan|catherine|hazel/i.test(v.name)) s += 3
    if (/^en[-_](US|GB)/i.test(v.lang)) s += 2
    if (/compact|espeak/i.test(v.name)) s -= 3
    return s
  }
  return voices.filter(v => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a))
}

const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
const guessMime = (b64) => (b64.startsWith('UklGR') ? 'audio/wav' : b64.startsWith('T2dn') ? 'audio/ogg' : 'audio/mpeg')

export class BuddyTTS {
  constructor() {
    this.token = 0
    this.audio = null
    this.unlocked = false
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
  }
  get canSpeak() { return !!this.synth && typeof SpeechSynthesisUtterance !== 'undefined' }
  getVoices() { try { return this.synth ? this.synth.getVoices() : [] } catch { return [] } }

  /** Phones only allow sound after a tap: call this inside a tap handler once. */
  unlock() {
    if (this.unlocked) return
    this.unlocked = true
    try { if (this.canSpeak) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; this.synth.speak(u) } } catch { /* ignore */ }
    try { this.audio = this.audio || new Audio(); this.audio.src = SILENT_WAV; this.audio.play().catch(() => {}) } catch { /* ignore */ }
  }

  stop() {
    this.token++
    try { this.synth?.cancel() } catch { /* ignore */ }
    if (this.audio) { this.audio.onended = null; this.audio.onerror = null; try { this.audio.pause() } catch { /* ignore */ } }
  }

  /** onEnd runs only when speech finished by itself (not when stop() was called). */
  speak(text, { voiceURI, rate = 1, pitch = 1.1, onBoundary, onEnd } = {}) {
    this.stop()
    const my = this.token
    const spoken = cleanForSpeech(text)
    const chunks = splitSpeech(spoken)
    const voice = voiceURI ? this.getVoices().find(v => v.voiceURI === voiceURI) : rankVoices(this.getVoices())[0]
    let i = 0
    const next = () => {
      if (my !== this.token) return
      if (i >= chunks.length) { onEnd?.(); return }
      const c = chunks[i++]
      const u = new SpeechSynthesisUtterance(c.text)
      if (voice) { u.voice = voice; u.lang = voice.lang }
      u.rate = rate; u.pitch = pitch
      u.onboundary = (e) => { if (my === this.token && typeof e.charIndex === 'number') onBoundary?.(c.start + e.charIndex) }
      u.onend = next
      u.onerror = (e) => { if (e?.error === 'canceled' || e?.error === 'interrupted') return; next() }
      try { this.synth.speak(u) } catch { next() }
    }
    setTimeout(next, 60) // lets a cancel() settle first (Chrome drops speech otherwise)
  }

  playAudio(base64, { rate = 1, onEnd } = {}) {
    this.stop()
    const my = this.token
    const a = this.audio || (this.audio = new Audio())
    const finish = () => { if (my === this.token) onEnd?.() }
    a.onended = finish
    a.onerror = finish
    a.src = `data:${guessMime(base64)};base64,${base64}`
    a.playbackRate = rate
    a.play().catch(finish) // blocked or broken audio: carry on
  }
}

// ── Hearing: knows when the child started and stopped talking ────────────────
export function createVad(stream, { onLevel, onSpeech, onSilence, silenceMs = 1400, noSpeechMs = 8000, minSpeechMs = 350 } = {}) {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!AC) return { unsupported: true, stop() {} }
  const ctx = new AC()
  ctx.resume?.().catch(() => {})
  const src = ctx.createMediaStreamSource(stream)
  const an = ctx.createAnalyser()
  an.fftSize = 1024
  src.connect(an)
  const buf = new Float32Array(an.fftSize)
  const t0 = performance.now()
  let noise = 0.01, calib = [], speechStart = null, lastLoud = 0, detected = false, done = false, lastEmit = 0

  const timer = setInterval(() => {
    if (done) return
    an.getFloatTimeDomainData(buf)
    let sum = 0
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
    const rms = Math.sqrt(sum / buf.length)
    const now = performance.now()
    if (now - t0 < 400) { calib.push(rms); noise = calib.reduce((a, b) => a + b, 0) / calib.length } // room noise
    const thr = Math.max(0.025, noise * 2.5)
    if (rms > thr) {
      lastLoud = now
      if (speechStart == null) speechStart = now
      if (!detected && now - speechStart >= minSpeechMs) { detected = true; onSpeech?.() }
    } else if (!detected && speechStart != null && now - lastLoud > 200) speechStart = null // a short click, not speech
    if (detected && now - lastLoud > silenceMs) { finish(); onSilence?.('silence'); return }
    if (!detected && now - t0 > noSpeechMs) { finish(); onSilence?.('nospeech'); return }
    if (now - lastEmit > 50) { lastEmit = now; onLevel?.(Math.min(1, rms * 8)) }
  }, 50)

  function finish() { if (done) return; done = true; clearInterval(timer); try { src.disconnect(); ctx.close() } catch { /* ignore */ } }
  return { stop: finish, heard: () => detected }
}
