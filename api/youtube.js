const allowedRegions = new Set(['ID', 'US', 'KR', 'JP', 'GB']);
const videoId = /^[A-Za-z0-9_-]{11}$/;
const musicVideoFields = 'snippet,contentDetails,status';

function requestParams(query) {
  const region = query.regionCode || 'ID';
  if (!allowedRegions.has(region)) return null;

  if (query.resource === 'playlistItems') {
    const playlistId = query.playlistId;
    if (typeof playlistId !== 'string' || !/^PL[\w-]{8,64}$/.test(playlistId)) return null;
    const token=query.pageToken;
    if(token!==undefined&&(typeof token!=='string'||!/^[a-zA-Z0-9_=+-]{1,512}$/.test(token)))return null;
    return { part:'snippet', playlistId, maxResults:'50', ...(token?{pageToken:token}:{}) };
  }

  if (query.resource === 'search') {
    const q = typeof query.q === 'string' ? query.q.trim() : '';
    if (q.length < 2 || q.length > 100) return null;
    return {
      part: 'id', type: 'video', videoCategoryId: '10', videoEmbeddable: 'true',
      videoSyndicated: 'true', maxResults: '15', regionCode: region, q,
    };
  }

  if (query.resource !== 'videos') return null;
  if (query.chart === 'mostPopular') {
    return {
      part: musicVideoFields, chart: 'mostPopular', videoCategoryId: '10',
      maxResults: '40', regionCode: region,
    };
  }
  const ids = typeof query.id === 'string' ? query.id.split(',') : [];
  if (!ids.length || ids.length > 50 || !ids.every(id => videoId.test(id))) return null;
  return { part: musicVideoFields, id: ids.join(',') };
}

function error(res, status, reason) {
  return res.status(status).json({ error: { errors: [{ reason }] } });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return error(res, 405, 'methodNotAllowed');
  }
  const params = requestParams(req.query);
  if (!params) return error(res, 400, 'invalidQuery');
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return error(res, 503, 'notConfigured');

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/' + req.query.resource);
    url.search = new URLSearchParams(params);
    const upstream = await fetch(url, {
      headers: { 'x-goog-api-key': key },
      signal: AbortSignal.timeout(8000),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const reason = data.error?.errors?.[0]?.reason || 'youtubeUnavailable';
      return error(res, upstream.status, reason);
    }
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=300, stale-while-revalidate=120');
    return res.status(200).json({ items: data.items || [], nextPageToken:data.nextPageToken });
  } catch {
    return error(res, 502, 'youtubeUnavailable');
  }
};
