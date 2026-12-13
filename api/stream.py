from http.server import BaseHTTPRequestHandler
from urllib.parse import urlsplit, parse_qs
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from functools import lru_cache
import re
import time

from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError


@lru_cache(maxsize=128)
def resolve(video_id, time_bucket):
    # Only public, finite audio tracks. Never accept a media URL from the client.
    with YoutubeDL({
        'quiet': True, 'no_warnings': True, 'cachedir': False,
        'noplaylist': True, 'socket_timeout': 7, 'retries': 0,
        'extractor_retries': 0, 'format': 'bestaudio[ext=m4a][protocol=https]',
    }) as player:
        info = player.extract_info('https://www.youtube.com/watch?v=' + video_id, download=False)
    url = info['url']
    parts = urlsplit(url)
    if (parts.scheme != 'https' or not (parts.hostname or '').endswith('.googlevideo.com')
            or info.get('is_live') or not 0 < (info.get('duration') or 0) <= 1200):
        raise ValueError('Unavailable track')
    return url


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        video_id = parse_qs(urlsplit(self.path).query).get('id', [''])[0]
        if not re.fullmatch(r'[A-Za-z0-9_-]{11}', video_id):
            return self.send_error(400)
        if self.headers.get('Sec-Fetch-Site') == 'cross-site':
            return self.send_error(403)
        requested = self.headers.get('Range', 'bytes=0-')
        match = re.fullmatch(r'bytes=(\d{1,12})-(\d{0,12})', requested)
        if not match:
            return self.send_error(416)
        start = int(match[1])
        # Keep range responses below the function payload limit.
        end = start + 2 * 1024 * 1024 - 1
        if match[2]:
            end = min(end, int(match[2]))
        if start > end:
            return self.send_error(416)
        try:
            url = resolve(video_id, int(time.time() // 600))
            upstream = urlopen(Request(url, headers={'Range': f'bytes={start}-{end}'}), timeout=10)
        except DownloadError as error:
            message = str(error).lower()
            if 'sign in' in message or 'not a bot' in message:
                return self.send_error(403, 'Provider requires sign-in')
            if 'requested format' in message:
                return self.send_error(422, 'Audio format unavailable')
            if 'unavailable' in message or 'private video' in message:
                return self.send_error(404, 'Track unavailable')
            return self.send_error(502, 'Audio lookup failed')
        except HTTPError as error:
            return self.send_error(416 if error.code == 416 else 502)
        except ValueError:
            return self.send_error(422, 'Unsupported track')
        except Exception as error:
            print('Audio resolver failed:',type(error).__name__)
            return self.send_error(503, 'Audio service unavailable')
        with upstream:
            if upstream.status != 206 or not upstream.headers.get('Content-Range'):
                return self.send_error(502)
            self.send_response(206)
            self.send_header('Content-Type', 'audio/mp4')
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Cache-Control', 'private, no-store')
            self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
            self.send_header('Content-Range', upstream.headers['Content-Range'])
            self.send_header('Content-Length', upstream.headers['Content-Length'])
            self.end_headers()
            if self.command != 'HEAD':
                try:
                    while chunk := upstream.read(65536):
                        self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    pass

    do_HEAD = do_GET
