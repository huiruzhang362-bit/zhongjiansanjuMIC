#!/usr/bin/env python3
"""Local MES development server; never caches project responses.

Usage: python3 cacheless_server.py [port] [directory]
Default: 127.0.0.1:8090, project root.
"""
import functools
import http.server
from pathlib import Path
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    """Serve fresh files on every request, without touching browser app data."""

    def send_head(self):
        # SimpleHTTPRequestHandler can otherwise return 304 for old conditional requests.
        for header in ("If-Modified-Since", "If-None-Match"):
            if header in self.headers:
                del self.headers[header]
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass


class ReusableHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def serve(port=8090, directory=None):
    root = Path(directory or Path(__file__).resolve().parent).resolve()
    if not root.is_dir():
        raise ValueError(f"Directory not found: {root}")
    handler = functools.partial(NoCacheHandler, directory=str(root))
    with ReusableHTTPServer(("127.0.0.1", int(port)), handler) as httpd:
        print(f"no-cache server on http://127.0.0.1:{port} serving {root}", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    serve(int(sys.argv[1]) if len(sys.argv) > 1 else 8090,
          sys.argv[2] if len(sys.argv) > 2 else None)
