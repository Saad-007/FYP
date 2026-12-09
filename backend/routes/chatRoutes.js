import { Router } from 'express'
import { searchSimilarDocuments } from '../services/aiService.js'

const router = Router()

function cleanPlainText(text = '') {
  return String(text)
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[a-zA-Z]*\n?|```/g, ''))
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\s+(\d+\.)\s+/g, '\n$1 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// POST /api/chat - Main chat endpoint
router.post('/', async (req, res) => {
  try {
    console.log('📨 Chat Request:', req.body)

    const { message } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      })
    }

    console.log(`💬 Processing: "${message}"`)

    // Call RAG system
    const result = await searchSimilarDocuments(message)
    const cleanedReply = cleanPlainText(result.answer)

    console.log(`✅ Response generated`)

    return res.status(200).json({
      success: true,
      data: {
        reply: cleanedReply,
        sources: result.sources || [],
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('❌ Chat Route Error:', error)
    return res.status(500).json({
      success: false,
      error: error.message || 'Chat processing failed'
    })
  }
})

export default router


