#!/usr/bin/env python3
"""带 no-store 头的静态服务，避免 30MB 单文件 HTML 被浏览器强缓存。

用法: python3 serve-nocache.py <root> [port]
"""
import http.server
import os
import socketserver
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, *args):
        pass


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8901
    os.chdir(root)
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(('', port), Handler) as httpd:
        print('serving %s on %d (no-store)' % (os.getcwd(), port), flush=True)
        httpd.serve_forever()


if __name__ == '__main__':
    main()
