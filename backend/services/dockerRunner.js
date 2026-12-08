const RAW_SANDBOX_URL =
  process.env.SANDBOX_URL || "http://localhost:8000";

function buildCandidateUrls(rawUrl) {
  const clean = rawUrl.replace(/\/+$/, "");
  const urls = new Set([clean]);

  if (!/\/(execute|run)$/i.test(clean)) {
    urls.add(`${clean}/execute`);
  }

  if (clean.includes("localhost")) {
    urls.add(clean.replace("localhost", "127.0.0.1"));
    if (!/\/(execute|run)$/i.test(clean)) {
      urls.add(`${clean.replace("localhost", "127.0.0.1")}/execute`);
    }
  }

  urls.add("http://python_sandbox:8000");
  urls.add("http://python_sandbox:8000/execute");

  return Array.from(urls);
}

export async function runPythonSandbox({ userCode, testScript = "" }) {
  const candidates = buildCandidateUrls(RAW_SANDBOX_URL);
  let lastError = null;

  for (const targetUrl of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: userCode || "",
          test_script: testScript || "",
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status} from ${targetUrl}`);
        continue;
      }

      const data = await response.json();
      return {
        passed: Boolean(data.passed ?? data.success),
        timedOut: Boolean(data.timedOut),
        stdout: data.output || "",
        stderr: data.error || "",
        plots: data.plots || data.images || [],
        executionMs: data.executionMs || 0,
      };
    }
     catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (err.name === "AbortError") {
        return {
          passed: false,
          timedOut: true,
          stdout: "",
          stderr: "Sandbox request timed out.",
          executionMs: 0,
        };
      }
    }
  }

  const causeCode = lastError?.cause?.code || lastError?.code || "";
  const detail = causeCode ? `${lastError.message} (${causeCode})` : lastError?.message || "fetch failed";

  return {
    passed: false,
    timedOut: false,
    stdout: "",
    stderr: `Sandbox unreachable: ${detail} [checked ${RAW_SANDBOX_URL}]`,
    executionMs: 0,
  };
}