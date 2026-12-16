'use strict';
/* Real Stockfish end to end. Skipped when no binary (run ./get-stockfish.sh first). */
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { app } = require('./helpers'), G = require('./games');
const SF = process.env.STOCKFISH_PATH || path.join(__dirname, '..', 'bin', 'stockfish');

test('real game, real Stockfish: QUICK then FULL over SSE, classes and accuracy', { skip: !fs.existsSync(SF) && 'no stockfish binary', timeout: 600000 }, async t => {
  const a = await app({ stockfish: SF, engines: Math.max(1, Math.min(3, require('os').cpus().length - 1)), bookNet: false }); t.after(() => a.stop());
  const j = (await a.req('POST', '/jobs', { body: { pgn: G.legal } })).body;
  const r = await fetch(`${a.base}/jobs/${j.id}/events?token=${j.token}`); const txt = await r.text();
  const ev = [...txt.matchAll(/^event: (\w+)\ndata: (.*)$/gm)].map(m => [m[1], JSON.parse(m[2])]);
  const quick = ev.find(e => e[0] === 'quick'), full = ev.find(e => e[0] === 'full');
  assert.ok(quick && full && ev.indexOf(quick) < ev.indexOf(full));
  const F = full[1].result;
  assert.match(F.engine, /Stockfish/); assert.strictEqual(F.cls.length, 13);
  assert.strictEqual(F.cls[9], 'blunder', '5...Bxd1?? ' + F.cls.join(' '));
  assert.strictEqual(F.cls[12], 'best', '7.Nd5# ' + F.cls.join(' '));
  assert.ok(F.acc.w > F.acc.b, JSON.stringify(F.acc));
  assert.ok(F.evs.every(e => e && e.e), 'every position evaluated');
});
