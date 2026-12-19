'use strict';
const test = require('node:test'), assert = require('node:assert');
const { parseUrl, importGame } = require('../lib/importer');
const { app } = require('./helpers');

const code = u => { try { parseUrl(u); return 'ok'; } catch (e) { return e.code; } };

test('accepts real game links (same parser as the browser)', () => {
  assert.deepStrictEqual(parseUrl('https://lichess.org/q7ZvsdUF'), { site: 'li', id: 'q7ZvsdUF', type: undefined, side: '', ply: 0 });
  assert.strictEqual(parseUrl('lichess.org/q7ZvsdUFabcd/black#23').ply, 23);
  assert.strictEqual(parseUrl('https://www.chess.com/game/live/123456789').id, '123456789');
  assert.strictEqual(parseUrl('https://www.chess.com/game/daily/987654321').type, 'daily');
});

test('SSRF / allowlist: everything else is rejected before any request', () => {
  for (const u of ['http://127.0.0.1/abcdefgh', 'http://169.254.169.254/latest/meta-data', 'https://lichess.org.evil.com/abcdefgh', 'https://evil.com/?u=lichess.org/abcdefgh',
    'https://evil.com/lichess.org/abcdefgh', 'https://user:pw@lichess.org/abcdefgh', 'https://lichess.org:8443/abcdefgh', 'file:///etc/passwd', 'javascript:alert(1)',
    'ftp://lichess.org/abcdefgh', 'https://api.chess.com/pub/player/x', 'https://sub.chess.com/game/live/123456', 'https://[::1]/x', 'http://localhost:8787/health'])
    assert.ok(['host_not_allowed', 'url_invalid'].includes(code(u)), u + ' -> ' + code(u));
  for (const u of ['https://lichess.org/study/abcdefgh', 'https://lichess.org/@/someone', 'https://www.chess.com/member/hikaru', 'https://lichess.org/'])
    assert.strictEqual(code(u), 'not_a_game', u);
  assert.strictEqual(code(''), 'url_missing'); assert.strictEqual(code('x'.repeat(400)), 'url_missing'); assert.strictEqual(code(42), 'url_missing');
});

const mockFetch = routes => { const calls = []; const f = async (url, o) => { calls.push({ url, o }); const r = routes(url); return new Response(r.body, { status: r.status || 200 }); }; f.calls = calls; return f; };

test('lichess: only the documented export endpoint, no redirects', async () => {
  const f = mockFetch(() => ({ body: '[Event "x"]\n\n1. e4 e5 *' }));
  const r = await importGame({ url: 'https://lichess.org/q7ZvsdUF/white' }, f);
  assert.strictEqual(r.site, 'lichess'); assert.match(r.pgn, /1\. e4/);
  assert.deepStrictEqual(f.calls.map(c => c.url), ['https://lichess.org/game/export/q7ZvsdUF?clocks=false&evals=false&literate=false']);
  assert.strictEqual(f.calls[0].o.redirect, 'error');
  await assert.rejects(importGame({ url: 'https://lichess.org/q7ZvsdUF' }, mockFetch(() => ({ status: 404, body: '' }))), { code: 'not_found' });
  await assert.rejects(importGame({ url: 'https://lichess.org/q7ZvsdUF' }, mockFetch(() => ({ status: 500, body: '' }))), { code: 'upstream' });
});

test('import responses are size-capped while streaming even without Content-Length', async () => {
  const f = async () => new Response(new ReadableStream({
    start(c) { c.enqueue(new Uint8Array(1024 * 1024)); c.enqueue(new Uint8Array(1024 * 1024)); c.enqueue(new Uint8Array(2)); c.close(); }
  }), { status: 200 });
  await assert.rejects(importGame({ url: 'https://lichess.org/q7ZvsdUF' }, f), { code: 'upstream' });
});

test('chess.com: needs a username; searches the public monthly archives', async () => {
  await assert.rejects(importGame({ url: 'https://www.chess.com/game/live/123456789' }, mockFetch(() => ({}))), { code: 'username_required' });
  await assert.rejects(importGame({ url: 'https://www.chess.com/game/live/123456789', username: '../../x' }, mockFetch(() => ({}))), { code: 'username_required' });
  await assert.rejects(importGame({ url: 'https://www.chess.com/game/live/123456789', username: 'bob', date: 'ontem' }, mockFetch(() => ({}))), { code: 'bad_date' });
  const games = { games: [{ url: 'https://www.chess.com/game/live/111', pgn: 'x' }, { url: 'https://www.chess.com/game/live/123456789', pgn: '1. d4 d5 *' }] };
  const f = mockFetch(u => (u.endsWith('/2026/12') ? { body: JSON.stringify(games) } : { body: '{"games":[]}' }));
  const r = await importGame({ url: 'https://www.chess.com/game/live/123456789', username: 'Bob', date: '2026-11' }, f);
  assert.strictEqual(r.pgn, '1. d4 d5 *');
  assert.deepStrictEqual(f.calls.map(c => c.url), ['https://api.chess.com/pub/player/bob/games/2026/11', 'https://api.chess.com/pub/player/bob/games/2026/12']);
  const f2 = mockFetch(u => (u.endsWith('/archives') ? { body: JSON.stringify({ archives: ['https://api.chess.com/pub/player/bob/games/2026/12', 'https://evil.example/x'] }) } : { body: JSON.stringify(games) }));
  await importGame({ url: 'https://www.chess.com/game/live/123456789', username: 'bob' }, f2);
  assert.ok(f2.calls.every(c => c.url.startsWith('https://api.chess.com/pub/player/bob/')), 'archive list must not redirect requests to other hosts');
  await assert.rejects(importGame({ url: 'https://www.chess.com/game/live/999999', username: 'bob', date: '2026-12' }, f), { code: 'not_found' });
});

test('POST /import over HTTP', async t => {
  const f = mockFetch(() => ({ body: '1. e4 e5 *' }));
  const a = await app({ importFetch: f }); t.after(() => a.stop());
  const ok = await a.req('POST', '/import', { body: { url: 'lichess.org/q7ZvsdUF' } });
  assert.strictEqual(ok.status, 200); assert.strictEqual(ok.body.pgn, '1. e4 e5 *');
  const bad = await a.req('POST', '/import', { body: { url: 'http://127.0.0.1:22/' } });
  assert.strictEqual(bad.status, 400); assert.strictEqual(bad.body.code, 'url_invalid'); assert.strictEqual(f.calls.length, 1);
});
