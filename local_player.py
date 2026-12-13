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
        if self.headers.get('Host') != '127.0.0.1:8313':
            return self.send_error(400)
        url = urlsplit(self.path)
        if url.path == '/api/stream':
            return handler.do_GET(self)
        if url.path == '/api/youtube':
            try:
                with urlopen('https://alun-jdku.vercel.app/api/youtube?' + url.query, timeout=12) as response:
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
        if url.path not in ('/', '/index.html', '/style.css', '/app.js', '/config.js',
                             '/profile.js', '/catalog.json') and not re.fullmatch(
                                 r'/(art/[\w-]+\.jpg|audio/[\w-]+\.mp3)', url.path):
            return self.send_error(404)
        if self.command == 'HEAD':
            return SimpleHTTPRequestHandler.do_HEAD(self)
        return SimpleHTTPRequestHandler.do_GET(self)

    do_HEAD = do_GET


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 8313), Alun) as server:
        print('Alun: http://127.0.0.1:8313/  (Ctrl+C to stop)', flush=True)
        server.serve_forever()
