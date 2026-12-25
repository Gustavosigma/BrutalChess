'use strict';
const test = require('node:test'), assert = require('node:assert');
const { Jobs } = require('../lib/jobs');

function mk(cfg = {}, id = 'Stockfish 17.1|nn-a+nn-b') {
  const db = new Map(), keys = [];
  const store = { pos: k => { keys.push(k); return db.get(k) || null; }, putPos: (k, v) => db.set(k, v), posCount: () => db.size, trimPos: () => {} };
  const j = new Jobs({ store, pool: { id, engines: [] }, cfg: { threads: 1, hash: 32, cacheMax: 1e6, ...cfg }, log: console });
  j.stats.puts = 0; const w = { hits: 0, misses: 0 };
  return { j, ev: j.evdb(w), keys, w };
}
const F = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';

test('cache key: FEN pieces+side+castling+ep, engine, nets, budget, multipv, threads/hash, classifier version', async () => {
  const { ev, keys } = mk();
  await ev.get('native|300000f|' + F);
  const k = keys[0].split('|');
  assert.deepStrictEqual(k, ['r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -', 'Stockfish 17.1', 'nn-a+nn-b', '300000f', 'mpv2', 't1h32', 'c' + mk().j.clsv]);
});

test('cache key ignores move counters but not side/castling/ep/budget/engine', async () => {
  const key = async (fen, b = '300000f', cfg, id) => { const m = mk(cfg, id); await m.ev.get(`native|${b}|${fen}`); return m.keys[0]; };
  const base = await key(F);
  assert.strictEqual(await key(F.replace('2 3', '0 40')), base);
  assert.notStrictEqual(await key(F.replace(' w ', ' b ')), base);
  assert.notStrictEqual(await key(F.replace('KQkq', 'Kkq')), base);
  assert.notStrictEqual(await key(F.replace('KQkq -', 'KQkq e3')), base);
  assert.notStrictEqual(await key(F, '1000000d'), base);
  assert.ok((await key(F, '1000000d')).includes('|mpv3|'));
  assert.notStrictEqual(await key(F, undefined, { hash: 64 }), base);
  assert.notStrictEqual(await key(F, undefined, undefined, 'Stockfish 18|nn-c'), base);
});

test('cache hits and misses are counted', async () => {
  const { ev, w, j } = mk();
  await ev.get('native|1f|' + F); await ev.put('native|1f|' + F, { e: { cp: 1 } }); const v = await ev.get('native|1f|' + F.replace('2 3', '9 9'));
  assert.deepStrictEqual(v, { e: { cp: 1 } }); assert.strictEqual(w.hits, 1); assert.strictEqual(w.misses, 1); assert.strictEqual(j.stats.hits, 1);
});

test('review keys: base, 2nd/3rd option and node budgets never share a record; the old browser format never hits', async () => {
  const { ev, keys } = mk(), P = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1';
  const K = ['150000n|1pv|-', '350000n|1pv|-', '150000n|1pv|alt2|250000', '150000n|1pv|alt3|250000'].map(x => 'bc-eval-v6|native|native|' + x + '|' + P);
  for (const [i, x] of K.entries()) await ev.put(x, { e: { cp: i } });
  for (const [i, x] of K.entries()) assert.deepStrictEqual(await ev.get(x), { e: { cp: i } });
  assert.strictEqual(new Set(keys).size, 4);
  assert.ok(keys.every(x => x.startsWith(P + '|')));
  assert.strictEqual(await ev.get('bc-eval-v5|native|native|150000n|1pv|' + P + '|alt2|250000'), null);
});
