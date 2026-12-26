#!/usr/bin/env python3
"""Aura Arena static server — Python standard library only, localhost by default."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")


def make_server(host="127.0.0.1", port=8765):
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    return ThreadingHTTPServer((host, port), handler)


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8765"))
    print(f"Aura Arena: http://{host}:{port}")
    make_server(host, port).serve_forever()
