import { load } from 'cheerio';
import { video } from './downloadall.mjs';

export function searchUrl(site, query, page = 1) {
  const term = query?.trim();
  if (!term || !Number.isSafeInteger(page) || page < 1)
    throw Error('Expected a search term and positive page number');
  if (site === 'pornhub') {
    const url = new URL('https://www.pornhub.com/video/search');
    url.searchParams.set('search', term);
    if (page > 1) url.searchParams.set('page', page);
    return url;
  }
  if (site === 'xnxx' && !/^\.{1,2}$/.test(term))
    return new URL('https://www.xnxx.com/search/' + encodeURIComponent(term).replaceAll('%20', '+')
      + (page > 1 ? '/' + (page - 1) : ''));
  throw Error('Usage: node search.mjs <xnxx|pornhub> "query" [page]');
}

export function parse(site, html) {
  const $ = load(html);
  const ph = site === 'pornhub';
  const cards = ph ? ':is(#videoSearchResult, #videoListSearchResults) li[data-video-vkey]' : '.search-content-thumbs .thumb-block';
  const links = ph ? 'a[href*="viewkey="]' : 'a[href^="/video-"]';
  const results = new Map();
  for (const el of $(cards)) {
    const card = $(el);
    const anchors = card.find(links);
    const href = anchors.first().attr('href');
    if (!href) continue;
    let item;
    try { item = video(new URL(href, 'https://www.' + site + '.com')); }
    catch { continue; }
    if (results.has(item.id)) continue;
    const img = card.find('img').first();
    const title = anchors.filter('[title]').first().attr('title') || img.attr('alt') || anchors.last().text();
    const thumbnail = img.attr('data-src') || img.attr('data-image') || img.attr('src');
    results.set(item.id, { site, ...item, title: title.trim(), thumbnail });
  }
  if (!results.size && !/no (?:videos|results)|0 results|nothing found/i.test($('body').text()))
    throw Error('Unrecognized search page for ' + site);
  return [...results.values()];
}

if (import.meta.main) {
  const [site, query, page = '1'] = process.argv.slice(2);
  const response = await fetch(searchUrl(site, query, Number(page)), { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error('Search HTTP ' + response.status);
  console.log(JSON.stringify(parse(site, await response.text()), null, 2));
}
