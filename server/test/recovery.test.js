'use strict';
const test = require('node:test'), assert = require('node:assert');
const { spawn } = require('child_process'), path = require('path');
const { PGN, fake, tmpDb } = require('./helpers');

function server(db, sf) {
  const p = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'index.js')], {
    env: { ...process.env, LOG_SILENT: '0', PORT: '0', HOST: '127.0.0.1', DB_PATH: db, STOCKFISH_PATH: sf, ENGINES: '1', BOOK_NET: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  p.logs = [];
  p.ready = new Promise((res, rej) => {
    let buf = ''; p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); p.logs.push(l); try { const j = JSON.parse(l); if (j.msg === 'listening') res('http://127.0.0.1:' + j.port); } catch (e) {} } });
    p.on('exit', c => rej(new Error('exited ' + c)));
  });
  p.done = new Promise(r => p.on('exit', (code, sig) => r({ code, sig })));
  return p;
}
const api = (base, m, p, body, token) => fetch(base + p, { method: m, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body && JSON.stringify(body) }).then(r => r.json());
const until = async (f, ms = 20000) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) throw new Error('timeout'); await new Promise(r => setTimeout(r, 50)); } };

test('crash (SIGKILL) mid-analysis: job resumes after restart with the same id and token', { skip: process.platform === 'win32' && 'Requires POSIX signals' }, async () => {
  const db = tmpDb(), sf = fake({ FAKE_SF_DELAY: '30' });
  const a = server(db, sf), base = await a.ready;
  const j = await api(base, 'POST', '/jobs', { pgn: PGN.ruy });
  await until(async () => (await api(base, 'GET', '/jobs/' + j.id, null, j.token)).stage === 'quick');
  a.kill('SIGKILL'); await a.done;
  const b = server(db, sf), base2 = await b.ready;
  assert.ok(b.logs.some(l => /recovered jobs/.test(l)));
  const v = await until(async () => { const v = await api(base2, 'GET', '/jobs/' + j.id, null, j.token); return v.status === 'done' && v; });
  assert.strictEqual(v.full.cls.length, 14); assert.ok(v.quick);
  b.kill('SIGTERM'); assert.strictEqual((await b.done).code, 0);
});

test('graceful shutdown (SIGTERM): exits 0 fast, unfinished job resumes on next start, no secrets in logs', { skip: process.platform === 'win32' && 'Requires POSIX signals' }, async () => {
  const db = tmpDb(), sf = fake({ FAKE_SF_DELAY: '40' });
  const a = server(db, sf), base = await a.ready;
  const j = await api(base, 'POST', '/jobs', { pgn: PGN.ruy });
  await until(async () => (await api(base, 'GET', `/jobs/${j.id}?token=${j.token}`)).progress > 0);
  const t = Date.now(); a.kill('SIGTERM'); const r = await a.done;
  assert.strictEqual(r.code, 0); assert.ok(Date.now() - t < 5000);
  assert.ok(a.logs.some(l => /"stopped"/.test(l)));
  const all = a.logs.join('\n'); assert.ok(!all.includes(j.token), 'token leaked to logs'); assert.ok(!all.includes('e4 e5'), 'pgn leaked to logs');
  const b = server(db, sf), base2 = await b.ready;
  assert.strictEqual((await until(async () => { const v = await api(base2, 'GET', '/jobs/' + j.id, null, j.token); return v.status === 'done' && v; })).status, 'done');
  b.kill('SIGTERM'); await b.done;
});
