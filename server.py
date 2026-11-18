#!/usr/bin/env python3
"""
ApexTracker - Local High-Performance HTTP Server
Run with: python server.py
Serves at: http://localhost:8080
"""

import http.server
import socketserver
import os
import sys
import webbrowser

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class CyberHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and caching headers for PWA & ES modules
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def guess_type(self, path):
        # Ensure correct MIME types for modern ES modules and PWA manifest
        if path.endswith(".js"):
            return "application/javascript"
        if path.endswith(".json") or path.endswith(".webmanifest"):
            return "application/manifest+json"
        if path.endswith(".css"):
            return "text/css"
        return super().guess_type(path)

def run():
    os.chdir(DIRECTORY)
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    
    # Try finding an open port if 8080 is taken
    port = PORT
    for attempt in range(5):
        try:
            with socketserver.TCPServer(("", port), CyberHandler) as httpd:
                print("=" * 60)
                print(f"[ApexTracker] Local PWA Server Activated on Port {port}")
                print(f"URL: http://localhost:{port}")
                print(f"Serving from: {DIRECTORY}")
                print("=" * 60)
                print("Press Ctrl+C to terminate.")
                
                # Auto open in default browser
                try:
                    webbrowser.open(f"http://localhost:{port}")
                except Exception:
                    pass
                
                httpd.serve_forever()
                break
        except OSError:
            print(f"Port {port} busy, trying {port + 1}...")
            port += 1

if __name__ == "__main__":
    try:
        run()
    except KeyboardInterrupt:
        print("\n[ApexTracker] Server shut down gracefully.")
        sys.exit(0)
