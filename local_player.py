"""Serve Alun on this device only. Run with python local_player.py."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen
import re

from api.stream import handler


class Alun(handler, SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).parent), **kwargs)

    def do_GET(self):
        if self.headers.get('Host') != f'127.0.0.1:{self.server.server_port}':
            return self.send_error(400)
        url = urlsplit(self.path)
        if url.path == '/app':
            self.path = '/index.html'
        if url.path == '/api/spotify':
            from api.spotify import handler as spotify
            return spotify.do_GET(self)
        if url.path == '/api/stream':
            return handler.do_GET(self)
        if url.path == '/api/youtube':
            try:
                with urlopen('https://alun-music.vercel.app/api/youtube?' + url.query, timeout=12) as response:
                    data = response.read()
            except OSError:
                return self.send_error(502)
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(data)
            return
        if url.path not in ('/', '/app', '/index.html', '/style.css', '/app.js', '/config.js',
                             '/qr-codec.js', '/auth-client.js', '/profile.js', '/catalog.json', '/cloud.js', '/manifest.webmanifest',
                             '/icon192.png', '/icon512.png', '/sw.js') and not re.fullmatch(
                                 r'/(?:art/[\w-]+\.jpg|audio/[\w-]+\.mp3)', url.path):
            return self.send_error(404)
        if self.command == 'HEAD':
            return SimpleHTTPRequestHandler.do_HEAD(self)
        return SimpleHTTPRequestHandler.do_GET(self)

    do_HEAD = do_GET


if __name__ == '__main__':
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8313
    with ThreadingHTTPServer(('127.0.0.1', port), Alun) as server:
        print(f'Alun: http://127.0.0.1:{port}/  (Ctrl+C to stop)', flush=True)
        server.serve_forever()
