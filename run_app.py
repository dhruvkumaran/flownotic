import subprocess
import os
import signal
import sys
import time
import threading

def stream_output(process, prefix):
    """Streams the output of a process to the console with a prefix."""
    for line in iter(process.stdout.readline, ''):
        if line:
            print(f"{prefix} {line.strip()}")

import socket

def get_free_port(start_port):
    """Finds a free port starting from start_port."""
    port = start_port
    while port < 65535:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(('localhost', port)) != 0:
                return port
            port += 1
    return start_port

def run_app():
    # Get the root directory
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    # Dynamic Port Assignment
    backend_port = get_free_port(8000)
    frontend_port = get_free_port(3000)

    # Backend configuration
    backend_python = os.path.join(backend_dir, ".venv", "bin", "python")
    if not os.path.exists(backend_python):
        backend_python = "python3"
    
    backend_cmd = [
        backend_python, "-m", "uvicorn", "app.main:app", 
        "--host", "0.0.0.0", "--port", str(backend_port), "--reload"
    ]

    # Frontend configuration
    # Pass the backend port to Vite via environment variable
    frontend_env = os.environ.copy()
    frontend_env["VITE_BACKEND_URL"] = f"http://localhost:{backend_port}"
    
    frontend_cmd = ["npm", "run", "dev", "--", "--port", str(frontend_port)]

    print("\n" + "="*50)
    print("🚀  FLOWNOTIC DEVELOPMENT RUNNER  🚀")
    print("="*50 + "\n")

    # Start Backend
    print("👉 Starting Backend (FastAPI)...")
    try:
        backend_process = subprocess.Popen(
            backend_cmd, 
            cwd=backend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1
        )
    except Exception as e:
        print(f"❌ Failed to start Backend: {e}")
        sys.exit(1)

    # Start Frontend
    print("👉 Starting Frontend (Vite)...")
    try:
        frontend_process = subprocess.Popen(
            frontend_cmd, 
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            env=frontend_env
        )
    except Exception as e:
        print(f"❌ Failed to start Frontend: {e}")
        backend_process.terminate()
        sys.exit(1)

    # Setup output streaming threads
    backend_thread = threading.Thread(target=stream_output, args=(backend_process, "[\033[94mBACKEND\033[0m]"))
    frontend_thread = threading.Thread(target=stream_output, args=(frontend_process, "[\033[92mFRONTEND\033[0m]"))
    
    backend_thread.daemon = True
    frontend_thread.daemon = True
    
    backend_thread.start()
    frontend_thread.start()

    def signal_handler(sig, frame):
        print("\n\n🛑  Shutting down gracefully...")
        backend_process.terminate()
        frontend_process.terminate()
        print("✅ Done. See you next time!\n")
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)

    print("\n" + "-"*50)
    print("✅ BOTH SERVICES ARE NOW RUNNING!")
    print(f"🔗 Backend API:  http://localhost:{backend_port}")
    print(f"🔗 Frontend UI:   http://localhost:{frontend_port}")
    print("-"*50)
    print("💡 Press Ctrl+C to stop both processes.\n")

    # Monitor processes
    try:
        while True:
            time.sleep(2)
            if backend_process.poll() is not None:
                print("\n❌ Backend process has stopped unexpectedly.")
                break
            if frontend_process.poll() is not None:
                print("\n❌ Frontend process has stopped unexpectedly.")
                break
    except KeyboardInterrupt:
        pass
    finally:
        backend_process.terminate()
        frontend_process.terminate()

if __name__ == "__main__":
    run_app()
