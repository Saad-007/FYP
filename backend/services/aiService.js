import "dotenv/config";
import { pipeline } from "@xenova/transformers";
import { supabase } from "../config/supabase.js";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import * as googleTTS from "google-tts-api";
import * as tf from "@tensorflow/tfjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { tmpdir } from "os";

// ✅ OpenAI import ko aise update karein:
import OpenAI, { toFile } from "openai";
import { createRequire } from "module";

// ✅ Kid-safe system prompts per AI Buddy mode
import { buildSystemPrompt } from "./buddyPrompts.js";

const require = createRequire(import.meta.url);
const Jimp = require("jimp");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ... (GenAI aur Groq ka code yahan rakhne dein) ...
const cleanApiKey = process.env.GEMINI_API_KEY
  ? process.env.GEMINI_API_KEY.trim()
  : "";
const genAI = new GoogleGenerativeAI(cleanApiKey);

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export const generateWithFallback = async (
  prompt,
  systemInstruction = "You are an intelligent AI tutor for EduAIQuest."
) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const fullPrompt = `${systemInstruction}\n\n${prompt}`;
    const result = await model.generateContent(fullPrompt);
    return result.response.text();
  } catch (error) {
    console.error("AI Error:", error.message);
    throw new Error("AI Service is temporarily offline.");
  }
};

let cachedPipeline = null;

async function getPipeline() {
  if (!cachedPipeline) {
    console.log("⏳ Loading embedding model...");
    cachedPipeline = await pipeline("feature-extraction", "Supabase/gte-small");
  }
  return cachedPipeline;
}

export const searchSimilarDocuments = async (query) => {
  const generateEmbedding = await getPipeline();
  const output = await generateEmbedding(query, {
    pooling: "mean",
    normalize: true,
  });
  const queryEmbedding = Array.from(output.data);

  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: queryEmbedding,
    match_threshold: 0.5,
    match_count: 3,
  });

  if (error) throw error;

  if (!data || data.length === 0) {
    return {
      answer:
        "Sorry, mujhe is course material mein is sawal ka jawab nahi mila.",
      sources: [],
    };
  }

  const contextText = data.map((doc) => doc.content).join("\n\n"); // 4. Gemini model load karein

  const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
  const prompt = `
  You are an intelligent and professional AI tutor for EduAIQuest. 
  Answer the user's question clearly and concisely, based ONLY on the provided context. 
  If the answer is not present in the context, politely state that the information is not available in the current course materials. Do not invent or hallucinate information.
  Respond strictly in professional English.

  Context:
  ${contextText}

  User Question: ${query}
  `;

  const result = await model.generateContent(prompt);
  return { answer: result.response.text(), sources: data };
};

let aiModel;
let categories = [];

async function loadTensorFlowModel() {
  try {
    const rootDir = path.join(__dirname, "..");
    const categoriesPath = path.join(rootDir, "categories_list.json"); // Load categories normally
    categories = JSON.parse(fs.readFileSync(categoriesPath, "utf8")); // CUSTOM IO HANDLER FOR PURE JS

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
    }; // 🔥 YAHAN CHANGE KIYA HAI: loadLayersModel -> loadGraphModel 🔥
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
    const image = await Jimp.read(imageBuffer); // 1. DIRT REMOVAL: Clean up the FAFAFA background and any light gray smudges to pure white
    image.scan(
      0,
      0,
      image.bitmap.width,
      image.bitmap.height,
      function (x, y, idx) {
        // Agar pixel light gray ya white hai, toh usko PURE white kardo
        if (this.bitmap.data[idx] > 200) {
          // Threshold thora lower kiya hai zyada safai ke liye
          this.bitmap.data[idx] = 255; // R
          this.bitmap.data[idx + 1] = 255; // G
          this.bitmap.data[idx + 2] = 255; // B
        }
      },
    ); // 2. TIGHT CROP: Extra space kaato taake drawing pori screen par fit aaye

    image.autocrop(); // 3. PERFECT SQUARE FIT: Shape pichkaye bina square me center karna

    const maxDim = Math.max(image.bitmap.width, image.bitmap.height);
    const paddedSize = Math.floor(maxDim * 1.15); // Breathing room 15% kiya hai (pehle 20% tha)
    const squareImg = new Jimp(paddedSize, paddedSize, 0xffffffff); // Pure white background
    const xOffset = Math.floor((paddedSize - image.bitmap.width) / 2);
    const yOffset = Math.floor((paddedSize - image.bitmap.height) / 2);
    squareImg.composite(image, xOffset, yOffset); // 4. HIGH QUALITY RESIZE: 28x28 par resize karte waqt details bachana
    // Jimp.RESIZE_BICUBIC aksar lines ko behtar preserve karta hai

    squareImg.resize(28, 28, Jimp.RESIZE_BICUBIC).greyscale(); // 5. ENHANCED CONTRAST & TENSOR CONVERSION
    const values = new Float32Array(28 * 28);
    let i = 0;
    squareImg.scan(0, 0, 28, 28, function (x, y, idx) {
      let pixelValue = this.bitmap.data[idx]; // Invert color (Black lines become white for the model)
      let inverted = 255 - pixelValue; // 🔥 SHARP CONTRAST THRESHOLD 🔥
      // Agar line thori si bhi bani hai (value > 30), toh usko pure solid kar do (1.0)
      // Is se Zebra ki dhariyan (lines) aur clear hongi
      values[i++] = inverted > 30 ? 1.0 : 0.0;
    });

    const tensor = tf.tensor4d(values, [1, 28, 28, 1]); // 6. Predict

    const predictions = aiModel.predict(tensor);
    const probabilities = await predictions.data();
    const bestMatchIndex = predictions.argMax(1).dataSync()[0];

    const rawCategory = categories[bestMatchIndex];
    const predictedCategory = rawCategory.split("/").pop().replace(/_/g, " ");
    const confidenceScore = Math.round(probabilities[bestMatchIndex] * 100);

    tensor.dispose();
    predictions.dispose();

    console.log(
      `🧠 Backend CNN Guessed: ${predictedCategory} (${confidenceScore}%) | Expected: ${expectedCategory}`,
    );

    const isCorrect = predictedCategory
      .toLowerCase()
      .includes(expectedCategory.toLowerCase());

    return {
      // Accept the drawing if it's explicitly correct, OR if confidence is moderately high
      isCorrect: isCorrect || confidenceScore > 65, // Confidence thora barha diya for strictness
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
// AI BUDDY: shared text + voice brain
// ─────────────────────────────────────────────────────────────────────────────

const SAFETY_SETTINGS = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE }));

// Only used when Gemini's safety filter blocks a message: a safe redirect, not a scripted "great job".
const BLOCKED_REPLY = "Let's talk about something different. What else are you curious about?";

const cleanBotName = (name) => String(name || "Buddy").replace(/[^\w ]/g, "").slice(0, 30) || "Buddy";

const formatHistory = (chatHistory, botName) =>
  (Array.isArray(chatHistory) ? chatHistory : [])
    .slice(-12)
    .map((m) => `${m.role === "bot" ? botName : "Child"}: ${String(m.text || "").slice(0, 500)}`)
    .join("\n");

// One shared brain for text and voice. The SERVER owns the system prompt (buddyPrompts.js).
const generateBuddyReply = async ({ userText, chatHistory, botName, mode, language }) => {
  const name = cleanBotName(botName);
  const langRule = language === "ur" ? "Reply in Urdu script." : "Reply in English.";

  const model = genAI.getGenerativeModel({
    model: "gemini-3.6-flash",
    systemInstruction: `${buildSystemPrompt(mode)}\nYour name is ${name}. ${langRule}`,
    safetySettings: SAFETY_SETTINGS,
  });

  const prompt =
    `Conversation so far:\n${formatHistory(chatHistory, name)}\n\n` +
    `The child just said: "${String(userText).slice(0, 500)}"\n\nReply as ${name}.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/[*_#`]/g, "").trim();
    return text || BLOCKED_REPLY;
  } catch (err) {
    if (/SAFETY|blocked/i.test(String(err?.message))) return BLOCKED_REPLY;
    throw err;
  }
};

export const chatWithStoryBot = async (
  userText,
  chatHistory,
  botName,
  scenario, // kept for compatibility; no longer used as the system prompt
  language = "en",
  mode,
) => {
  try {
    return await generateBuddyReply({ userText, chatHistory, botName, mode, language });
  } catch (error) {
    console.error("❌ Story Chat AI Error:", error.message);
    throw new Error("Chat generate karne mein masla aaya.");
  }
};

// Whisper needs the right file extension. Safari records mp4/m4a, Chrome records webm.
const detectAudioExt = (buf) => {
  if (buf.length > 12 && buf.toString("ascii", 4, 8) === "ftyp") return "m4a";
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "webm";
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
    return Buffer.concat(parts.map((p) => Buffer.from(p.base64, "base64"))).toString("base64");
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
  mode,
) => {
  let tempFilePath;

  try {
    if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length < 5000) {
      const e = new Error("Audio too short");
      e.code = "NO_SPEECH";
      throw e;
    }

    tempFilePath = path.join(tmpdir(), `voice_${Date.now()}.${detectAudioExt(audioBuffer)}`);
    fs.writeFileSync(tempFilePath, audioBuffer);

    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(tempFilePath),
      model: "whisper-large-v3",
      language: language === "ur" ? "ur" : "en",
    });
    const userText = (transcription.text || "").trim();

    // Don't log what the child said (privacy). Silence can also come back as empty text.
    if (userText.length < 2) {
      const e = new Error("No speech detected");
      e.code = "NO_SPEECH";
      throw e;
    }

    const replyText = await generateBuddyReply({ userText, chatHistory, botName, mode, language });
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