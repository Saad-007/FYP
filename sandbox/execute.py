import json
import os
import resource
import subprocess
import tempfile
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TIMEOUT_SECONDS = 20.0
MARKER = "___EDU_GRADER_JSON___"

RUNNER_TEMPLATE = '''
import base64, io, json, sys, traceback

MARKER = "__MARKER__"
namespace = {"__name__": "__main__"}
result = {"passed": False, "error": None, "stage": "execution", "plots": []}

def _capture_plots():
    try:
        if "matplotlib.pyplot" in sys.modules:
            plt = sys.modules["matplotlib.pyplot"]
            for num in plt.get_fignums():
                fig = plt.figure(num)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", bbox_inches="tight", dpi=110)
                buf.seek(0)
                b64 = base64.b64encode(buf.read()).decode("utf-8")
                result["plots"].append(f"data:image/png;base64,{b64}")
            plt.close("all")
    except Exception:
        pass

try:
    with open("main.py", "r", encoding="utf-8") as f:
        user_src = f.read()
    exec(compile(user_src, "main.py", "exec"), namespace)
    _capture_plots()

    result["stage"] = "grading"
    with open("tests.py", "r", encoding="utf-8") as f:
        test_src = f.read().strip()
    if test_src:
        exec(compile(test_src, "tests.py", "exec"), namespace)

    result["passed"] = True
except AssertionError as e:
    _capture_plots()
    result["error"] = f"Test Failed: {str(e) or 'Output did not match expected criteria.'}"
except Exception:
    _capture_plots()
    result["error"] = traceback.format_exc()

print("\\n" + MARKER + json.dumps(result))
'''.replace("__MARKER__", MARKER)


def _apply_limits():
    # Hard CPU time cap (20s) + Max file write cap (2MB)
    resource.setrlimit(resource.RLIMIT_CPU, (20, 20))
    resource.setrlimit(resource.RLIMIT_FSIZE, (2 * 1024 * 1024, 2 * 1024 * 1024))


def run_code(code_string, test_script=""):
    start = time.time()
    env = os.environ.copy()
    # Prevent NumPy/OpenBLAS thread explosion & configure headless Matplotlib
    env["OPENBLAS_NUM_THREADS"] = "1"
    env["OMP_NUM_THREADS"] = "1"
    env["MKL_NUM_THREADS"] = "1"
    env["NUMEXPR_NUM_THREADS"] = "1"
    env["LOKY_MAX_CPU_COUNT"] = "1"
    env["MPLBACKEND"] = "Agg"
    env["MPLCONFIGDIR"] = "/tmp/matplotlib"

    with tempfile.TemporaryDirectory(prefix="sbx_") as tmpdir:
        with open(os.path.join(tmpdir, "main.py"), "w", encoding="utf-8") as f:
            f.write(code_string or "")
        with open(os.path.join(tmpdir, "tests.py"), "w", encoding="utf-8") as f:
            f.write(test_script or "")
        with open(os.path.join(tmpdir, "runner.py"), "w", encoding="utf-8") as f:
            f.write(RUNNER_TEMPLATE)

        try:
            proc = subprocess.run(
                ["python", "runner.py"],
                cwd=tmpdir,
                env=env,
                capture_output=True,
                text=True,
                timeout=TIMEOUT_SECONDS,
                preexec_fn=_apply_limits,
            )
            exec_ms = int((time.time() - start) * 1000)

            # SIGKILL (-9) inside capped container = OOM kill
            if proc.returncode == -9:
                return {
                    "success": False,
                    "passed": False,
                    "timedOut": False,
                    "output": "",
                    "error": "Memory Limit Exceeded: Code tried to allocate too much RAM.",
                    "plots": [],
                    "executionMs": exec_ms,
                }

            raw_stdout = proc.stdout or ""
            if MARKER in raw_stdout:
                user_out, json_part = raw_stdout.split(MARKER, 1)
                grader = json.loads(json_part.strip())
                passed = bool(grader.get("passed"))
                err = grader.get("error") or (proc.stderr.strip() if proc.stderr else None)
                plots = grader.get("plots") or []
                return {
                    "success": passed,
                    "passed": passed,
                    "timedOut": False,
                    "output": user_out.strip(),
                    "error": err,
                    "plots": plots,
                    "executionMs": exec_ms,
                }

            return {
                "success": False,
                "passed": False,
                "timedOut": False,
                "output": raw_stdout.strip(),
                "error": (proc.stderr or "Execution terminated unexpectedly.").strip(),
                "plots": [],
                "executionMs": exec_ms,
            }

        except subprocess.TimeoutExpired:
            return {
                "success": False,
                "passed": False,
                "timedOut": True,
                "output": "",
                "error": "Timeout Error: Code exceeded 20-second limit (possible infinite loop).",
                "plots": [],
                "executionMs": int((time.time() - start) * 1000),
            }
        except Exception as e:
            return {
                "success": False,
                "passed": False,
                "timedOut": False,
                "output": "",
                "error": str(e),
                "plots": [],
                "executionMs": int((time.time() - start) * 1000),
            }


class SandboxHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok"}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

    def do_POST(self):
        content_length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(content_length)

        try:
            request_json = json.loads(post_data)
            code = request_json.get("code", "")
            test_script = request_json.get("test_script", "")

            result = run_code(code, test_script)

            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(result).encode("utf-8"))
        except Exception:
            self.send_response(400)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Invalid payload"}).encode("utf-8"))


def run(port=8000):
    server_address = ("0.0.0.0", port)
    httpd = ThreadingHTTPServer(server_address, SandboxHandler)
    print(f"Secure Multi-Threaded Sandbox API listening on port {port}...", flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    run()
