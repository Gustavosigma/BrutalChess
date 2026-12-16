'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs');
const shared = require('../lib/shared');

test('classifier is evaluated from dev/index.full.html, not copied', () => {
  const src = fs.readFileSync(shared.SRC, 'utf8'), api = shared.context({ net: false });
  assert.strictEqual(api.CLSV, +src.match(/^const CLSV=(\d+)/m)[1]);
  for (const f of fs.readdirSync(__dirname + '/../lib')) assert.ok(!/function classifyCore|calculateExpectedPoints\(evaluation/.test(fs.readFileSync(__dirname + '/../lib/' + f, 'utf8')), f + ' must not fork the classifier');
});

test('same answers as the browser unit tests (tests/analysis U*/S*)', () => {
  const a = shared.context({ net: false }), EP = a.calculateExpectedPoints;
  assert.strictEqual(EP({ cp: 0 }, 1500, 'rapid'), 0.5);
  assert.deepStrictEqual([EP({ m: 3 }, 1500), EP({ m: -2 }, 1500), EP({ cp: 10000 }, 800), EP({ cp: -10000 }, 800)], [1, 0, 1, 0]);
  assert.deepStrictEqual(['60+0', '180+2', '600', '1800+30', '1/86400', ''].map(t => a.gameMode({ TimeControl: t })), ['bullet', 'blitz', 'rapid', 'classical', 'daily', 'rapid']);
  const f = o => ({ u: 'a1a2', c: 'w', book: 0, recap: 0, mate: 0, sac: 0, fc: 0, n: 20, ...o });
  const one = (F, evs) => a.classifyCore(F, evs, { w: 1500, b: 1500 }, 'rapid');
  assert.strictEqual(one([f({})], [{ e: { cp: 100 }, best: 'a1a2', lines: [{ e: { cp: 100 }, pv: ['a1a2'] }, { e: { cp: -200 }, pv: ['b1b2'] }] }, { e: { cp: 100 }, lines: [] }]).cls[0], 'great');
  assert.strictEqual(one([f({})], [{ e: { cp: 100 }, best: 'a1a2', lines: [{ e: { cp: 100 }, pv: ['a1a2'] }, { e: { cp: 60 }, pv: ['b1b2'] }] }, { e: { cp: 100 }, lines: [] }]).cls[0], 'best');
  assert.strictEqual(one([f({ sac: 9 })], [{ e: { m: 3 }, best: 'a1a2', lines: [{ e: { m: 3 }, pv: ['a1a2'] }, { e: { cp: 900 }, pv: ['b1b2'] }] }, { e: { m: 2 }, lines: [] }]).cls[0], 'brilliant');
});

test('PGN parsing and link parsing are the browser functions', () => {
  const a = shared.context({ net: false });
  assert.strictEqual(a.pgnSplit('1. e4 e5 1-0\n\n1. d4 d5 0-1').length, 2);
  assert.strictEqual(a.loadGame('1. e4 e5 2. Nf3 *').history().length, 3);
  assert.deepStrictEqual({ ...a.ANL_OF('https://lichess.org/abcdEFGH/black#12') }, { site: 'li', id: 'abcdEFGH', side: 'b', ply: 12 });
});

test('per-job contexts do not share rating or memory cache', () => {
  const x = shared.context({ rating: 800, net: false }), y = shared.context({ rating: 2400, net: false });
  assert.deepStrictEqual({ ...x.anElo({ H: {} }) }, { w: 800, b: 800 });
  assert.deepStrictEqual({ ...y.anElo({ H: {} }) }, { w: 2400, b: 2400 });
});
