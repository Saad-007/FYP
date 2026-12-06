import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import multer from 'multer'

// Import Routes
import searchRoutes from './routes/searchRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import workspaceRoutes from './routes/workspaceRoutes.js'
import eloRoutes from './routes/eloRoutes.js'

// Import Controllers
import { evaluateDrawingImage, chatWithStoryBot, processVoiceChat } from './services/aiService.js'

const app = express()

// Middlewares (Localhost + Vercel + Production CORS Fix)
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      origin.startsWith('http://localhost:') ||
      origin.endsWith('.vercel.app') ||
      origin === process.env.FRONTEND_URL
    ) {
      return callback(null, true)
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`))
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

const upload = multer({ storage: multer.memoryStorage() })

// ✅ API Routes
app.use('/api/search', searchRoutes)
app.use('/api/chat', chatRoutes) // ← CHAT ROUTE
app.use('/api/workspace', workspaceRoutes)
app.use('/api/elo', eloRoutes) // ← ADAPTIVE ELO ROUTES
console.log('✅ Workspace API: POST /api/workspace/execute')
console.log('✅ Elo API: /api/elo/record, /api/elo/dashboard/:userId, /api/elo/recommend')

// Drawing Evaluation
app.post('/api/evaluate-drawing', async (req, res) => {
  try {
    const { imageBase64, expectedCategory } = req.body

    if (!imageBase64 || !expectedCategory) {
      return res.status(400).json({ error: 'Image aur category dono zaroori hain!' })
    }

    const evaluation = await evaluateDrawingImage(imageBase64, expectedCategory)
    res.status(200).json(evaluation)

  } catch (error) {
    console.error('❌ Drawing Evaluation Error:', error)
    res.status(500).json({ error: 'Server error, please try again.' })
  }
})

// Story Chat
app.post('/api/story-chat', async (req, res) => {
  try {
    const { userText, chatHistory, botName, scenario, language } = req.body

    if (!userText) {
      return res.status(400).json({ error: 'User text missing hai!' })
    }

    const reply = await chatWithStoryBot(userText, chatHistory, botName, scenario, language)
    res.status(200).json({ reply })

  } catch (error) {
    console.error('❌ Story Chat Error:', error)
    res.status(500).json({ error: 'Server error in chat.' })
  }
})

// Story Voice
app.post('/api/story-voice', upload.single('audio'), async (req, res) => {
  try {
    const { botName, scenario, language } = req.body
    const chatHistory = JSON.parse(req.body.chatHistory || '[]')
    const audioBuffer = req.file?.buffer

    if (!req.file || !audioBuffer || audioBuffer.length === 0) {
      return res.status(400).json({ error: 'Audio file nahi mili ya empty hai!' })
    }

    console.log('🎙️ Received audio:', {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      sizeBytes: audioBuffer.length
    })

    // Tiny uploads ko transcription API par na bhejein.
    // 100 bytes sirf ek basic sanity check hai, duration guarantee nahi.
    if (audioBuffer.length < 100) {
      return res.status(400).json({
        error: 'Audio bohat chhoti hai. Dobara record karein.'
      })
    }

    const aiResponse = await processVoiceChat(audioBuffer, chatHistory, botName, scenario, language)
    res.status(200).json(aiResponse)

  } catch (error) {
    console.error('❌ Story Voice Error:', error)
    res.status(500).json({ error: 'Server error in voice chat.' })
  }
})

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: '✅ Backend is running', timestamp: new Date().toISOString() })
})

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` })
})

// Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

// Start Server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`\n🚀 ===== EduAIQuest Backend =====`)
  console.log(`✅ Server running on http://localhost:${PORT}`)
  console.log(`✅ Chat API: POST /api/chat`)
  console.log(`✅ Search API: POST /api/search`)
  console.log(`✅ Workspace API: POST /api/workspace/execute`)
  console.log(`✅ Elo API: /api/elo/*`)
  console.log(`✅ Health: GET /api/health`)
  console.log(`--------------------------------`)
  console.log(`🔑 API KEYS STATUS:`)
  console.log(`📚 GEMINI_API_KEY: ${process.env.GEMINI_API_KEY ? '✅ SET' : '❌ MISSING (RAG & Text Chat)'}`)
  console.log(`🎙️ GROQ_API_KEY:   ${process.env.GROQ_API_KEY ? '✅ SET' : '❌ MISSING (Whisper Voice)'}`)
  console.log(`================================\n`)
})

process.on('unhandledRejection', (err) => {
  console.error('\n💥 UNHANDLED REJECTION! Server crash detail:')
  console.error(err.name, err.message)
  console.error(err.stack)
})

process.on('uncaughtException', (err) => {
  console.error('\n💥 UNCAUGHT EXCEPTION! Server crash detail:')
  console.error(err.name, err.message)
  console.error(err.stack)
})