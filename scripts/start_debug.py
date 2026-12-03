"""Unified debug launcher for ATLAS (Backend + Frontend + Ngrok).

Starts all three services in a single terminal with prefixed logs and clean
Ctrl+C shutdown:
  1. FastAPI Backend on :8000 (--log-level debug; attaches debugpy :5678 if installed)
  2. Next.js Frontend on :3000 (NODE_OPTIONS=--inspect=9229)
  3. Ngrok static tunnel via scripts/start_tunnel.py

Usage:
    uv run python scripts/start_debug.py
    uv run python scripts/start_debug.py --no-ngrok
    uv run python scripts/start_debug.py --wait-for-debugger
"""

from __future__ import annotations

import argparse
import importlib.util
import os
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path

import httpx

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

REPO_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIR = REPO_ROOT / "3.frontend"
TUNNEL_SCRIPT = REPO_ROOT / "scripts" / "start_tunnel.py"
HEALTH_URL = "http://127.0.0.1:8000/health"


def _stream_output(prefix: str, pipe: object) -> None:
    """Forward lines from a child process pipe with a readable service prefix."""
    if pipe is None:
        return
    try:
        for line in iter(pipe.readline, ""):  # type: ignore[attr-defined]
            if not line:
                break
            print(f"[{prefix}] {line.rstrip()}", flush=True)
    except Exception:
        pass


def _wait_for_backend(timeout_s: float = 25.0) -> bool:
    """Poll FastAPI /health until ready or timeout."""
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            r = httpx.get(HEALTH_URL, timeout=1.5)
            if r.status_code == 200:
                return True
        except Exception:
            pass
        time.sleep(0.5)
    return False


def _terminate_tree(proc: subprocess.Popen[str]) -> None:
    """Terminate a child process and its subprocess tree cleanly on Windows/POSIX."""
    if proc.poll() is not None:
        return
    try:
        if sys.platform == "win32":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False,
            )
        else:
            proc.terminate()
            proc.wait(timeout=5)
    except Exception:
        proc.kill()


def main() -> None:
    parser = argparse.ArgumentParser(description="Start ATLAS full stack in debug mode.")
    parser.add_argument("--no-ngrok", action="store_true", help="Skip starting the ngrok tunnel.")
    parser.add_argument(
        "--wait-for-debugger",
        action="store_true",
        help="Pause backend startup until VS Code attaches on port 5678 (requires debugpy).",
    )
    parser.add_argument(
        "--debug-port",
        type=int,
        default=5678,
        help="Port for debugpy listener when debugpy is installed (default: 5678).",
    )
    args = parser.parse_args()

    base_env = os.environ.copy()
    py_path_entries = [str(REPO_ROOT / "2.src"), str(REPO_ROOT)]
    if base_env.get("PYTHONPATH"):
        py_path_entries.append(base_env["PYTHONPATH"])
    base_env["PYTHONPATH"] = os.pathsep.join(py_path_entries)
    base_env["ATLAS_LOG_LEVEL"] = "DEBUG"
    base_env["PYTHONUNBUFFERED"] = "1"

    has_debugpy = importlib.util.find_spec("debugpy") is not None

    if args.wait_for_debugger and not has_debugpy:
        print(
            "[DEBUG] --wait-for-debugger requer 'debugpy' no .venv. "
            "Instale com: uv add --optional dev debugpy",
            flush=True,
        )
        sys.exit(1)

    # 1. Backend command
    if has_debugpy:
        back_cmd = [
            sys.executable,
            "-m",
            "debugpy",
            "--listen",
            f"127.0.0.1:{args.debug_port}",
        ]
        if args.wait_for_debugger:
            back_cmd.append("--wait-for-client")
        back_cmd.extend(
            [
                "-m",
                "uvicorn",
                "api.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
                "--log-level",
                "debug",
            ]
        )
    else:
        back_cmd = [
            sys.executable,
            "-m",
            "uvicorn",
            "api.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            "8000",
            "--reload",
            "--log-level",
            "debug",
        ]

    # 2. Frontend command (invoke Next.js directly so npm doesn't steal inspector port 9229;
    #    use '--inspect=9229' without host prefix because Next.js parses the numeric port to spawn workers)
    node_exe = shutil.which("node.exe" if sys.platform == "win32" else "node") or "node"
    next_bin = FRONTEND_DIR / "node_modules" / "next" / "dist" / "bin" / "next"
    front_env = base_env.copy()
    if next_bin.exists():
        front_env["NODE_OPTIONS"] = "--inspect=9229"
        front_cmd = [node_exe, str(next_bin), "dev", "-p", "3000"]
    else:
        npm_exe = shutil.which("npm.cmd" if sys.platform == "win32" else "npm") or "npm"
        front_cmd = [npm_exe, "run", "dev"]

    # 3. Ngrok command
    ngrok_cmd = [sys.executable, "-u", str(TUNNEL_SCRIPT)]

    print("=" * 68, flush=True)
    print("ATLAS — Full Stack Debug Runner", flush=True)
    print("=" * 68, flush=True)
    if has_debugpy:
        print(
            f"[BACK ] debugpy ativo em 127.0.0.1:{args.debug_port} "
            "(use 'ATLAS: Attach Backend (5678)' no VS Code)",
            flush=True,
        )
    else:
        print(
            "[BACK ] Rodando com --log-level debug e --reload "
            "(dica: 'uv add --optional dev debugpy' habilita Attach na porta 5678)",
            flush=True,
        )
    print("[FRONT] Next.js dev server em :3000 (Node inspector em :9229)", flush=True)
    if not args.no_ngrok:
        print("[NGROK] Túnel será iniciado via scripts/start_tunnel.py após /health", flush=True)
    print("Pressione CTRL+C para encerrar todos os serviços.\n", flush=True)

    processes: list[tuple[str, subprocess.Popen[str]]] = []

    try:
        back_proc = subprocess.Popen(
            back_cmd,
            cwd=str(REPO_ROOT),
            env=base_env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        processes.append(("BACK", back_proc))
        threading.Thread(target=_stream_output, args=("BACK ", back_proc.stdout), daemon=True).start()

        front_proc = subprocess.Popen(
            front_cmd,
            cwd=str(FRONTEND_DIR),
            env=front_env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        processes.append(("FRONT", front_proc))
        threading.Thread(target=_stream_output, args=("FRONT", front_proc.stdout), daemon=True).start()

        if not args.no_ngrok:
            if args.wait_for_debugger:
                print(
                    f"[DEBUG] Aguardando VS Code anexar na porta {args.debug_port} para iniciar o backend...",
                    flush=True,
                )
            elif _wait_for_backend():
                print("[DEBUG] Backend saudável em http://127.0.0.1:8000/health", flush=True)
            else:
                print("[DEBUG] Aviso: /health não respondeu a tempo; iniciando ngrok mesmo assim.", flush=True)

            ngrok_proc = subprocess.Popen(
                ngrok_cmd,
                cwd=str(REPO_ROOT),
                env=base_env,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            processes.append(("NGROK", ngrok_proc))
            threading.Thread(
                target=_stream_output, args=("NGROK", ngrok_proc.stdout), daemon=True
            ).start()

        reported_exits: set[str] = set()
        while True:
            for name, proc in processes:
                code = proc.poll()
                if code is not None and name not in reported_exits:
                    reported_exits.add(name)
                    print(f"\n[DEBUG] Processo {name} encerrou (exit code {code}).", flush=True)
                    if name == "BACK":
                        return
            time.sleep(0.5)

    except KeyboardInterrupt:
        print("\n[DEBUG] Encerrando todos os serviços...", flush=True)
    finally:
        for _, proc in reversed(processes):
            _terminate_tree(proc)
        print("[DEBUG] Todos os serviços foram encerrados.", flush=True)


if __name__ == "__main__":
    main()
