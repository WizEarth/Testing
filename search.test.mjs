import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, searchUrl } from './search.mjs';
import { video } from './downloadall.mjs';

test('pagination and encoding', () => {
  assert.equal(searchUrl('xnxx', 'a b', 2).pathname, '/search/a+b/1');
  assert.equal(searchUrl('pornhub', 'a&b', 2).search, '?search=a%26b&page=2');
  assert.throws(() => searchUrl('xnxx', '', 0));
});

test('both Pornhub layouts exclude navigation and duplicates', () => {
  const card = '<li data-video-vkey="abc"><a href="/view_video.php?viewkey=abc" title="Test"></a></li>';
  for (const id of ['videoSearchResult', 'videoListSearchResults']) {
    const items = parse('pornhub', '<ul>' + card.replaceAll('abc','xyz') + '</ul><ul id="' + id + '">' + card.repeat(2) + '</ul>');
    assert.deepEqual(items.map(i => i.id), ['abc']);
  }
});

test('XNXX canonical links and invalid input', () => {
  const html = '<div class="search-content-thumbs"><div class="thumb-block"><a href="/video-123/THUMBNUM/demo" title="Test"></a></div></div>';
  assert.equal(parse('xnxx', html)[0].url, 'https://www.xnxx.com/video-123/demo');
  assert.throws(() => video('https://example.org/video-123/demo'));
  assert.throws(() => parse('xnxx', '<html>Unavailable</html>'));
});
