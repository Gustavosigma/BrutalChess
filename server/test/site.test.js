'use strict';
const test = require('node:test'), assert = require('node:assert'), http = require('node:http');
const { serveSite } = require('../lib/site');
const config = require('../lib/config');
test('Wi-Fi site serves the app and the mobile engine from the same origin', async t => {
  const server = http.createServer((req, res) => {
    if (!serveSite(req, res, new URL(req.url, 'http://localhost').pathname)) { res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise(r => server.close(r)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const page = await (await fetch(base)).text();
  assert.match(page, /src="dev\/lan-mode\.js"><\/script>/);
  assert.match(await (await fetch(base + '/dev/lan-mode.js')).text(), /window\.__BC_LAN__=true/);
  const headers = await fetch(base);
  assert.match(headers.headers.get('content-security-policy'), /object-src 'none'/);
  assert.strictEqual(headers.headers.get('x-frame-options'), 'DENY');
  assert.strictEqual((await fetch(base + '/apkver.js')).status, 200);
  const wasm = await fetch(base + '/engine/sf18-lite/stockfish-18-lite-single.wasm', { method: 'HEAD' });
  assert.equal(wasm.status, 200);
  assert.equal(wasm.headers.get('content-type'), 'application/wasm');
});
test('analysis defaults keep one engine and at most two threads', () => {
  const c = config();
  assert.equal(c.engines, 1);
  assert.equal(c.maxConcurrent, 1);
  assert.ok(c.threads >= 1 && c.threads <= 2);
  assert.ok(c.hash >= 16 && c.hash <= 64);
});
