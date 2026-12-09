import { useState, useRef, useEffect } from "react";
import { MODULES_DATA } from "../data/constants";

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

// ─── IDE COLOUR PALETTE ────────────────────────────────────────────────────
const IDE = {
  bg: "#0A0B0E", sidebar: "#0F1115", editor: "#0D0F12", titlebar: "#090B0D",
  tabBar: "#0F1115", tabActive: "#0D0F12", panel: "#09090C", border: "#1E2028",
  text: "#CDD6F4", textDim: "#6C7086", textFaint: "#313244", lineNum: "#3D3F52",
  cursorLine: "#181A21", keyword: "#C678DD", string: "#98C379", comment: "#5C6370",
  func: "#61AFEF", number: "#D19A66", operator: "#56B6C2",
};

// ─── ICONS (inline SVG) ────────────────────────────────────────────────────
const Icon = ({ d, size = 14, color = "currentColor", fill = "none", strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const PlayIcon = ({ size, color }) => <Icon size={size} color={color} fill={color || "currentColor"} d="M5 3l14 9-14 9V3z" />;
const BrainIcon = ({ size, color }) => <Icon size={size} color={color} d={["M9.5 2a2.5 2.5 0 0 1 5 0","M4 10h16","M4 14h16","M9.5 22a2.5 2.5 0 0 1-5 0","M19.5 22a2.5 2.5 0 0 1-5 0","M2 12a10 10 0 1 0 20 0A10 10 0 0 0 2 12"]} />;
const TerminalIcon = ({ size, color }) => <Icon size={size} color={color} d={["M4 17l6-6-6-6", "M12 19h8"]} />;
const ChartIcon = ({ size, color }) => <Icon size={size} color={color} d={["M3 3v18h18", "M18 9l-5 5-4-4-5 5"]} />;
const XIcon = ({ size, color }) => <Icon size={size} color={color} d="M18 6L6 18M6 6l12 12" />;
const CopyIcon = ({ size, color }) => <Icon size={size} color={color} d={["M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M16 2v4a2 2 0 0 1-2 2H8"]} />;
const UploadIcon = ({ size, color }) => <Icon size={size} color={color} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M17 8l-5-5-5 5","M12 3v12"]} />;
const DownloadIcon = ({ size, color }) => <Icon size={size} color={color} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"]} />;
const DatabaseIcon = ({ size, color }) => <Icon size={size} color={color} d={["M12 5c-4.4 0-8 1.8-8 4s3.6 4 8 4 8-1.8 8-4-3.6-4-8-4z", "M12 13c-4.4 0-8 1.8-8 4s3.6 4 8 4 8-1.8 8-4-3.6-4-8-4z", "M4 9v8", "M20 9v8"]} />;
const CheckIcon = ({ size, color }) => <Icon size={size} color={color} d="M20 6L9 17l-5-5" />;
const FolderIcon = ({ size, color, open }) => open ? <Icon size={size} color={color} d={["M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z","M2 10h20"]} /> : <Icon size={size} color={color} d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />;
const FileIcon = ({ size, color }) => <Icon size={size} color={color} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6"]} />;
const ChevRightIcon = ({ size, color }) => <Icon size={size} color={color} d="M9 18l6-6-6-6" strokeWidth={2.5} />;
const ChevDownIcon = ({ size, color }) => <Icon size={size} color={color} d="M6 9l6 6 6-6" strokeWidth={2.5} />;
const SparkIcon = ({ size, color }) => <Icon size={size} color={color} d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />;
const GitIcon = ({ size, color }) => <Icon size={size} color={color} d={["M6 3v12","M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M18 9a9 9 0 0 1-12 8.7"]} />;
const PanelIcon = ({ size, color }) => <Icon size={size} color={color} d={["M3 3h18v18H3z", "M3 15h18"]} />;
const MenuIcon = ({ size, color }) => <Icon size={size} color={color} d={["M3 12h18", "M3 6h18", "M3 18h18"]} />;
const ActivityIcon = ({ size, color }) => <Icon size={size} color={color} d="M22 12h-4l-3 9L9 3l-3 9H2" />;
const AlertIcon = ({ size, color }) => <Icon size={size} color={color} d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z" />;
const MicIcon = ({ size, color }) => <Icon size={size} color={color} d={["M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z", "M19 10v2a7 7 0 0 1-14 0v-2", "M12 19v4", "M8 23h8"]} />;
const BulbIcon = ({ size, color }) => <Icon size={size} color={color} d={["M9 18h6", "M10 22h4", "M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"]} />;

// ─── PURE PYTHON FILE TREE & TEMPLATES ─────────────────────────────────────
const INITIAL_TREE = [
  {
    name: "python_workspace",
    type: "folder",
    open: true,
    children: [
      { name: "main.py", type: "file" },
      { name: "data_science.py", type: "file" },
      { name: "algorithms.py", type: "file" },
    ],
  },
];

const FILE_TEMPLATES = {
  "main.py": `# EduAIQuest — Python Sandbox
import numpy as np

arr = np.array([10, 20, 30, 40])
print("Mean:", arr.mean())`,
  "data_science.py": `# Data Science Practice\ndata = [12, 45, 23, 67, 34, 89, 10, 54]\nfiltered = [x for x in data if x > 30]\nprint("Filtered (>30):", filtered)`,
  "algorithms.py": `# Algorithm Practice: Two Sum\ndef two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        if target - num in seen:\n            return [seen[target - num], i]\n        seen[num] = i\n    return []\nprint("Indices:", two_sum([2, 7, 11, 15], 9))`,
};

const FILE_TASK_SUMMARIES = {
  "main.py": "Practice NumPy array operations and compute the arithmetic mean in the isolated Docker sandbox.",
  "data_science.py": "Filter numerical dataset elements greater than 30 using Python list comprehension and print the resulting subset.",
  "algorithms.py": "Implement the Two Sum algorithm in O(n) time using a hash map (dictionary) to return indices of numbers adding up to target.",
};

const ALL_MODULES = [
  ...(MODULES_DATA.data_scientist || []),
  ...(MODULES_DATA.ml_engineer || []),
  ...(MODULES_DATA.ai_researcher || []),
];

function pickAdaptiveModule({ currentElo, currentModId, completedIds, passed }) {
  const remaining = ALL_MODULES.filter(
    (m) => m.taskId !== currentModId && !completedIds.includes(m.taskId)
  );
  if (remaining.length === 0) return null;

  const targetElo = passed ? currentElo + 30 : currentElo - 30;
  return [...remaining].sort(
    (a, b) => Math.abs((a.task_elo || 850) - targetElo) - Math.abs((b.task_elo || 850) - targetElo)
  )[0];
}

function formatPlainReview(text) {
  if (!text) return "";
  return text.replace(/#{1,6}\s*/g, "").replace(/\*\*/g, "").replace(/\*/g, "-").replace(/`/g, "").trim();
}

// ─── SYNTAX HIGHLIGHTER ────────────────────────────────────────────────────
function tokenize(line) {
  if (/^\s*#/.test(line)) return [{ t: line, c: IDE.comment }];
  const out = [];
  let rest = line;
  const rules = [
    { re: /^(import|from|as|def|class|return|if|else|elif|for|while|in|and|or|not|True|False|None|with|try|except|finally|raise|print|range|len|sum|min|max|round|enumerate)\b/, c: IDE.keyword },
    { re: /^(f?"[^"]*"|f?'[^']*')/, c: IDE.string },
    { re: /^\b\d+\.?\d*\b/, c: IDE.number },
    { re: /^[a-zA-Z_]\w*(?=\s*\()/, c: IDE.func },
    { re: /^[a-zA-Z_]\w*/, c: IDE.text },
    { re: /^[+\-*\/=<>!&|^%:]+/, c: IDE.operator },
    { re: /^[\s\S]/, c: IDE.textDim },
  ];
  let guard = 0;
  while (rest.length && guard++ < 800) {
    for (const { re, c } of rules) {
      const m = rest.match(re);
      if (m) { out.push({ t: m[0], c }); rest = rest.slice(m[0].length); break; }
    }
  }
  return out;
}

// ─── CODE EDITOR ──────────────────────────────────────────────────────────
const MONO = "'JetBrains Mono', 'Fira Code', monospace";

function CodeEditor({ code, onChange, onCursorLine }) {
  const textareaRef = useRef(null);
  const overlayRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = code.split("\n");

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (overlayRef.current) { overlayRef.current.scrollTop = ta.scrollTop; overlayRef.current.scrollLeft = ta.scrollLeft; }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  const handleSelect = (e) => {
    const before = e.target.value.slice(0, e.target.selectionStart);
    onCursorLine(before.split("\n").length);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.target;
      const s = ta.selectionStart;
      const v = code.slice(0, s) + "    " + code.slice(ta.selectionEnd);
      onChange(v);
      setTimeout(() => { ta.selectionStart = ta.selectionEnd = s + 4; }, 0);
    }
  };

  const shared = {
    position: "absolute", inset: 0, padding: "14px 0 14px 14px", fontFamily: MONO, fontSize: 12.5,
    lineHeight: "1.72em", whiteSpace: "pre", overflowX: "auto", overflowY: "auto",
  };

  return (
    <div style={{ flex: 1, display: "flex", overflow: "hidden", background: IDE.editor }}>
      <div ref={gutterRef} style={{ width: 44, background: IDE.editor, flexShrink: 0, borderRight: `1px solid ${IDE.border}`, paddingTop: 14, overflowY: "hidden", userSelect: "none" }}>
        {lines.map((_, i) => (
          <div key={i} style={{ height: "1.72em", lineHeight: "1.72em", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10, fontSize: 11, fontFamily: MONO, color: IDE.lineNum }}>{i + 1}</div>
        ))}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div ref={overlayRef} aria-hidden style={{ ...shared, pointerEvents: "none", userSelect: "none" }}>
          {lines.map((line, i) => (
            <div key={i} style={{ minHeight: "1.72em" }}>
              {tokenize(line).map((tok, j) => <span key={j} style={{ color: tok.c }}>{tok.t}</span>)}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef} value={code} onChange={(e) => onChange(e.target.value)} onScroll={syncScroll} onKeyUp={handleSelect} onClick={handleSelect} onKeyDown={handleKeyDown} spellCheck={false} autoCorrect="off" autoCapitalize="off"
          style={{ ...shared, background: "transparent", color: "transparent", caretColor: "#528BFF", border: "none", outline: "none", resize: "none", tabSize: 4 }}
        />
      </div>
    </div>
  );
}

function TreeNode({ node, depth = 0, activeFile, onFileClick }) {
  const [open, setOpen] = useState(node.open ?? true);
  const isFile = node.type === "file";
  const isActive = isFile && node.name === activeFile;

  return (
    <>
      <div onClick={() => (isFile ? onFileClick(node.name) : setOpen((p) => !p))} style={{ display: "flex", alignItems: "center", gap: 5, padding: `3px 8px 3px ${8 + depth * 12}px`, cursor: "pointer", userSelect: "none", background: isActive ? "rgba(79,142,247,0.12)" : "transparent", borderLeft: `2px solid ${isActive ? "#4F8EF7" : "transparent"}`, transition: "background 0.1s" }} onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "#141720"; }} onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
        {!isFile && (open ? <ChevDownIcon size={10} color={IDE.textDim} /> : <ChevRightIcon size={10} color={IDE.textDim} />)}
        {isFile ? (node.name.endsWith(".csv") ? <DatabaseIcon size={12} color="#10B981" /> : <FileIcon size={12} color="#4F8EF7" />) : <FolderIcon size={12} color="#F59E0B" open={open} />}
        <span style={{ fontSize: 11.5, lineHeight: "1.8em", color: isActive ? IDE.text : IDE.textDim, fontWeight: isActive ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{node.name}</span>
      </div>
      {!isFile && open && node.children?.map((c) => <TreeNode key={c.name} node={c} depth={depth + 1} activeFile={activeFile} onFileClick={onFileClick} />)}
    </>
  );
}

function SpinIcon({ Icon: Ic, size, color }) {
  const ref = useRef(null);
  useEffect(() => { let deg = 0; const id = setInterval(() => { deg += 6; if (ref.current) ref.current.style.transform = `rotate(${deg}deg)`; }, 16); return () => clearInterval(id); }, []);
  return <span ref={ref} style={{ display: "inline-flex" }}><Ic size={size} color={color} /></span>;
}

function PulseDot({ color }) {
  const ref = useRef(null);
  useEffect(() => { let t = 0; const id = setInterval(() => { t += 0.05; if (ref.current) ref.current.style.opacity = 0.4 + 0.6 * Math.abs(Math.sin(t)); }, 30); return () => clearInterval(id); }, []);
  return <span ref={ref} style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: color }} />;
}

function FadeIn({ children, delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.style.opacity = "0"; el.style.transform = "translateY(8px)"; const t = setTimeout(() => { el.style.transition = "opacity 0.25s ease, transform 0.25s ease"; el.style.opacity = "1"; el.style.transform = "translateY(0)"; }, delay); return () => clearTimeout(t); }, [delay]);
  return <div ref={ref}>{children}</div>;
}

// ═══ MAIN COMPONENT (EDU AI-QUEST PRO WORKSPACE) ════════════════════════════
export default function AIWorkspace({ onClose, zoneId, userId }) {
  const initialMatchedMod =
    ALL_MODULES.find((m) => String(m.id) === String(zoneId) || m.taskId === String(zoneId)) || null;

  const [activeMod, setActiveMod] = useState(initialMatchedMod);
  const [fileContents, setFileContents] = useState({
    ...FILE_TEMPLATES,
    "main.py": initialMatchedMod?.starterCode || FILE_TEMPLATES["main.py"],
  });
  const [treeData, setTreeData] = useState(INITIAL_TREE);
  const [openTabs, setOpenTabs] = useState(["main.py"]);
  const [activeFile, setActiveFile] = useState("main.py");

  const [output, setOutput] = useState("");
  const [plots, setPlots] = useState([]);
  const [aiNote, setAiNote] = useState("");
  const [aiLoad, setAiLoad] = useState(false);
  const [running, setRunning] = useState(false);
  const [panelTab, setPanelTab] = useState("terminal");
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelH, setPanelH] = useState(260);
  const [cursorLine, setCursorLine] = useState(1);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [explorerW, setExplorerW] = useState(200);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [execTime, setExecTime] = useState(0);
  const [error, setError] = useState(null);
  const [failCount, setFailCount] = useState(0);

  // ── Adaptive Elo, Hints & Gamification State ──
  const [liveElo, setLiveElo] = useState(850);
  const [liveTier, setLiveTier] = useState("Explorer");
  const [completedTaskIds, setCompletedTaskIds] = useState([]);
  const [usedHint, setUsedHint] = useState(false);
  const [showHintBanner, setShowHintBanner] = useState(false);
  const [eloBanner, setEloBanner] = useState(null);
  const [recommendedMod, setRecommendedMod] = useState(null);
  const [xpRewardData, setXpRewardData] = useState(null);

  // ── Voice Tutor State ──
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tutorMsg, setTutorMsg] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const hDragActive = useRef(false);
  const vDragActive = useRef(false);

  // ── Fetch Live User Elo on Mount ──
  useEffect(() => {
    if (!userId) return;
    fetch(`${BACKEND_URL}/api/elo/dashboard/${userId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          if (d.elo) setLiveElo(d.elo);
          if (d.tier) setLiveTier(d.tier);
          if (Array.isArray(d.completedTaskIds)) setCompletedTaskIds(d.completedTaskIds);
        }
      })
      .catch(() => {});
  }, [userId]);

  // ── Switch to Recommended / Remedial Lab in 1 Click ──
  const loadModule = (mod) => {
    if (!mod) return;
    setActiveMod(mod);
    setFileContents((prev) => ({ ...prev, "main.py": mod.starterCode || FILE_TEMPLATES["main.py"] }));
    setActiveFile("main.py");
    if (!openTabs.includes("main.py")) setOpenTabs((prev) => [...prev, "main.py"]);
    setOutput("");
    setError(null);
    setAiNote("");
    setFailCount(0);
    setUsedHint(false);
    setShowHintBanner(false);
    setEloBanner(null);
    setRecommendedMod(null);
    setXpRewardData(null);
  };

  // ── Auto-Save Logic (Debounced) ──
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (fileContents[activeFile]) {
        setIsSaving(true);
        setTimeout(() => {
          setIsSaving(false);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }, 600);
      }
    }, 1500);
    return () => clearTimeout(autoSaveTimer);
  }, [fileContents, activeFile]);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) { setSidebarOpen(false); setPanelH(170); } else { setSidebarOpen(true); }
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (hDragActive.current && !isMobile) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) setExplorerW(Math.max(140, Math.min(300, e.clientX - rect.left)));
      }
      if (vDragActive.current) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) setPanelH(Math.max(80, Math.min(isMobile ? 280 : 500, rect.bottom - e.clientY)));
      }
    };
    const onUp = () => { hDragActive.current = false; vDragActive.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [isMobile]);

  const handleCodeChange = (newCode) => {
    setFileContents((prev) => ({ ...prev, [activeFile]: newCode }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large! Max 5MB allowed to prevent browser crashes.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      const fullContent = evt.target.result;
      const newFileName = file.name;
      setFileContents((prev) => ({ ...prev, [newFileName]: fullContent }));
      setTreeData((prevTree) => {
        const newTree = [...prevTree];
        let dataFolder = newTree.find((n) => n.name === "uploaded_data");
        if (!dataFolder) {
          dataFolder = { name: "uploaded_data", type: "folder", open: true, children: [] };
          newTree.push(dataFolder);
        }
        if (!dataFolder.children.find((f) => f.name === newFileName)) {
          dataFolder.children.push({ name: newFileName, type: "file" });
        }
        return newTree;
      });
      handleFileClick(newFileName);
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    const codeToDownload = fileContents[activeFile] || "";
    const blob = new Blob([codeToDownload], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeFile;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ── RUN CODE + AUTO-GRADER + LIVE ADAPTIVE ELO ──
  const handleRun = async () => {
    setRunning(true);
    setOutput("");
    setError(null);
    setPlots([]);
    setEloBanner(null);
    setRecommendedMod(null);
    setExecTime(0);
    setPanelTab("terminal");
    setPanelOpen(true);
    if (isMobile) setSidebarOpen(false);
    const startTime = Date.now();

    try {
      const activeTaskId = activeMod?.taskId || zoneId || "free-sandbox";

      const response = await fetch(`${BACKEND_URL}/api/workspace/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: fileContents[activeFile],
          files: fileContents,
          activeFile,
          language: "python",
          zoneId: activeTaskId,
          userId,
          xpReward: activeMod?.xp || 100,
          taskDifficultyElo: activeMod?.task_elo || 850,
          testScript: activeFile === "main.py" ? activeMod?.testScript || "" : "",
          usedHint,
          hintsUsed: usedHint ? 1 : 0,
          taskType: "sandbox_practical",
        }),
      });

      const result = await response.json();
      if (!response.ok && !result?.error) {
        throw new Error(`HTTP ${response.status}: Execution request failed`);
      }

      setExecTime(result.data?.executionTime || Date.now() - startTime);

      const updatedElo = result.data?.newElo ?? liveElo;
      const updatedTier = result.data?.rank ?? liveTier;
      const eloChange = result.data?.eloChange ?? 0;

      if (result.data?.newElo) {
        setLiveElo(result.data.newElo);
        setLiveTier(updatedTier);
        window.dispatchEvent(new Event("eduai-elo-updated"));
      }

      if (result.success) {
        setFailCount(0);
        const finalOutput = result.data?.output || "(no output)";
        setOutput(finalOutput);
        setError(null);

        if (result.data?.plots && result.data.plots.length > 0) {
          setPlots(result.data.plots);
          setPanelTab("plots");
        }

        const nextCompleted =
          activeMod?.taskId && !completedTaskIds.includes(activeMod.taskId)
            ? [...completedTaskIds, activeMod.taskId]
            : completedTaskIds;
        setCompletedTaskIds(nextCompleted);

        const nextLab = activeMod
          ? pickAdaptiveModule({
              currentElo: updatedElo,
              currentModId: activeMod.taskId,
              completedIds: nextCompleted,
              passed: true,
            })
          : null;
        setRecommendedMod(nextLab);

        if (result.data?.xpMessage) {
          setEloBanner({ passed: true, text: result.data.xpMessage, delta: eloChange });
        }

        if (activeMod && !result.data?.alreadyCompleted) {
          setXpRewardData({
            xpEarned: result.data?.xpEarned || activeMod.xp || 75,
            totalXp: result.data?.newXP ?? 0,
            level: result.data?.newLevel ?? 1,
            newElo: updatedElo,
            eloChange,
            tier: updatedTier,
            nextLab,
          });
          setTimeout(() => setXpRewardData(null), 6500);
        }
      } else {
        const nextFail = failCount + 1;
        setFailCount(nextFail);
        setOutput(result.data?.output || "");
        const rawErr = result.error || "Execution or auto-grader tests failed.";
        const friendlyErr = /sandbox unreachable|fetch failed/i.test(rawErr)
          ? `Sandbox grader connection issue (${rawErr}). Verify sandbox container/service is running and try again.`
          : rawErr;

        setError(
          nextFail >= 2
            ? `${friendlyErr} — Tip: Click 'Hint' or 'AI Review' for guidance!`
            : friendlyErr
        );

        if (result.data?.xpMessage) {
          setEloBanner({ passed: false, text: result.data.xpMessage, delta: eloChange });
        }

        if (activeMod) {
          const easierLab = pickAdaptiveModule({
            currentElo: updatedElo,
            currentModId: activeMod.taskId,
            completedIds: completedTaskIds,
            passed: false,
          });
          setRecommendedMod(easierLab);
        }
      }
    } catch (err) {
      setError(`Connection Error: ${err.message}`);
      setOutput("");
    } finally {
      setRunning(false);
    }
  };

  const handleAIReview = async () => {
    setAiLoad(true); setAiNote(""); setError(null); setPanelTab("ai"); setPanelOpen(true);
    if (isMobile) setSidebarOpen(false);
    setUsedHint(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/workspace/review`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: fileContents[activeFile], language: "python" }),
      });
      const result = await response.json();
      if (result.success) { setAiNote(formatPlainReview(result.data.review)); setError(null); }
      else { setError(result.error || "Review failed"); setAiNote(""); }
    } catch (err) { setError(`Connection Error: ${err.message}`); setAiNote(""); }
    finally { setAiLoad(false); }
  };

  // ── Voice Tutor Audio Functions ──
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await sendAudioToBackend(audioBlob);
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch {
      alert("Microphone access denied! Please allow mic permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
  };

  const sendAudioToBackend = async (blob) => {
    setIsProcessing(true);
    setTutorMsg("");
    try {
      const formData = new FormData();
      formData.append("audio", blob, "question.webm");
      formData.append("codeContext", fileContents[activeFile]);
      const response = await fetch(`${BACKEND_URL}/api/workspace/voice-tutor`, { method: "POST", body: formData });
      const result = await response.json();
      setTutorMsg(result.success ? result.data.reply : "Error: " + result.error);
    } catch (err) {
      setTutorMsg("Connection error: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Tab Management ──
  const handleFileClick = (name) => {
    if (!openTabs.includes(name)) setOpenTabs([...openTabs, name]);
    setActiveFile(name);
    setOutput(""); setAiNote(""); setError(null);
    if (isMobile) setSidebarOpen(false);
  };

  const closeTab = (e, name) => {
    e.stopPropagation();
    const newTabs = openTabs.filter((t) => t !== name);
    setOpenTabs(newTabs);
    if (activeFile === name) setActiveFile(newTabs.length > 0 ? newTabs[newTabs.length - 1] : "");
  };

  const currentCode = activeFile && fileContents[activeFile] ? fileContents[activeFile] : "";
  const displayCode =
    currentCode.length > 10000 && !activeFile.endsWith(".py")
      ? currentCode.substring(0, 10000) + "\n\n... [FILE TRUNCATED FOR UI PREVIEW] ..."
      : currentCode;

  const lineCount = displayCode.split("\n").length;
  const effectiveExplorerW = isMobile ? 0 : sidebarOpen ? explorerW : 0;
  const statusColor = error ? "#EF4444" : output ? "#34D399" : running ? "#F59E0B" : IDE.textDim;
  const statusText = error ? "Failed" : running ? "Grading…" : output ? "Passed" : "Ready";
  const outlineBtn = { display: "flex", alignItems: "center", gap: 4, background: "transparent", border: `1px solid ${IDE.border}`, borderRadius: 6, padding: "4px 9px", cursor: "pointer", fontSize: 11, fontWeight: 500 };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, background: IDE.bg, display: "flex", flexDirection: "column", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", color: IDE.text, userSelect: "none" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap');
        .ide-btn { transition: opacity 0.12s, background 0.12s !important; }
        .ide-btn:hover { opacity: 0.78 !important; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #252830; border-radius: 99px; }
        textarea { user-select: text !important; }
        @media (max-width: 480px) { .tb-label { display: none !important; } .tb-btn-pad { padding: 4px 8px !important; } }
      `}</style>

      {/* ═══ TITLEBAR ═══ */}
      <div style={{ position: "relative", height: isMobile ? 44 : 42, background: IDE.titlebar, borderBottom: `1px solid ${IDE.border}`, display: "flex", alignItems: "center", padding: "0 10px 0 12px", gap: 8, flexShrink: 0, minWidth: 0 }}>
        {isMobile ? (
          <button onClick={() => setSidebarOpen((p) => !p)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: IDE.textDim, display: "flex" }}><MenuIcon size={16} color={IDE.textDim} /></button>
        ) : (
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <button onClick={onClose} style={{ width: 12, height: 12, borderRadius: "50%", background: "#FF5F57", border: "none", cursor: "pointer", padding: 0 }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FEBC2E" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28C840" }} />
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0, overflow: "hidden" }}>
          <SparkIcon size={12} color="#4F8EF7" />
          <span style={{ fontSize: 11.5, fontWeight: 600, color: IDE.text, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {activeMod ? `${activeMod.title} (Elo ${activeMod.task_elo})` : "EduAIQuest — Python Sandbox"}
          </span>
        </div>

        {/* Live Elo Badge */}
        {!isMobile && (
          <div style={{ marginLeft: 8, background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.28)", borderRadius: 99, padding: "2px 10px", fontSize: 10.5, fontWeight: 600, color: "#34D399", whiteSpace: "nowrap" }}>
            ⚡ Elo {liveElo} · {liveTier}
          </div>
        )}

        {!isMobile && (isSaving || saved) && (
          <span style={{ fontSize: 10, color: isSaving ? "#F59E0B" : "#34D399", fontWeight: 500, marginLeft: 6 }}>
            {isSaving ? "Saving..." : "Saved"}
          </span>
        )}

        {/* Actions */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
          {activeMod?.hint && (
            <button
              onClick={() => { setUsedHint(true); setShowHintBanner((p) => !p); }}
              className="ide-btn tb-btn-pad"
              style={{ ...outlineBtn, color: "#F59E0B", borderColor: "rgba(245,158,11,0.35)", background: "rgba(245,158,11,0.08)" }}
            >
              <BulbIcon size={11} color="#F59E0B" />
              <span className="tb-label">Hint</span>
            </button>
          )}

          <button onClick={handleDownload} className="ide-btn tb-btn-pad" style={{ ...outlineBtn, color: IDE.textDim }}>
            <DownloadIcon size={11} color={IDE.textDim} />
            <span className="tb-label">Export</span>
          </button>

          <button onClick={() => { navigator.clipboard?.writeText(displayCode); setCopied(true); setTimeout(() => setCopied(false), 2200); }} className="ide-btn tb-btn-pad" style={{ ...outlineBtn, color: copied ? "#34D399" : IDE.textDim }}>
            {copied ? <CheckIcon size={11} color="#34D399" /> : <CopyIcon size={11} color={IDE.textDim} />}
            <span className="tb-label">{copied ? "Copied!" : "Copy"}</span>
          </button>

          <div style={{ width: 1, height: 16, background: IDE.border }} />

          <button onClick={handleAIReview} disabled={aiLoad} className="ide-btn tb-btn-pad" style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.25)", borderRadius: 6, padding: "4px 11px", cursor: aiLoad ? "default" : "pointer", color: "#A78BFA", fontSize: 11.5, fontWeight: 600, opacity: aiLoad ? 0.6 : 1, whiteSpace: "nowrap" }}>
            <BrainIcon size={12} color="#A78BFA" />
            <span className="tb-label">{aiLoad ? "Analyzing…" : "AI Review"}</span>
          </button>

          <button onClick={handleRun} disabled={running} style={{ display: "flex", alignItems: "center", gap: 5, background: running ? "rgba(52,211,153,0.12)" : "#34D399", border: `1px solid ${running ? "rgba(52,211,153,0.3)" : "transparent"}`, borderRadius: 6, padding: "5px 13px", cursor: running ? "default" : "pointer", color: running ? "#34D399" : "#000", fontSize: 11.5, fontWeight: 700, transition: "all 0.15s", whiteSpace: "nowrap" }}>
            {running ? <SpinIcon Icon={ActivityIcon} size={11} color="#34D399" /> : <PlayIcon size={11} color="#000" />}
            <span className="tb-label">{running ? "Grading…" : activeMod ? "Run & Grade" : "Run Code"}</span>
          </button>

          <div style={{ width: 1, height: 16, background: IDE.border }} />

          <button onClick={onClose} style={{ background: "transparent", border: `1px solid ${IDE.border}`, borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background 0.12s", flexShrink: 0 }} onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.15)")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
            <XIcon size={12} color={IDE.textDim} />
          </button>
        </div>
      </div>

      {/* ═══ HINT BANNER ═══ */}
      {showHintBanner && activeMod?.hint && (
        <div style={{ background: "rgba(245,158,11,0.1)", borderBottom: "1px solid rgba(245,158,11,0.3)", padding: "7px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "#FCD34D" }}>
          <span>💡 <strong>Hint:</strong> {activeMod.hint}</span>
          <button onClick={() => setShowHintBanner(false)} style={{ background: "none", border: "none", color: "#FCD34D", cursor: "pointer" }}><XIcon size={12} color="#FCD34D" /></button>
        </div>
      )}

      {/* ═══ TAB BAR ═══ */}
      <div style={{ height: 34, background: IDE.tabBar, borderBottom: `1px solid ${IDE.border}`, display: "flex", alignItems: "flex-end", paddingLeft: sidebarOpen && !isMobile ? effectiveExplorerW + 3 : 0, flexShrink: 0, overflowX: "auto", overflowY: "hidden" }}>
        {openTabs.map((tab) => {
          const isActive = tab === activeFile;
          return (
            <div key={tab} onClick={() => handleFileClick(tab)} style={{ height: 34, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", background: isActive ? IDE.tabActive : "transparent", borderTop: isActive ? "1.5px solid #4F8EF7" : "1.5px solid transparent", borderRight: `1px solid ${IDE.border}`, flexShrink: 0, cursor: "pointer" }}>
              {tab.endsWith(".csv") ? <DatabaseIcon size={11} color={isActive ? "#10B981" : IDE.textDim} /> : <FileIcon size={11} color={isActive ? "#4F8EF7" : IDE.textDim} />}
              <span style={{ fontSize: 11.5, color: isActive ? IDE.text : IDE.textDim, whiteSpace: "nowrap" }}>{tab}</span>
              <button onClick={(e) => closeTab(e, tab)} style={{ background: "transparent", border: "none", padding: 2, cursor: "pointer", color: IDE.textDim, display: "flex" }} title="Close Tab"><XIcon size={10} color={IDE.textDim} /></button>
            </div>
          );
        })}
      </div>

      {/* ═══ BODY ═══ */}
      <div ref={containerRef} style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>
        {isMobile && sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position: "absolute", inset: 0, zIndex: 10, background: "rgba(0,0,0,0.55)" }} />}

        {/* File Explorer */}
        {sidebarOpen && (
          <div style={{ width: isMobile ? 200 : effectiveExplorerW, background: IDE.sidebar, borderRight: `1px solid ${IDE.border}`, display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden", ...(isMobile ? { position: "absolute", top: 0, left: 0, bottom: 0, zIndex: 11 } : {}) }}>
            <div style={{ padding: "9px 12px 6px", fontSize: 9.5, fontWeight: 700, color: IDE.textDim, textTransform: "uppercase", letterSpacing: "0.1em", borderBottom: `1px solid ${IDE.border}`, flexShrink: 0, userSelect: "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span>Workspace</span>
              <div style={{ display: "flex", gap: "8px" }}>
                {isMobile && <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color: IDE.textDim, display: "flex" }}><XIcon size={12} color={IDE.textDim} /></button>}
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.txt,.json,.py" style={{ display: "none" }} />
                <button onClick={() => fileInputRef.current.click()} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 2 }} title="Upload Dataset"><UploadIcon size={12} color="#10B981" /></button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", paddingTop: 4 }}>
              {treeData.map((n) => <TreeNode key={n.name} node={n} activeFile={activeFile} onFileClick={handleFileClick} />)}
            </div>
            <div style={{ padding: "6px 10px", borderTop: `1px solid ${IDE.border}`, flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <GitIcon size={10} color="#4F8EF7" />
                <span style={{ fontSize: 10, color: "#4F8EF7", fontWeight: 600 }}>python-sandbox</span>
              </div>
            </div>
          </div>
        )}

        {!isMobile && sidebarOpen && <div onMouseDown={() => { hDragActive.current = true; }} style={{ width: 3, flexShrink: 0, cursor: "col-resize", background: "transparent", transition: "background 0.15s" }} onMouseEnter={(e) => (e.currentTarget.style.background = "#4F8EF7")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")} />}

        {/* Editor + Task Summary + Bottom Panel */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
          <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
            {activeFile ? (
              <CodeEditor code={displayCode} onChange={handleCodeChange} onCursorLine={setCursorLine} />
            ) : (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: IDE.textDim, fontSize: 13, background: IDE.editor }}>Select or Upload a file to view code.</div>
            )}
          </div>

          {activeFile && (
            <div style={{
              padding: "7px 14px",
              background: "#131620",
              borderTop: `1px solid ${IDE.border}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexShrink: 0,
              fontSize: 11.5,
              color: "#CBD5E1",
              lineHeight: 1.45,
            }}>
              <span style={{
                background: "rgba(79,142,247,0.16)",
                color: "#60A5FA",
                fontWeight: 700,
                fontSize: 10,
                padding: "2px 7px",
                borderRadius: 4,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
              }}>
                Task Summary
              </span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {activeFile === "main.py" && activeMod
                  ? (() => {
                      const taskLines = (activeMod.starterCode || "")
                        .split("\n")
                        .filter((l) => /^#\s*(\d+\.|Task:)/i.test(l.trim()))
                        .map((l) => l.replace(/^#\s*(Task:\s*)?/i, "").trim())
                        .filter(Boolean);
                      const extracted =
                        activeMod.description ||
                        activeMod.objective ||
                        (taskLines.length > 0 ? taskLines.join(" · ") : FILE_TASK_SUMMARIES["main.py"]);
                      return `${activeMod.title} (Elo ${activeMod.task_elo}): ${extracted}`;
                    })()
                  : FILE_TASK_SUMMARIES[activeFile] || `Write, test, and validate your Python solution in ${activeFile}.`}
              </span>
            </div>
          )}

          {panelOpen && <div onMouseDown={() => { vDragActive.current = true; }} style={{ height: 4, flexShrink: 0, cursor: "row-resize", background: "transparent", transition: "background 0.15s" }} onMouseEnter={(e) => (e.currentTarget.style.background = "#4F8EF7")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")} />}

          {panelOpen && (
            <div style={{ height: panelH, background: IDE.panel, borderTop: `1px solid ${IDE.border}`, display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", height: 32, borderBottom: `1px solid ${IDE.border}`, flexShrink: 0 }}>
                {[
                  { id: "terminal", label: "Output & Grader", Ic: TerminalIcon },
                  { id: "ai", label: "AI Review", Ic: BrainIcon },
                  { id: "plots", label: "Plots 📊", Ic: ChartIcon },
                  { id: "tutor", label: "Voice Tutor 🎙️", Ic: MicIcon },
                ].map(({ id, label, Ic }) => {
                  const isActive = panelTab === id;
                  return (
                    <button key={id} onClick={() => setPanelTab(id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: "100%", background: "none", border: "none", borderBottom: `2px solid ${isActive ? "#4F8EF7" : "transparent"}`, cursor: "pointer", fontFamily: "inherit", fontSize: 11, fontWeight: isActive ? 600 : 400, color: isActive ? IDE.text : IDE.textDim, transition: "all 0.12s", whiteSpace: "nowrap" }}>
                      <Ic size={11} color={id === "ai" && isActive ? "#A78BFA" : id === "plots" && isActive ? "#34D399" : undefined} />
                      {label}
                      {id === "plots" && plots.length > 0 && <PulseDot color="#34D399" />}
                    </button>
                  );
                })}
                <button onClick={() => setPanelOpen(false)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", padding: "0 10px", color: IDE.textDim, display: "flex", alignItems: "center" }}><XIcon size={12} color={IDE.textDim} /></button>
              </div>

              <div style={{ flex: 1, overflow: "auto", padding: "10px 16px" }}>
                {/* Adaptive Elo Feedback & Next/Remedial Lab Switcher */}
                {eloBanner && (
                  <div style={{
                    display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10,
                    marginBottom: 10, padding: "8px 12px", borderRadius: 6,
                    background: eloBanner.passed ? "rgba(52,211,153,0.12)" : "rgba(245,158,11,0.12)",
                    borderLeft: `3px solid ${eloBanner.passed ? "#34D399" : "#F59E0B"}`,
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: eloBanner.passed ? "#34D399" : "#FBBF24" }}>
                      {eloBanner.passed ? "✅ " : "📉 "}{eloBanner.text}
                    </span>
                    {recommendedMod && (
                      <button
                        onClick={() => loadModule(recommendedMod)}
                        style={{
                          background: eloBanner.passed ? "#34D399" : "#F59E0B",
                          color: "#000", border: "none", borderRadius: 5,
                          padding: "4px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer",
                        }}
                      >
                        {eloBanner.passed ? "Next Lab → " : "Try Easier Lab → "}
                        {recommendedMod.title} (Elo {recommendedMod.task_elo})
                      </button>
                    )}
                  </div>
                )}

                {error && (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 12, padding: "8px 10px", background: "rgba(248,113,113,0.15)", borderRadius: 6, borderLeft: "3px solid #EF4444" }}>
                    <AlertIcon size={14} color="#EF4444" />
                    <pre style={{ margin: 0, fontSize: 11.5, color: "#FCA5A5", fontFamily: MONO, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{error}</pre>
                  </div>
                )}

                {panelTab === "terminal" && (
                  <>
                    <pre style={{ margin: 0, fontFamily: MONO, fontSize: isMobile ? 11 : 12, lineHeight: 1.75, color: output ? "#34D399" : IDE.textDim, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {output || (running ? "$ Executing & grading in isolated Docker sandbox…" : "$ Ready — press Run & Grade to test your solution.")}
                    </pre>
                    {execTime > 0 && <div style={{ marginTop: 8, fontSize: 10, color: IDE.textDim }}>⚡ Docker Sandbox execution: {execTime}ms</div>}
                  </>
                )}

                {panelTab === "ai" && (aiLoad ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}><SpinIcon Icon={ActivityIcon} size={13} color="#A78BFA" /><span style={{ fontSize: 12, color: IDE.textDim }}>Reviewing your code…</span></div>
                ) : aiNote ? (
                  <FadeIn><div style={{ fontSize: isMobile ? 12.5 : 13.5, color: "#CDD6F4", lineHeight: 1.85, whiteSpace: "pre-wrap", fontFamily: "'Inter', sans-serif" }}>{aiNote}</div></FadeIn>
                ) : (
                  <span style={{ fontSize: 12, color: IDE.textDim }}>Click "AI Review" to get mentor feedback on your Python code.</span>
                ))}

                {panelTab === "plots" && (plots.length > 0 ? (
                  <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", justifyContent: "center" }}>
                    {plots.map((imgBase64, index) => (
                      <img key={index} src={`data:image/png;base64,${imgBase64}`} alt={`Plot ${index + 1}`} style={{ maxWidth: "100%", maxHeight: "250px", border: "1px solid #1E2028", borderRadius: "8px", padding: "4px", background: "white" }} />
                    ))}
                  </div>
                ) : (
                  <div style={{ color: IDE.textDim, fontSize: 12, textAlign: "center", marginTop: "20px" }}>No plots generated yet.</div>
                ))}

                {panelTab === "tutor" && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16, padding: "20px 0" }}>
                    <button onClick={isRecording ? stopRecording : startRecording} disabled={isProcessing} style={{ width: 64, height: 64, borderRadius: "50%", border: "none", background: isRecording ? "rgba(239, 68, 68, 0.2)" : "rgba(79, 142, 247, 0.15)", color: isRecording ? "#EF4444" : "#4F8EF7", cursor: isProcessing ? "wait" : "pointer", boxShadow: isRecording ? "0 0 20px rgba(239,68,68,0.4)" : "none", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", opacity: isProcessing ? 0.5 : 1 }}>
                      {isProcessing ? <SpinIcon Icon={ActivityIcon} size={28} color="#4F8EF7" /> : <MicIcon size={28} color="currentColor" />}
                    </button>
                    <div style={{ color: IDE.textDim, fontSize: 13, fontWeight: 500 }}>
                      {isProcessing ? "Analyzing your question..." : isRecording ? "Listening... Click again to stop." : "Click the mic to ask a question about your code."}
                    </div>
                    {tutorMsg && (
                      <div style={{ padding: "12px 16px", background: "rgba(167, 139, 250, 0.1)", borderLeft: "3px solid #A78BFA", borderRadius: 4, width: "100%", maxWidth: 600, color: "#CDD6F4", fontSize: 13, lineHeight: 1.6 }}>
                        <strong>🤖 AI Tutor:</strong> {tutorMsg}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ LIVE ELO + XP COMPLETION POPUP ═══ */}
      {xpRewardData && (
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          background: "rgba(10, 11, 14, 0.96)", border: "1px solid #34D399",
          boxShadow: "0 0 25px rgba(52, 211, 153, 0.22)", borderRadius: 12, padding: "24px 32px",
          zIndex: 1000, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, backdropFilter: "blur(8px)",
        }}>
          <div style={{ background: "rgba(52,211,153,0.15)", borderRadius: "50%", padding: 12 }}>
            <CheckIcon size={30} color="#34D399" />
          </div>
          <h2 style={{ margin: 0, color: "#CDD6F4", fontSize: 20, fontWeight: 700, textTransform: "uppercase" }}>Lab Passed!</h2>
          <p style={{ margin: 0, color: "#34D399", fontSize: 16, fontWeight: 600 }}>
            +{xpRewardData.xpEarned} XP · Elo {xpRewardData.eloChange >= 0 ? "+" : ""}{xpRewardData.eloChange}
          </p>
          <div style={{ display: "flex", gap: 16, marginTop: 6, padding: "10px 16px", background: "#0F1115", borderRadius: 8, border: "1px solid #1E2028" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: "#6C7086", textTransform: "uppercase" }}>Elo Rating</span>
              <span style={{ fontSize: 16, color: "#34D399", fontWeight: 700 }}>{xpRewardData.newElo}</span>
            </div>
            <div style={{ width: 1, background: "#1E2028" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: "#6C7086", textTransform: "uppercase" }}>Tier</span>
              <span style={{ fontSize: 15, color: "#4F8EF7", fontWeight: 700 }}>{xpRewardData.tier}</span>
            </div>
            <div style={{ width: 1, background: "#1E2028" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: "#6C7086", textTransform: "uppercase" }}>Level</span>
              <span style={{ fontSize: 16, color: "#C678DD", fontWeight: 700 }}>{xpRewardData.level}</span>
            </div>
          </div>
          {xpRewardData.nextLab && (
            <button
              onClick={() => loadModule(xpRewardData.nextLab)}
              style={{ marginTop: 8, background: "#4F8EF7", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
            >
              Start Recommended: {xpRewardData.nextLab.title} (Elo {xpRewardData.nextLab.task_elo}) →
            </button>
          )}
        </div>
      )}

      {/* ═══ STATUS BAR ═══ */}
      <div style={{ height: 22, background: "#071526", borderTop: `1px solid ${IDE.border}`, display: "flex", alignItems: "center", padding: "0 12px", gap: 12, flexShrink: 0, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><GitIcon size={9} color="#4F8EF7" /><span style={{ fontSize: 9.5, color: "#4F8EF7", fontWeight: 600 }}>main</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor }} /><span style={{ fontSize: 9.5, color: IDE.textDim }}>{statusText}</span></div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, overflow: "hidden" }}>
          {(isMobile ? [`Elo ${liveElo}`, `Ln ${cursorLine}`] : [`Elo ${liveElo} (${liveTier})`, "Docker Sandbox", `Ln ${cursorLine}`, `${lineCount} lines`]).map((s, i) => (
            <span key={i} style={{ fontSize: 9.5, color: IDE.textDim, whiteSpace: "nowrap" }}>{s}</span>
          ))}
        </div>
        <button onClick={() => setPanelOpen((p) => !p)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, color: IDE.textDim, padding: 0 }}>
          <PanelIcon size={9} color={IDE.textDim} />
          {!isMobile && <span style={{ fontSize: 9.5, color: IDE.textDim }}>Panel</span>}
        </button>
      </div>
    </div>
  );
}

