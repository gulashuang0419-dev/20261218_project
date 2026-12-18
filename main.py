from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import shutil
import subprocess


def main():
    root = Path(__file__).resolve().parent
    node = shutil.which("node")
    if not node or not (root / "node_modules/@mediapipe/tasks-vision").exists():
        raise SystemExit("Install Node.js and run npm ci first.")
    subprocess.run([node, "build.mjs"], cwd=root, check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(root / "dist"))
    with ThreadingHTTPServer(("127.0.0.1", 8000), handler) as server:
        print("http://127.0.0.1:8000", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
