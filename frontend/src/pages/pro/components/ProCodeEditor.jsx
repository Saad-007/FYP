import React, { useState } from "react";
import Editor from "@monaco-editor/react";

const ProCodeEditor = () => {
  const [code, setCode] = useState("# EduAIQuest — Pro World Sandbox\n\ndef solve_challenge():\n    print('Hello, Hacker!')\n\nsolve_challenge()");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput("Executing in Docker Sandbox...");

    try {
      // Apne backend API ka route yahan dalein
      const response = await fetch("http://localhost:5000/api/workspace/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code,
          language: "python",
          taskType: "sandbox_practical"
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setOutput(data.output || "Code executed successfully, but no output.");
      } else {
        setOutput(data.error || "Execution failed.");
      }
    } catch (error) {
      setOutput("Network Error: Backend se connect nahi ho paya.");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 p-4 font-sans text-gray-200">
      {/* Header Panel */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
          // PRO_CODE_SPACE
        </h2>
        <button
          onClick={handleRunCode}
          disabled={isRunning}
          className={`px-6 py-2 rounded font-bold uppercase tracking-wider transition-all duration-300 ${
            isRunning
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-purple-600 text-white hover:bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.6)]"
          }`}
        >
          {isRunning ? "Running..." : "Run Code"}
        </button>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-grow border border-gray-800 rounded shadow-[0_0_10px_rgba(0,0,0,0.5)] overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="python"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value)}
          options={{
            fontSize: 16,
            minimap: { enabled: false },
            fontFamily: "'Fira Code', monospace",
            cursorBlinking: "smooth",
            smoothScrolling: true,
          }}
        />
      </div>

      {/* Terminal Output Panel */}
      <div className="h-48 mt-4 bg-black border border-cyan-900 rounded p-4 overflow-y-auto">
        <div className="text-gray-500 text-sm mb-2">TERMINAL_OUTPUT &gt;_</div>
        <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
          {output}
        </pre>
      </div>
    </div>
  );
};

export default ProCodeEditor;

