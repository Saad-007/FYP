const SANDBOX_URL = process.env.SANDBOX_URL || "http://python_sandbox:8000";

export async function runPythonSandbox({ userCode, testScript = "" }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000); // 25 seconds timeout

  try {
    const response = await fetch(SANDBOX_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: userCode || "",
        test_script: testScript || "",
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Sandbox returned HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      passed: Boolean(data.passed ?? data.success),
      timedOut: Boolean(data.timedOut),
      stdout: data.output || "",
      stderr: data.error || "",
      executionMs: data.executionMs || 0,
    };
  } catch (err) {
    return {
      passed: false,
      timedOut: err.name === "AbortError",
      stdout: "",
      stderr:
        err.name === "AbortError"
          ? "Sandbox request timed out."
          : `Sandbox unreachable: ${err.message}`,
      executionMs: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}
