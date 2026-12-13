"""Windows launcher for the local Alun web player."""
import os
from pathlib import Path
import subprocess
import sys
import time
from urllib.request import urlopen
import webbrowser
from http.server import ThreadingHTTPServer
from local_player import Alun

PORT = 8357
HOME = f'http://127.0.0.1:{PORT}/'


class Desktop(Alun):
    def do_GET(self):
        if self.path == '/desktop-active' and self.headers.get('Host') == f'127.0.0.1:{PORT}':
            self.server.active = time.monotonic()
            self.send_response(204)
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Alun', 'desktop')
            self.end_headers()
            return
        super().do_GET()


def launch():
    for app in (r'Google\Chrome\Application\chrome.exe', r'Microsoft\Edge\Application\msedge.exe'):
        for root in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'):
            exe = Path(os.environ.get(root, '')) / app
            if exe.is_absolute() and exe.is_file():
                subprocess.Popen([str(exe), '--app=' + HOME])
                return
    webbrowser.open(HOME)


def main():
    if sys.stderr is None:
        sys.stderr = open(os.devnull, 'w')
    try:
        server = ThreadingHTTPServer(('127.0.0.1', PORT), Desktop)
    except OSError:
        with urlopen(HOME + 'desktop-active', timeout=2) as check:
            if check.headers.get('X-Alun') != 'desktop':
                raise
        launch()
        return
    with server:
        server.timeout = 2
        server.active = time.monotonic()
        if '--serve' not in sys.argv:
            launch()
        while time.monotonic() - server.active < 150:
            server.handle_request()


if __name__ == '__main__':
    main()

