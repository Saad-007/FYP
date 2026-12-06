import express from "express";
import {
  processTaskElo,
  getUserEloDashboard,
  getAdaptiveRecommendation,
} from "../services/eloSync.js";

const router = express.Router();

// POST /api/elo/record — Kids ya Pro task complete/fail hone par Elo update karein
router.post("/record", async (req, res) => {
  try {
    const {
      userId,
      taskId,
      track = "pro",
      taskElo = 1000,
      passed = false,
      hintsUsed = 0,
      ranWithoutCrash = false,
      executionMs = 0,
    } = req.body;

    if (!userId || !taskId) {
      return res.status(400).json({ error: "userId aur taskId zaroori hain." });
    }

    const result = await processTaskElo({
      userId,
      taskId,
      track,
      taskElo,
      passed,
      hintsUsed,
      ranWithoutCrash,
      executionMs,
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("❌ Elo Record Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/elo/dashboard/:userId — Live Elo, Tier, XP + Graph History
router.get("/dashboard/:userId", async (req, res) => {
  try {
    const data = await getUserEloDashboard(req.params.userId);
    res.status(200).json(data);
  } catch (error) {
    console.error("❌ Elo Dashboard Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/elo/recommend — Zone of Proximal Development next task recommender
router.post("/recommend", async (req, res) => {
  try {
    const { userId, tasks = [] } = req.body;
    if (!userId) return res.status(400).json({ error: "userId zaroori hai." });

    const data = await getAdaptiveRecommendation(userId, tasks);
    res.status(200).json(data);
  } catch (error) {
    console.error("❌ Elo Recommend Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;