const base = 'https://downloadall.app';

export function video(input) {
  const u = new URL(input);
  const host = u.hostname.replace(/^www\./, '');
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.port)
    throw Error('Invalid video URL');
  const key = u.searchParams.get('viewkey');
  if (host === 'pornhub.com' && u.pathname === '/view_video.php' && /^[a-z0-9]+$/i.test(key || ''))
    return { id: key, url: 'https://www.pornhub.com/view_video.php?viewkey=' + key };
  const path = u.pathname.replace('/THUMBNUM/', '/');
  const match = path.match(/^\/video-([a-z0-9]+)\/[^/]+\/?$/i);
  if (host === 'xnxx.com' && match)
    return { id: 'xnxx-' + match[1], url: 'https://www.xnxx.com' + path };
  throw Error('Expected a Pornhub or XNXX video URL');
}

export async function analyze(input) {
  const { id, url: source } = video(input);
  const response = await fetch(base + '/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: source, videoQuality: '720', downloadMode: 'auto', audioFormat: 'mp3' }),
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw Error('DownloadAll HTTP ' + response.status);
  const data = await response.json();
  if (!data.ok || !data.url) throw Error(data.error || 'No download link');
  const url = new URL(data.url, base);
  if (url.protocol !== 'https:') throw Error('Expected HTTPS');
  return { id, source, url: url.href };
}

if (import.meta.main) console.log(JSON.stringify(await analyze(process.argv[2])));
