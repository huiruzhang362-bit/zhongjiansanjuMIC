#!/usr/bin/env python3
"""Compatibility entry point: python3 serve-nocache.py [root] [port]."""
import sys
from pathlib import Path

# Import the project's one canonical no-cache HTTP implementation.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from cacheless_server import serve

if __name__ == "__main__":
    serve(int(sys.argv[2]) if len(sys.argv) > 2 else 8901,
          sys.argv[1] if len(sys.argv) > 1 else ".")
