import "dotenv/config";
import { pipeline } from "@xenova/transformers";
import { supabase } from "../config/supabase.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as googleTTS from "google-tts-api";
import * as tf from "@tensorflow/tfjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { tmpdir } from "os";
import OpenAI from "openai";
import { createRequire } from "module";

// ✅ Kid-safe system prompts per AI Buddy mode
import { buildSystemPrompt } from "./buddyPrompts.js";

const require = createRequire(import.meta.url);
const Jimp = require("jimp");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── PRIMARY: OPENAI CLIENT (KIDS = gpt-4o-mini, PRO = gpt-6.1-terra) ──────
const openaiApiKey = process.env.OPENAI_API_KEY
  ? process.env.OPENAI_API_KEY.trim()
  : "";
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

const KIDS_MODEL = (process.env.OPENAI_KIDS_MODEL || "gpt-4o-mini").trim();
const PRO_MODEL = (process.env.OPENAI_PRO_MODEL || "gpt-6.1-terra").trim();

// ─── SECONDARY FALLBACKS: GROQ & GEMINI ─────────────────────────────────────
const groqApiKey = process.env.GROQ_API_KEY
  ? process.env.GROQ_API_KEY.trim()
  : "";
const groq = groqApiKey
  ? new OpenAI({
      apiKey: groqApiKey,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null;

const cleanGeminiKey = process.env.GEMINI_API_KEY
  ? process.env.GEMINI_API_KEY.trim()
  : "";
const genAI = cleanGeminiKey ? new GoogleGenerativeAI(cleanGeminiKey) : null;

// ─── UNIFIED TEXT GENERATOR (OPENAI PRIMARY + SILENT FALLBACK) ──────────────
async function generateAIText({
  prompt,
  systemInstruction = "You are an intelligent AI tutor for EduAIQuest.",
  track = "pro",
  temperature,
  maxTokens,
}) {
  const isKids = String(track).toLowerCase() === "kids";
  const resolvedTemp = temperature ?? (isKids ? 0.7 : 0.4);
  const resolvedMaxTokens = maxTokens ?? (isKids ? 300 : 750);

  // 1. Primary: OpenAI
  if (openai) {
    const openaiCandidates = isKids
      ? [KIDS_MODEL, "gpt-6-luna", "gpt-4o-mini"]
      : [PRO_MODEL, "gpt-4o-mini", "gpt-6-luna"];

    for (const modelName of [...new Set(openaiCandidates.filter(Boolean))]) {
      try {
        const supportsCustomTemp = !/^(gpt-6|gpt-5|o1|o3|o4)/i.test(modelName);
        const completion = await openai.chat.completions.create({
          model: modelName,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: prompt },
          ],
          ...(supportsCustomTemp ? { temperature: resolvedTemp } : {}),
          max_completion_tokens: resolvedMaxTokens,
        });
        const reply = completion.choices?.[0]?.message?.content?.trim();
        if (reply) return reply;
      } catch (err) {
        console.warn(`⚠️ OpenAI (${modelName}) failed, trying next:`, err.message);
      }
    }
  }

  // 2. Emergency Fallback 1: Groq
  if (groq) {
    for (const modelName of ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]) {
      try {
        const completion = await groq.chat.completions.create({
          model: modelName,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: prompt },
          ],
          temperature: resolvedTemp,
          max_tokens: resolvedMaxTokens,
        });
        const reply = completion.choices?.[0]?.message?.content?.trim();
        if (reply) return reply;
      } catch (err) {
        console.warn(`⚠️ Groq fallback (${modelName}) failed:`, err.message);
      }
    }
  }

  // 3. Emergency Fallback 2: Gemini
  if (genAI) {
    const geminiCandidates = [
      process.env.GEMINI_MODEL,
      "gemini-3.8-flash",
      "gemini-3.6-flash",
      "gemini-2.5-flash",
    ].filter(Boolean);

    for (const modelName of geminiCandidates) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(`${systemInstruction}\n\n${prompt}`);
        const text = result.response.text()?.trim();
        if (text) return text;
      } catch (err) {
        console.warn(`⚠️ Gemini fallback (${modelName}) failed:`, err.message);
      }
    }
  }

  throw new Error("All AI providers are temporarily offline.");
}

export const generateWithFallback = async (
  prompt,
  systemInstruction = "You are an intelligent AI tutor for EduAIQuest.",
  options = {}
) => {
  try {
    return await generateAIText({
      prompt,
      systemInstruction,
      track: options.track || "pro",
      temperature: options.temperature,
      maxTokens: options.maxTokens,
    });
  } catch (error) {
    console.error("AI Error:", error.message);
    throw new Error("AI Service is temporarily offline.");
  }
};

// ─── PRO TRACK: LOCAL EMBEDDINGS + PGVECTOR RAG TUTOR ───────────────────────
let cachedPipeline = null;

async function getPipeline() {
  if (!cachedPipeline) {
    console.log("⏳ Loading embedding model...");
    cachedPipeline = await pipeline("feature-extraction", "Supabase/gte-small");
  }
  return cachedPipeline;
}

export const searchSimilarDocuments = async (query, track = null) => {
  const generateEmbedding = await getPipeline();
  const output = await generateEmbedding(query, {
    pooling: "mean",
    normalize: true,
  });
  const queryEmbedding = Array.from(output.data);

  const { data, error } = await supabase.rpc("match_pro_documents", {
    query_embedding: queryEmbedding,
    match_threshold: 0.35,
    match_count: 4,
    filter_track: track,
  });

  if (error) throw error;

  if (!data || data.length === 0) {
    return {
      answer:
        "I could not find matching theory notes for this query in the 30-lab curriculum database.",
      sources: [],
    };
  }

  const contextText = data.map((doc) => doc.content).join("\n\n---\n\n");
  const prompt = `Answer the user's question clearly and concisely based on the provided curriculum context.
If something is outside the context, clearly note what comes from the course context vs general explanation without inventing facts.

Context:
${contextText}

User Question: ${query}`;

  const answer = await generateAIText({
    prompt,
    systemInstruction:
      "You are an intelligent and professional AI tutor for EduAIQuest.",
    track: "pro",
  });

  return { answer, sources: data };
};

// ─── KIDS TRACK: TENSORFLOW.JS CNN DRAWING EVALUATOR ────────────────────────
let aiModel;
let categories = [];

async function loadTensorFlowModel() {
  try {
    const rootDir = path.join(__dirname, "..");
    const categoriesPath = path.join(rootDir, "categories_list.json");
    if (!fs.existsSync(categoriesPath)) {
      console.warn("⚠️ categories_list.json not found, skipping drawing model load.");
      return;
    }
    categories = JSON.parse(fs.readFileSync(categoriesPath, "utf8"));

    const customLoader = {
      load: async () => {
        const modelDir = path.join(rootDir, "tfjs_drawing_model");
        const jsonPath = path.join(modelDir, "model.json");
        const modelJson = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
        const weightSpecs = [];
        const buffers = [];
        for (const manifest of modelJson.weightsManifest) {
          weightSpecs.push(...manifest.weights);
          for (const fileName of manifest.paths) {
            const binPath = path.join(modelDir, fileName);
            const buf = fs.readFileSync(binPath);
            buffers.push(new Uint8Array(buf));
          }
        }
        const totalLength = buffers.reduce((acc, b) => acc + b.length, 0);
        const weightData = new Uint8Array(totalLength);
        let offset = 0;
        for (const b of buffers) {
          weightData.set(b, offset);
          offset += b.length;
        }
        return {
          modelTopology: modelJson.modelTopology,
          weightSpecs: weightSpecs,
          weightData: weightData.buffer,
        };
      },
    };

    aiModel = await tf.loadGraphModel(customLoader);
    console.log("✅ TensorFlow Drawing Model Loaded (GraphModel) via Pure JS!");
  } catch (error) {
    console.error("❌ TensorFlow Model load error:", error);
  }
}
loadTensorFlowModel();

export const evaluateDrawingImage = async (imageBase64, expectedCategory) => {
  if (!aiModel) throw new Error("AI Model is still loading.");

  try {
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const imageBuffer = Buffer.from(base64Data, "base64");
    const image = await Jimp.read(imageBuffer);

    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
      if (this.bitmap.data[idx] > 200) {
        this.bitmap.data[idx] = 255;
        this.bitmap.data[idx + 1] = 255;
        this.bitmap.data[idx + 2] = 255;
      }
    });

    image.autocrop();

    const maxDim = Math.max(image.bitmap.width, image.bitmap.height);
    const paddedSize = Math.floor(maxDim * 1.15);
    const squareImg = new Jimp(paddedSize, paddedSize, 0xffffffff);
    const xOffset = Math.floor((paddedSize - image.bitmap.width) / 2);
    const yOffset = Math.floor((paddedSize - image.bitmap.height) / 2);
    squareImg.composite(image, xOffset, yOffset);

    squareImg.resize(28, 28, Jimp.RESIZE_BICUBIC).greyscale();

    const values = new Float32Array(28 * 28);
    let i = 0;
    squareImg.scan(0, 0, 28, 28, function (x, y, idx) {
      const pixelValue = this.bitmap.data[idx];
      const inverted = 255 - pixelValue;
      values[i++] = inverted > 30 ? 1.0 : 0.0;
    });

    const tensor = tf.tensor4d(values, [1, 28, 28, 1]);
    const predictions = aiModel.predict(tensor);
    const probabilities = await predictions.data();
    const bestMatchIndex = predictions.argMax(1).dataSync()[0];

    const rawCategory = categories[bestMatchIndex] || "";
    const predictedCategory = rawCategory.split("/").pop().replace(/_/g, " ");
    const confidenceScore = Math.round(probabilities[bestMatchIndex] * 100);

    tensor.dispose();
    predictions.dispose();

    console.log(
      `🧠 Backend CNN Guessed: ${predictedCategory} (${confidenceScore}%) | Expected: ${expectedCategory}`
    );

    const isCorrect = predictedCategory
      .toLowerCase()
      .includes(String(expectedCategory || "").toLowerCase());

    return {
      isCorrect: isCorrect || confidenceScore > 65,
      score: confidenceScore,
      predicted: predictedCategory,
      feedback: `It looks like a ${predictedCategory} to me!`,
    };
  } catch (error) {
    console.error("❌ TensorFlow Evaluation Error:", error);
    throw new Error("Drawing check fail ho gaya.");
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// AI BUDDY: shared text + voice brain (OpenAI gpt-4o-mini + Kid-Safe Guard)
// ─────────────────────────────────────────────────────────────────────────────

const BLOCKED_REPLY = "Let's talk about something different. What else are you curious about?";

const cleanBotName = (name) =>
  String(name || "Buddy").replace(/[^\w ]/g, "").slice(0, 30) || "Buddy";

const formatHistory = (chatHistory, botName) =>
  (Array.isArray(chatHistory) ? chatHistory : [])
    .slice(-12)
    .map(
      (m) =>
        `${m.role === "bot" ? botName : "Child"}: ${String(m.text || "").slice(0, 500)}`
    )
    .join("\n");

// One shared brain for text and voice. The SERVER owns the system prompt (buddyPrompts.js).
const generateBuddyReply = async ({ userText, chatHistory, botName, mode, language }) => {
  const name = cleanBotName(botName);
  const sanitizedInput = String(userText || "").slice(0, 500);
  const langRule =
    language === "ur"
      ? "Reply strictly in native Urdu script (اردو)."
      : "Reply strictly in English.";

  // Free OpenAI Moderation check to enforce kid-safe redirection
  if (openai && sanitizedInput.trim()) {
    try {
      const mod = await openai.moderations.create({ input: sanitizedInput });
      if (mod.results?.[0]?.flagged) {
        return BLOCKED_REPLY;
      }
    } catch {
      // Ignore moderation network hiccups and proceed with kid-safe system prompt
    }
  }

  const systemInstruction = `${buildSystemPrompt(mode)}\nYour name is ${name}. ${langRule}`;
  const prompt =
    `Conversation so far:\n${formatHistory(chatHistory, name)}\n\n` +
    `The child just said: "${sanitizedInput}"\n\nReply as ${name}.`;

  try {
    console.log(`💬 Chatting with OpenAI Kids (${name}) in ${language}...`);
    const raw = await generateAIText({
      prompt,
      systemInstruction,
      track: "kids",
    });
    const text = raw.replace(/[*_#`]/g, "").trim();
    return text || BLOCKED_REPLY;
  } catch (err) {
    if (/SAFETY|blocked|refus/i.test(String(err?.message))) return BLOCKED_REPLY;
    throw err;
  }
};

// ─── KIDS TRACK: STORY BOT (TEXT CHAT — gpt-4o-mini) ────────────────────────
export const chatWithStoryBot = async (
  userText,
  chatHistory,
  botName,
  scenario, // kept for compatibility; system prompt is owned by buddyPrompts.js
  language = "en",
  mode
) => {
  try {
    return await generateBuddyReply({ userText, chatHistory, botName, mode, language });
  } catch (error) {
    console.error("❌ Story Chat AI Error:", error.message);
    throw new Error("Chat generate karne mein masla aaya.");
  }
};

// ─── KIDS TRACK: VOICE STORY BOT (WHISPER STT + gpt-4o-mini + GOOGLE TTS) ────
// Whisper needs the right file extension. Safari records mp4/m4a, Chrome records webm.
const detectAudioExt = (buf) => {
  if (buf.length > 12 && buf.toString("ascii", 4, 8) === "ftyp") return "m4a";
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3)
    return "webm";
  if (buf.toString("ascii", 0, 4) === "OggS") return "ogg";
  return "webm";
};

// google-tts-api rejects text over 200 chars with getAudioBase64, so split and join the mp3 parts.
// TTS is an unofficial service and can fail: return null audio and let the text still show.
const textToSpeech = async (text, lang) => {
  try {
    const parts = await googleTTS.getAllAudioBase64(text, {
      lang,
      slow: false,
      host: "https://translate.google.com",
      splitPunct: ",.?!",
    });
    return Buffer.concat(parts.map((p) => Buffer.from(p.base64, "base64"))).toString(
      "base64"
    );
  } catch (err) {
    console.error("⚠️ TTS failed:", err.message);
    return null;
  }
};

export const processVoiceChat = async (
  audioBuffer,
  chatHistory,
  botName,
  scenario, // kept for compatibility
  language = "en",
  mode
) => {
  let tempFilePath;

  try {
    if (!groq && !openai) {
      throw new Error("Audio transcription API key missing in environment.");
    }

    if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length < 5000) {
      const e = new Error("Audio too short");
      e.code = "NO_SPEECH";
      throw e;
    }

    tempFilePath = path.join(
      tmpdir(),
      `voice_${Date.now()}.${detectAudioExt(audioBuffer)}`
    );
    fs.writeFileSync(tempFilePath, audioBuffer);

    let userText = "";
    if (groq) {
      const transcription = await groq.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: "whisper-large-v3",
        language: language === "ur" ? "ur" : "en",
      });
      userText = (transcription.text || "").trim();
    } else {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: "gpt-4o-mini-transcribe",
        language: language === "ur" ? "ur" : "en",
      });
      userText = (transcription.text || "").trim();
    }

    // Don't log what the child said (privacy). Silence can also come back as empty text.
    if (userText.length < 2) {
      const e = new Error("No speech detected");
      e.code = "NO_SPEECH";
      throw e;
    }

    const replyText = await generateBuddyReply({
      userText,
      chatHistory,
      botName,
      mode,
      language,
    });
    const audioBase64 = await textToSpeech(replyText, language);

    return { replyText, audioBase64, transcript: userText };
  } catch (error) {
    if (error.code === "NO_SPEECH") throw error;
    console.error("❌ Whisper/Voice Pipeline Error:", error.message);
    throw new Error("Voice process fail ho gaya.");
  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
  }
};

