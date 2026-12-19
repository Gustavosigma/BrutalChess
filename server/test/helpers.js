'use strict';
process.env.LOG_SILENT = '1';
const path = require('path'), fs = require('fs'), os = require('os');
const { start } = require('../index');
const FAKE = path.join(__dirname, 'fake-sf.js');
const PGN = {
  ruy: '[White "A"][Black "B"]\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 *',
  ruyClk: '[White "A"]\n[Black "B"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 *',
  scholar: '[White "A"][Black "B"][WhiteElo "1200"][BlackElo "1200"]\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',
  fool: '1. f3 e5 2. g4 Qh4# 0-1',
};
/* engine binary = shell wrapper that fixes the fake engine's env, so restarted engines behave the same */
const fake = env => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bcsf-')), f = path.join(d, 'sf.js');
  fs.writeFileSync(f, Object.entries(env).map(([k, v]) => 'process.env[' + JSON.stringify(k) + ']=' + JSON.stringify(v) + ';').join('\n') + '\nrequire(' + JSON.stringify(FAKE) + ');\n'); return f; };
const tmpDb = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bcsrv-')), 'db.sqlite');
async function app(over = {}) {
  const a = await start({ port: 0, host: '127.0.0.1', db: ':memory:', stockfish: FAKE, engines: 2, bookNet: false, retryBaseMs: 50, ...over });
  const base = 'http://127.0.0.1:' + a.port;
  a.req = async (method, p, { body, token, headers = {} } = {}) => {
    const r = await fetch(base + p, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}), ...headers }, body: body && JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, body: j };
  };
  a.base = base;
  a.wait = async (id, token, pred = v => !['queued', 'running'].includes(v.status), ms = 20000) => {
    const t = Date.now(); for (;;) { const r = await a.req('GET', '/jobs/' + id, { token }); if (pred(r.body)) return r.body; if (Date.now() - t > ms) throw new Error('timeout ' + JSON.stringify(r.body).slice(0, 200)); await new Promise(r => setTimeout(r, 50)); }
  };
  return a;
}
module.exports = { app, PGN, FAKE, fake, tmpDb };
