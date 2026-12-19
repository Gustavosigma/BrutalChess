'use strict';
const test = require('node:test'), assert = require('node:assert');
const { clientIp } = require('../lib/http');
const { app, PGN, fake } = require('./helpers');

test('job runs QUICK then FULL; results need the token', async t => {
  const a = await app(); t.after(() => a.stop());
  const c = await a.req('POST', '/jobs', { body: { pgn: PGN.scholar } });
  assert.strictEqual(c.status, 201); assert.match(c.body.id, /^[0-9a-f-]{36}$/); assert.ok(c.body.token.length >= 32);
  const v = await a.wait(c.body.id, c.body.token);
  assert.strictEqual(v.status, 'done'); assert.strictEqual(v.stage, 'full');
  assert.strictEqual(v.quick.preliminary, true); assert.strictEqual(v.full.preliminary, false);
  assert.strictEqual(v.full.cls.length, 7); assert.strictEqual(v.full.evs.length, 8);
  assert.deepStrictEqual(v.full.nodes, a.cfg.full); assert.deepStrictEqual(v.quick.nodes, a.cfg.quick);
  assert.strictEqual((await a.req('GET', '/jobs/' + c.body.id)).status, 404);
  assert.strictEqual((await a.req('GET', '/jobs/' + c.body.id, { token: 'x' + c.body.token.slice(1) })).status, 404);
  assert.strictEqual((await a.req('GET', `/jobs/${c.body.id}?token=${c.body.token}`)).status, 200);
  assert.strictEqual((await a.req('GET', '/jobs/nope', { token: c.body.token })).status, 404);
  assert.strictEqual((await a.req('DELETE', '/jobs/' + c.body.id)).status, 404);
});

test('dedup: same game (even with different comments/clocks) shares one computation', async t => {
  const a = await app({ engines: 1 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  const y = await a.req('POST', '/jobs', { body: { pgn: PGN.ruyClk }, headers: {} });
  assert.strictEqual(y.body.dedup, 'running'); assert.notStrictEqual(x.body.id, y.body.id); assert.notStrictEqual(x.body.token, y.body.token);
  await a.wait(x.body.id, x.body.token); const vy = await a.wait(y.body.id, y.body.token);
  assert.strictEqual(vy.status, 'done');
  const searches = a.stats0 = a.jobs.stats.misses;
  const z = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  assert.strictEqual(z.body.dedup, 'result'); assert.strictEqual(z.body.status, 'done');
  assert.strictEqual(a.jobs.stats.misses, searches);
  assert.strictEqual((await a.req('GET', '/jobs/' + z.body.id, { token: z.body.token })).body.full.cls.join(), vy.full.cls.join());
  const r = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy, rating: 800 } });
  assert.strictEqual(r.body.dedup, null, 'other rating = other settings = new computation');
});

test('position cache: a second game reuses shared positions', async t => {
  const a = await app(); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } }); await a.wait(x.body.id, x.body.token);
  const h0 = a.jobs.stats.hits;
  const y = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy.replace('7. Bb3 d6', '7. Bb3 O-O') } });
  const v = await a.wait(y.body.id, y.body.token);
  assert.ok(a.jobs.stats.hits - h0 >= 10, 'hits ' + (a.jobs.stats.hits - h0)); assert.ok(v.full.cache.hits >= 10);
});

test('input validation', async t => {
  const a = await app({ maxPgnBytes: 2000, maxPlies: 10 }); t.after(() => a.stop());
  const st = async b => (await a.req('POST', '/jobs', { body: b })).body.code;
  assert.strictEqual(await st({}), 'pgn_missing');
  assert.strictEqual(await st({ pgn: 'hello world' }), 'pgn_invalid');
  assert.strictEqual(await st({ pgn: '1. e4 e5 1-0\n\n1. d4 d5 0-1' }), 'pgn_multi');
  assert.strictEqual(await st({ pgn: PGN.ruy }), 'pgn_too_long');
  assert.strictEqual(await st({ pgn: ' '.repeat(2100) + '1. e4 *' }), 'pgn_too_large');
  assert.strictEqual(await st({ pgn: '[Variant "Atomic"]\n1. e4 *' }), 'variant');
  assert.strictEqual(await st({ pgn: '1. e4 *', rating: 'x' }), 'bad_rating');
  const r = await fetch(a.base + '/jobs', { method: 'POST', body: 'x'.repeat(10000) }); assert.strictEqual(r.status, 413);
  const r2 = await fetch(a.base + '/jobs', { method: 'POST', body: '{bad' }); assert.strictEqual(r2.status, 400);
});

test('rate limit and per-IP concurrency', async t => {
  const a = await app({ ratePerMin: 3, perIpActive: 1, engines: 1 }); t.after(() => a.stop());
  const one = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } }); assert.strictEqual(one.status, 201);
  const two = await a.req('POST', '/jobs', { body: { pgn: PGN.fool } }); assert.strictEqual(two.status, 429); assert.strictEqual(two.body.code, 'per_ip');
  await a.req('POST', '/jobs', { body: {} });
  const four = await a.req('POST', '/jobs', { body: { pgn: PGN.fool } }); assert.strictEqual(four.status, 429); assert.strictEqual(four.body.code, 'rate_limited');
  assert.strictEqual((await a.req('POST', '/import', { body: { url: 'https://lichess.org/abcdefgh' } })).body.code, 'rate_limited');
});

test('queue: MAX_CONCURRENT works at a time, others wait in order', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_DELAY: '15' }), maxConcurrent: 1, perIpActive: 9, engines: 1 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } }), y = await a.req('POST', '/jobs', { body: { pgn: PGN.scholar } }), z = await a.req('POST', '/jobs', { body: { pgn: PGN.fool } });
  const vz = (await a.req('GET', '/jobs/' + z.body.id, { token: z.body.token })).body;
  assert.strictEqual(vz.status, 'queued'); assert.strictEqual(vz.queuePos, 2); assert.strictEqual(a.jobs.running.size, 1);
  for (const j of [x, y, z]) assert.strictEqual((await a.wait(j.body.id, j.body.token)).status, 'done');
});

test('cancellation stops the engine work', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_DELAY: '40' }), engines: 1 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  await a.wait(x.body.id, x.body.token, v => v.status === 'running' && v.progress > 0);
  const d = await a.req('DELETE', '/jobs/' + x.body.id, { token: x.body.token });
  assert.strictEqual(d.body.status, 'cancelled');
  const m0 = a.jobs.stats.misses; await new Promise(r => setTimeout(r, 300));
  assert.ok(a.jobs.stats.misses - m0 <= 1, 'engine kept working after cancel'); assert.strictEqual(a.jobs.running.size, 0);
  assert.strictEqual((await a.req('GET', '/jobs/' + x.body.id, { token: x.body.token })).body.status, 'cancelled');
});

test('cancelling one of two deduped jobs keeps the other running', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_DELAY: '10' }), engines: 1 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.scholar } }), y = await a.req('POST', '/jobs', { body: { pgn: PGN.scholar } });
  await a.req('DELETE', '/jobs/' + x.body.id, { token: x.body.token });
  assert.strictEqual((await a.wait(y.body.id, y.body.token)).status, 'done');
});

test('retries after engine crash, then succeeds from cache', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_DIE: '8' }), engines: 1, maxAttempts: 10 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  const v = await a.wait(x.body.id, x.body.token);
  assert.strictEqual(v.status, 'done'); assert.ok(a.pool.engines[0].restarts >= 1);
  assert.ok(a.store.job(x.body.id).attempts >= 2);
});

test('fails after MAX_ATTEMPTS', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_DIE: '1' }), engines: 1, maxAttempts: 2 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  const v = await a.wait(x.body.id, x.body.token);
  assert.strictEqual(v.status, 'failed'); assert.ok(v.error);
});

test('search timeout kills a hung engine and the job fails cleanly', async t => {
  const a = await app({ stockfish: fake({ FAKE_SF_HANG: '1' }), engines: 1, maxAttempts: 1, searchTimeoutMs: 200 }); t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.fool } });
  assert.strictEqual((await a.wait(x.body.id, x.body.token)).status, 'failed');
});

test('SSE streams progress, quick and full', async t => {
  process.env.FAKE_SF_DELAY = '5'; const a = await app(); delete process.env.FAKE_SF_DELAY; t.after(() => a.stop());
  const x = await a.req('POST', '/jobs', { body: { pgn: PGN.ruy } });
  assert.strictEqual((await fetch(a.base + `/jobs/${x.body.id}/events`)).status, 404);
  const r = await fetch(a.base + `/jobs/${x.body.id}/events?token=${x.body.token}`);
  assert.match(r.headers.get('content-type'), /event-stream/);
  const txt = await r.text(); const types = [...txt.matchAll(/^event: (\w+)/gm)].map(m => m[1]);
  assert.strictEqual(types[0], 'snapshot'); assert.ok(types.includes('progress'));
  assert.ok(types.indexOf('quick') > 0 && types.indexOf('full') > types.indexOf('quick'), types.join());
  assert.match(txt, /"status":"done"/);
});

test('health and CORS', async t => {
  const a = await app({ origins: ['https://example.github.io'] }); t.after(() => a.stop());
  const h = await fetch(a.base + '/health'); const j = await h.json();
  assert.deepStrictEqual(j, { ok: true });
  assert.strictEqual(h.headers.get('x-content-type-options'), 'nosniff');
  const o = await fetch(a.base + '/health', { headers: { origin: 'https://example.github.io' } }); assert.strictEqual(o.headers.get('access-control-allow-origin'), 'https://example.github.io');
  const same = await fetch(a.base + '/health', { headers: { origin: a.base } }); assert.strictEqual(same.headers.get('access-control-allow-origin'), a.base);
  const e = await fetch(a.base + '/health', { headers: { origin: 'https://evil.example' } }); assert.strictEqual(e.headers.get('access-control-allow-origin'), null);
  assert.strictEqual(e.status, 403);
  const preflight = await fetch(a.base + '/jobs', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }); assert.strictEqual(preflight.status, 403);
});

test('proxy rate-limit key ignores spoofed leftmost forwarded addresses', () => {
  const req = { headers: { 'x-forwarded-for': '198.51.100.9, 203.0.113.4' }, socket: { remoteAddress: '127.0.0.1' } };
  assert.strictEqual(clientIp(req, true), '203.0.113.4');
  assert.strictEqual(clientIp(req, false), '127.0.0.1');
});
