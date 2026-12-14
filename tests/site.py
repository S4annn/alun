"""Local test fixture matching the public landing and player routes."""
import sys
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from local_player import Alun


class Site(Alun):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path.startswith('/api/'):
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.end_headers()
            self.wfile.write(b'{"items":[]}' if path in ('/api/spotify','/api/youtube') else b'{}')
            return
        if path == '/':
            self.path = '/download/index.html'
        elif path not in ('/download/landing.css', '/download/landing.js', '/download/senja.mp3') and not (
            path.startswith('/download/') and Path(path).suffix in ('.webp', '.png', '.jpg')
            and '..' not in path and '%' not in path and chr(92) not in path
        ):
            return super().do_GET()
        return SimpleHTTPRequestHandler.do_GET(self)


with ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), Site) as server:
    if len(sys.argv)==2:
        server.serve_forever()
    else:
        import subprocess
        import threading
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            for suite in sys.argv[2:]:
                subprocess.run(["node","tests/"+suite+".cjs","http://127.0.0.1:"+sys.argv[1]],check=True)
        finally:
            server.shutdown()
