import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { executeCode, reviewCode, getSavedSessions } from '../controllers/workspaceController.js';
import Groq from "groq-sdk";

// Groq Initialize - Make sure GROQ_API_KEY aapki .env mein majood hai
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const router = express.Router();

// Ensure workspace_sessions folder exists
const sessionDir = './workspace_sessions/';
if (!fs.existsSync(sessionDir)){
    fs.mkdirSync(sessionDir);
}

// Configure Multer for Disk Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, sessionDir),
  filename: (req, file, cb) => {
    // Save file with original name to make it easy for Python scripts to read
    cb(null, file.originalname);
  }
});
const upload = multer({ storage });

// POST /api/workspace/upload - For Pro ML Datasets
router.post('/upload', upload.single('dataset'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }
  res.status(200).json({
    success: true,
    message: 'Dataset uploaded successfully!',
    filePath: req.file.path
  });
});

// Existing routes
router.post('/execute', executeCode);
router.post('/review', reviewCode);
router.get('/sessions', getSavedSessions);

// ─── NAYI ROUTE: Voice Tutor (Whisper + Llama 3) ───
router.post('/voice-tutor', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'Audio file is missing.' });
  }

  const { codeContext } = req.body;
  const audioFilePath = req.file.path;

  try {
    // 1. Audio To Text (Whisper)
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(audioFilePath),
      model: "whisper-large-v3",
      prompt: "The user is asking a programming question about Python code.", 
      response_format: "json",
      language: "en", 
      temperature: 0.0,
    });
    
    const userQuestion = transcription.text;
    console.log("🗣️ User Asked:", userQuestion);

    if (!userQuestion || userQuestion.trim() === "") {
        return res.status(200).json({ success: true, data: { reply: "Sorry, I couldn't hear that clearly. Could you please try asking again?" }});
    }

    // 2. Text to Text Response (Llama 3)
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a helpful, concise AI Python Tutor. The user will ask a question about their code using their voice. Answer directly and naturally in 2 to 3 sentences maximum, without any markdown formatting."
        },
        {
          role: "user",
          content: `Here is my current code:\n${codeContext}\n\nMy question is: ${userQuestion}`
        }
      ],
      model: "qwen/qwen3.8-27b",
      temperature: 0.5,
      max_tokens: 150,
    });

    const aiReply = completion.choices[0]?.message?.content || "I'm having trouble analyzing this right now.";
    
    // 3. Cleanup Audio File
    fs.unlinkSync(audioFilePath);

    return res.status(200).json({
      success: true,
      data: {
        reply: aiReply,
        transcription: userQuestion
      }
    });

  } catch (error) {
    console.error("Voice Tutor Error:", error);
    if (fs.existsSync(audioFilePath)) fs.unlinkSync(audioFilePath);
    return res.status(500).json({ success: false, error: "Failed to process voice query." });
  }
});

export default router;

