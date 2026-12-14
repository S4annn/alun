"""Small public Spotify catalog adapter. Never accepts account credentials."""
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit
import json
import re
from spotify_scraper import SpotifyClient

KINDS = ('track', 'album', 'artist', 'playlist', 'show', 'episode')


def item(kind, obj, image=''):
    images = obj.images
    artist = ', '.join(a.name for a in getattr(obj, 'artists', ()))
    return dict(kind=kind, id=obj.id, name=obj.name,
                image=images[0].url if images else image,
                artist=artist or getattr(getattr(obj, 'show', None), 'name', ''),
                seconds=getattr(obj, 'duration_ms', 0) // 1000)


def catalog(client, kind, value, limit=50):
    if kind == 'search':
        result = client.search(value, limit=6)
        return dict(items=[item(k, obj) for k in KINDS for obj in getattr(result, k+'s')])
    if kind == 'playlist':
        obj = client.get_playlist(value, max_tracks=limit)
        entries = [row.track for row in obj.tracks if row.track]
    elif kind == 'artist':
        obj = client.get_artist(value)
        return dict(title=obj.name, items=[item('track', t) for t in obj.top_tracks]
                    + [item('album', a) for a in (*obj.albums, *obj.singles)[:24]])
    elif kind == 'album':
        obj = client.get_album(value)
        entries = obj.tracks
    elif kind == 'show':
        obj = client.get_show(value, max_episodes=20)
        entries = obj.episodes
    else:
        obj = client.get_track(value) if kind == 'track' else client.get_episode(value)
        entry = item(kind, obj)
        entry['preview'] = obj.preview_url
        return dict(items=[entry])
    image = obj.images[0].url if obj.images else ''
    return dict(title=obj.name, items=[item('episode' if kind == 'show' else 'track', t, image)
                                       for t in entries[:limit]])


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        args = parse_qs(urlsplit(self.path).query)
        kind = args.get('kind', ['search'])[0]
        value = args.get('q', [''])[0].strip()
        if kind == 'search':
            if not 2 <= len(value) <= 100:
                return self.send_error(400)
        elif kind not in KINDS or not re.fullmatch('[A-Za-z0-9]{22}', value):
            return self.send_error(400)
        locale = 'en-US' if args.get('lang') == ['en'] else 'id-ID'
        try:
            with SpotifyClient(locale=locale, timeout=6) as client:
                limit = 500 if kind == 'playlist' and args.get('import') == ['1'] else 50
                body = json.dumps(catalog(client, kind, value, limit)).encode()
        except Exception as exc:
            self.log_message('Spotify catalog: %s', type(exc).__name__)
            return self.send_error(502, 'Spotify catalog unavailable')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'public, max-age=60, s-maxage=300')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)
