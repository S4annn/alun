"""Aggregate GitHub release asset counts. No client identifiers or write endpoint."""
from http.server import BaseHTTPRequestHandler
import json
import re
from urllib.request import Request, urlopen


def counts(releases):
    files = {}
    for release in releases:
        for asset in release.get("assets", []):
            name = asset["name"]
            if asset["state"] == "uploaded" and re.fullmatch(r"Alun-\d+\.\d+\.\d+\.apk", name):
                files[name] = asset["browser_download_url"]
    return {"total": sum(a["download_count"] for r in releases for a in r["assets"]
                        if a["name"] in files and a["state"] == "uploaded"), "files": files}


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            req = Request("https://api.github.com/repos/S4annn/alun/releases?per_page=100",
                          headers={"User-Agent": "Alun-release-counter"})
            with urlopen(req, timeout=4) as response:
                data = counts(json.load(response))
        except (OSError, ValueError, KeyError, TypeError):
            data = {"total": 0, "files": {}}
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=600")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
