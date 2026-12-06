import fs from "fs";
import path from "path";
import { exec } from "child_process";
import util from "util";
import { supabase } from "../config/supabase.js";
import { generateWithFallback } from "../services/aiService.js";
import { calculateProgressUpdate } from "../utils/eloEngine.js";
import { runPythonSandbox } from "../services/dockerRunner.js";

const execPromise = util.promisify(exec);

// ── Controllers (Pure Python Only) ──────────────────────────────────────

export const executeCode = async (req, res) => {
  console.log("FRONTEND REQ BODY:", req.body);
  const startTime = Date.now();

  try {
    const {
      code,
      files, // Naya payload frontend se CSV/TXT datasets ke liye
      activeFile = "main.py",
      language = "python",
      sessionId,
      zoneId,
      userId,
      xpReward = 75,
      taskDifficultyElo = 1100,
      usedHint = false,
    } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: "Python code is required",
      });
    }

    // Sirf Python allow karein
    if (language.toLowerCase() !== "python" && language.toLowerCase() !== "py") {
      return res.status(400).json({
        success: false,
        error: "Only Python is supported in EduAIQuest Pro Workspace.",
      });
    }

    // ─── DOCKER SANDBOX & FILE HANDLING ───
    const executionId = `exec_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const tempDir = path.join(process.cwd(), "temp_sandboxes", executionId);
    let dockerResult = { success: false, output: "", error: "" };

    try {
      fs.mkdirSync(tempDir, { recursive: true });

      const fileNameToRun = activeFile || "main.py";
      fs.writeFileSync(path.join(tempDir, fileNameToRun), code);

      if (files && typeof files === "object") {
        for (const [fileName, fileContent] of Object.entries(files)) {
          if (fileContent && fileName !== fileNameToRun) {
            const safeFileName = fileName.replace(/[^a-zA-Z0-9.\-_]/g, "");
            if (safeFileName) {
              fs.writeFileSync(path.join(tempDir, safeFileName), fileContent);
            }
          }
        }
      }

       const execution = await runPythonSandbox({
    userCode: code, // jo variable aapke code string ka naam hai
    testScript: task?.test_script || "",
    });
// execution mein aapko yeh fields milengi:
// execution.passed      -> true / false
// execution.stdout      -> print() output
// execution.stderr      -> error ya test failure message
// execution.timedOut    -> true / false
// execution.executionMs -> run time in ms
      console.log("\n========================================");
      console.log("🚀 RUNNING DOCKER COMMAND:");
      console.log(dockerCmd);
      console.log("========================================\n");

      // Timeout 30 seconds
      const { stdout, stderr } = await execPromise(dockerCmd, { timeout: 30000 });

      const plotsArray = [];
      const plotPath = path.join(tempDir, "output.png");
      if (fs.existsSync(plotPath)) {
        const imgBase64 = fs.readFileSync(plotPath, "base64");
        plotsArray.push(imgBase64);
      }

      dockerResult = { success: true, output: stdout || stderr, plots: plotsArray };
    } catch (dockerErr) {
      if (dockerErr.killed && dockerErr.signal === "SIGTERM") {
        dockerResult = {
          success: false,
          error: "Execution Timeout: Code took too long to run (Infinite Loop?).",
        };
      } else {
        dockerResult = {
          success: false,
          error: dockerErr.stderr || dockerErr.message || "Failed to execute code",
        };
      }
    } finally {
      // Hard drive bachane ke liye temp files delete karein
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    }

    const executionTime = Date.now() - startTime;

    // ─── SUPABASE GAMIFICATION LOGIC (XP + ELO + LEVEL + STREAK) ───
    if (dockerResult.success) {
      let newXP = null;
      let newLevel = null;
      let newElo = null;
      let eloChange = null;
      let newStreak = null;
      let rank = null;
      let xpMessage = null;

      if (userId && zoneId) {
        const { data: existingTask } = await supabase
          .from("completed_tasks")
          .select("*")
          .eq("user_id", userId)
          .eq("zone_id", String(zoneId))
          .maybeSingle();

        if (!existingTask) {
          const { error: insertErr } = await supabase
            .from("completed_tasks")
            .insert([
              {
                user_id: userId,
                zone_id: String(zoneId),
                task_type: "practical",
              },
            ]);

          if (insertErr) {
            console.error("Insert task error:", insertErr.message);
          }

          const { data: progress } = await supabase
            .from("pro_progress")
            .select("*")
            .eq("user_id", userId)
            .maybeSingle();

          const stats = calculateProgressUpdate({
            currentElo: progress?.elo_rating ?? 1000,
            currentXp: progress?.total_xp ?? 0,
            currentStreak: progress?.streak ?? 1,
            lastActiveDate: progress?.last_active_date ?? null,
            taskDifficultyElo,
            xpReward,
            score: usedHint ? 0.5 : 1,
          });

          newXP = stats.total_xp;
          newLevel = stats.level;
          newElo = stats.elo_rating;
          eloChange = stats.elo_change;
          newStreak = stats.streak;
          rank = stats.rank;

          if (progress) {
            await supabase
              .from("pro_progress")
              .update({
                total_xp: stats.total_xp,
                level: stats.level,
                elo_rating: stats.elo_rating,
                streak: stats.streak,
                last_active_date: stats.last_active_date,
              })
              .eq("user_id", userId);
          } else {
            await supabase.from("pro_progress").insert({
              user_id: userId,
              total_xp: stats.total_xp,
              level: stats.level,
              elo_rating: stats.elo_rating,
              streak: stats.streak,
              last_active_date: stats.last_active_date,
              current_track: "data_scientist",
            });
          }

          const sign = eloChange >= 0 ? "+" : "";
          xpMessage = `Awesome! +${stats.xp_earned} XP | Elo ${sign}${eloChange} (${rank})`;
        } else {
          xpMessage = `Task already completed!`;
        }
      }

      return res.status(200).json({
        success: true,
        data: {
          output: dockerResult.output.trim() || "(no output)",
          plots: dockerResult.plots,
          error: null,
          executionTime,
          language: "python",
          status: "success",
          sessionId: sessionId || `session_${Date.now()}`,
          newXP,
          newLevel,
          newElo,
          eloChange,
          newStreak,
          rank,
          xpMessage,
        },
      });
    } else {
      return res.status(200).json({
        success: false,
        error: dockerResult.error || "Execution failed",
        data: {
          executionTime,
          language: "python",
          sessionId: sessionId || `session_${Date.now()}`,
        },
      });
    }
  } catch (error) {
    console.error("Code Execution Error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to execute Python code",
      details: error.message,
    });
  }
};

export const reviewCode = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: "Python code is required",
      });
    }

    const prompt = `You are a friendly and supportive human Python mentor. Review the student's Python code below in simple, conversational English.

IMPORTANT FORMATTING RULES:
- Do NOT use any Markdown symbols at all (no #, no *, no **, no backticks \`).
- Write in clean, natural plain text only.

Provide your review in this exact plain-text layout:

1. Assessment:
Write 2 simple sentences explaining what the code does well and if the logic is correct.

2. Complexity:
Mention the Time and Space Complexity in simple words.

3. Suggestions for Improvement:
- First simple suggestion
- Second simple suggestion

4. Best Practice Tip:
Write 1 short practical tip for writing cleaner Python code.

5. Skill Level:
Beginner, Intermediate, or Advanced

Student's Python Code:
${code}`;

    const rawReview = await generateWithFallback(
      prompt,
      "You are a helpful human Python mentor. Respond strictly in plain text without any markdown symbols like # or *."
    );

    const cleanReview = rawReview
      .replace(/#{1,6}\s*/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "-")
      .replace(/`/g, "")
      .trim();

    res.status(200).json({
      success: true,
      data: {
        review: cleanReview,
        language: "python",
        reviewedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Code Review Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to review code",
      details: error.message,
    });
  }
};

export const getSavedSessions = async (req, res) => {
  try {
    const sessions = [
      {
        id: "session_1",
        name: "Python Basics Practice",
        language: "python",
        createdAt: "2024-08-20T10:30:00Z",
        lastModified: "2024-08-22T15:45:00Z",
        codeSnippet: 'print("Hello, World!")',
        status: "saved",
      },
      {
        id: "session_2",
        name: "Data Processing with Pandas",
        language: "python",
        createdAt: "2024-08-15T11:00:00Z",
        lastModified: "2024-08-15T11:00:00Z",
        codeSnippet: "import pandas as pd\nprint(pd.__version__)",
        status: "saved",
      },
    ];

    res.status(200).json({
      success: true,
      data: {
        sessions,
        totalSessions: sessions.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Get Sessions Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch sessions",
      details: error.message,
    });
  }
};

