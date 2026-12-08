import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { pipeline } from "@xenova/transformers";
import { CAREER_TRACKS, MODULES_DATA } from "../../frontend/src/pages/pro/data/constants.js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, serviceKey);

const embedder = await pipeline("feature-extraction", "Supabase/gte-small");

async function embedText(text) {
  const out = await embedder(text, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

async function seedAll30Labs() {
  const { data: existingRows, error: fetchErr } = await supabase
    .from("pro_documents")
    .select("id, metadata");

  if (fetchErr) {
    console.error("❌ Failed reading pro_documents:", fetchErr.message);
    process.exit(1);
  }

  const existingTaskIds = new Set(
    (existingRows || [])
      .map((r) => r.metadata?.taskId)
      .filter(Boolean)
  );

  let inserted = 0;
  let skipped = 0;

  for (const track of CAREER_TRACKS) {
    const mods = MODULES_DATA[track.id] || [];
    for (const mod of mods) {
      if (existingTaskIds.has(mod.taskId)) {
        skipped++;
        continue;
      }

      const content = [
        `Track: ${track.title} (${track.level})`,
        `Module: ${mod.title} [${mod.taskId}] | Difficulty Elo: ${mod.task_elo} | Type: ${mod.type}`,
        `Core Concept: ${mod.summary}`,
        `Key Topics: ${(mod.keyTopics || []).join(", ")}`,
        `Implementation Hint: ${mod.hint || ""}`,
      ].join("\n");

      const embedding = await embedText(content);

      const { error: insErr } = await supabase.from("pro_documents").insert({
        content,
        metadata: {
          source: "EduAIQuest 30-Lab Curriculum",
          track: track.id,
          trackTitle: track.title,
          moduleId: mod.id,
          taskId: mod.taskId,
          title: mod.title,
          task_elo: mod.task_elo,
          type: mod.type,
          keyTopics: mod.keyTopics || [],
        },
        embedding,
      });

      if (insErr) {
        console.error(`❌ Error seeding ${mod.taskId}:`, insErr.message);
      } else {
        inserted++;
        console.log(`✅ Seeded [${track.id}] ${mod.taskId}: ${mod.title}`);
      }
    }
  }

  console.log(`\n🎉 Done! Inserted: ${inserted}, Skipped (already present): ${skipped}`);
  process.exit(0);
}

seedAll30Labs();