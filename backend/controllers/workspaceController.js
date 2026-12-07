import { supabase } from "../config/supabase.js";
import { generateWithFallback } from "../services/aiService.js";
import { runPythonSandbox } from "../services/dockerRunner.js";
import { processTaskElo } from "../services/eloSync.js";

// ── Execute Python Code via Hardened HTTP Docker Sandbox + Adaptive Elo ─────
export const executeCode = async (req, res) => {
  const startTime = Date.now();

  try {
    const {
      code,
      language = "python",
      sessionId,
      zoneId,
      userId,
      xpReward = 100,
      taskDifficultyElo = 850,
      testScript = "",
      usedHint = false,
      hintsUsed = 0,
    } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: "Python code is required",
      });
    }

    if (language.toLowerCase() !== "python" && language.toLowerCase() !== "py") {
      return res.status(400).json({
        success: false,
        error: "Only Python is supported in EduAIQuest Pro Workspace.",
      });
    }

    // ─── 1. RUN IN ISOLATED PYTHON_SANDBOX CONTAINER ────────────────────────
    const execution = await runPythonSandbox({
      userCode: code,
      testScript: testScript || "",
    });

    const passed = Boolean(execution.passed ?? execution.success);
    const stdout = execution.stdout ?? execution.output ?? "";
    const stderr = execution.stderr ?? execution.error ?? "";
    const timedOut = Boolean(execution.timedOut);
    const executionTime = execution.executionMs ?? Date.now() - startTime;

    // Code ran cleanly without syntax/timeout crash, only failed assert grading -> Partial Score (0.25)
    const ranWithoutCrash = !passed && !timedOut && (stderr.includes("AssertionError") || stderr.includes("Test Failed"));

    // ─── 2. ADAPTIVE ELO ENGINE (RUNS ON BOTH PASS AND FAIL) ────────────────
    let eloPayload = {
      newXP: null,
      xpEarned: 0,
      newLevel: null,
      newElo: null,
      previousElo: null,
      eloChange: 0,
      rank: null,
      alreadyCompleted: false,
      xpMessage: null,
    };

    const isGradedTask = Boolean(userId && zoneId && zoneId !== "free-sandbox");

    if (isGradedTask) {
      try {
        const eloResult = await processTaskElo({
          userId,
          taskId: String(zoneId),
          track: "pro",
          taskElo: Number(taskDifficultyElo) || 850,
          passed,
          hintsUsed: Number(hintsUsed) || (usedHint ? 1 : 0),
          ranWithoutCrash,
          executionMs: executionTime,
        });

        eloPayload = {
          newXP: eloResult.newXp ?? null,
          xpEarned: eloResult.xpEarned ?? 0,
          newLevel: eloResult.newLevel ?? null,
          newElo: eloResult.newElo ?? null,
          previousElo: eloResult.previousElo ?? null,
          eloChange: eloResult.delta ?? 0,
          rank: eloResult.tier ?? "Explorer",
          alreadyCompleted: Boolean(eloResult.alreadyCompleted),
          xpMessage: eloResult.alreadyCompleted
            ? "Task already completed! (Practice run — Elo unchanged)"
            : passed
            ? `Lab Passed! +${eloResult.xpEarned} XP | Elo ${eloResult.delta >= 0 ? "+" : ""}${eloResult.delta} (${eloResult.newElo} · ${eloResult.tier})`
            : `Tests Failed | Elo ${eloResult.delta >= 0 ? "+" : ""}${eloResult.delta} (${eloResult.newElo} · ${eloResult.tier}) — Adjusting next lab difficulty`,
        };

        // Backward-compatible sync for existing pro_progress & completed_tasks tables
        const today = new Date().toISOString().split("T")[0];
        const { data: existingProg } = await supabase
          .from("pro_progress")
          .select("user_id, streak")
          .eq("user_id", userId)
          .maybeSingle();

        if (existingProg) {
          await supabase
            .from("pro_progress")
            .update({
              total_xp: eloResult.newXp,
              level: eloResult.newLevel,
              elo_rating: eloResult.newElo,
              last_active_date: today,
            })
            .eq("user_id", userId);
        } else {
          await supabase.from("pro_progress").insert({
            user_id: userId,
            total_xp: eloResult.newXp,
            level: eloResult.newLevel,
            elo_rating: eloResult.newElo,
            streak: 1,
            last_active_date: today,
            current_track: "data_scientist",
          });
        }

        if (passed && !eloResult.alreadyCompleted) {
          const { data: existingCompleted } = await supabase
            .from("completed_tasks")
            .select("zone_id")
            .eq("user_id", userId)
            .eq("zone_id", String(zoneId))
            .maybeSingle();

          if (!existingCompleted) {
            await supabase.from("completed_tasks").insert([
              { user_id: userId, zone_id: String(zoneId), task_type: "practical" },
            ]);
          }
        }
      } catch (eloErr) {
        console.error("⚠️ Elo Sync Warning (non-fatal):", eloErr.message);
      }
    }

    // ─── 3. RESPONSE ────────────────────────────────────────────────────────
    if (passed) {
      return res.status(200).json({
        success: true,
        passed: true,
        data: {
          output: stdout.trim() || "(no output)",
          plots: execution.plots || [],
          error: null,
          executionTime,
          language: "python",
          status: "success",
          sessionId: sessionId || `session_${Date.now()}`,
          ...eloPayload,
        },
      });
    } else {
      return res.status(200).json({
        success: false,
        passed: false,
        timedOut,
        error: stderr.trim() || "Execution or auto-grader tests failed.",
        data: {
          output: stdout.trim() || "",
          executionTime,
          language: "python",
          status: timedOut ? "timeout" : "failed",
          sessionId: sessionId || `session_${Date.now()}`,
          ...eloPayload,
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

