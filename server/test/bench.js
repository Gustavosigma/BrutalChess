'use strict';
/* Measures real numbers with the real engine and writes server/BENCH.md. Usage: npm run bench */
process.env.LOG_SILENT = '1';
const fs = require('fs'), os = require('os'), path = require('path');
const { start } = require('../index'), G = require('./games');
const SF = process.env.STOCKFISH_PATH || path.join(__dirname, '..', 'bin', 'stockfish');
const rssMB = pid => { try { return +fs.readFileSync(`/proc/${pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1] / 1024; } catch (e) { return 0; } };

(async () => {
  const db = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bcbench-')), 'db.sqlite');
  const a = await start({ port: 0, host: '127.0.0.1', db, stockfish: SF, perIpActive: 99, ratePerMin: 999 });
  const base = 'http://127.0.0.1:' + a.port;
  let peak = { node: 0, eng: 0, total: 0 };
  const samp = setInterval(() => { const n = rssMB(process.pid), e = a.pool.engines.reduce((s, x) => s + (x.proc ? rssMB(x.proc.pid) : 0), 0); peak = { node: Math.max(peak.node, n), eng: Math.max(peak.eng, e), total: Math.max(peak.total, n + e) }; }, 200);
  /* time to first (QUICK) result measured by the client: submit -> 'quick' SSE event */
  const timed = async (name, pgn, extra) => {
    const t0 = Date.now(), h0 = a.jobs.stats.hits, m0 = a.jobs.stats.misses;
    const j = await (await fetch(base + '/jobs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pgn, ...extra }) })).json();
    const r = await fetch(`${base}/jobs/${j.id}/events?token=${j.token}`); const rd = r.body.getReader(); let buf = '', tq = null, tf = null;
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += Buffer.from(value).toString(); if (tq == null && /event: (quick|snapshot)\ndata: .*"(preliminary|quick)":(true|\{)/.test(buf)) tq = Date.now() - t0; if (/event: full/.test(buf) || (/"status":"done"/.test(buf))) { tf = Date.now() - t0; } }
    const v = await (await fetch(`${base}/jobs/${j.id}`, { headers: { authorization: 'Bearer ' + j.token } })).json();
    return { name, plies: v.full.cls.length, dedup: j.dedup, quick: tq / 1000, full: (tf || Date.now() - t0) / 1000, hits: a.jobs.stats.hits - h0, misses: a.jobs.stats.misses - m0, acc: v.full.acc, qacc: v.quick && v.quick.acc, cls: v.full.cls, same: v.quick && v.quick.cls.filter((c, i) => c === v.full.cls[i]).length };
  };
  const R = [];
  for (const [k, pgn, ex] of [['karol', G.karol], ['opera', G.opera], ['fischer', G.fischer], ['karol (again: dedup)', G.karol], ['karol (rating 800 = new job, warm cache)', G.karol.replace(/\[WhiteElo "279"\]\n\[BlackElo "296"\]\n/, ''), { rating: 800 }]]) {
    const r = await timed(k, pgn, ex); R.push(r); console.log(JSON.stringify({ ...r, cls: undefined }));
  }
  clearInterval(samp);
  const h = await (await fetch(base + '/health')).json();
  const cpu = (fs.readFileSync('/proc/cpuinfo', 'utf8').match(/model name\s*:\s*(.*)/) || [, '?'])[1];
  const md = [
    '# BENCH — measured, not estimated', '',
    `Measured ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC by \`npm run bench\` (server/test/bench.js) in the build container:`,
    `${os.cpus().length} vCPU (${cpu}), ${Math.round(os.totalmem() / 2 ** 30)} GB RAM, Node ${process.version}.`, '',
    `Engine: **${a.pool.id}**, ${a.pool.engines.length} processes × Threads ${a.cfg.threads}, Hash ${a.cfg.hash} MB. Budgets (nodes/position): QUICK ${a.cfg.quick.join(' / ')} (pass 1 / critical pass 2), FULL ${a.cfg.full.join(' / ')} (= the browser's ANB). Opening explorer lookups ${a.cfg.bookNet ? 'on' : 'off'}.`, '',
    '| Game | Plies | Dedup | First result (QUICK) | Final (FULL) | Cache hits / misses | Accuracy W / B (QUICK → FULL) | QUICK = FULL classes |', '|---|---|---|---|---|---|---|---|',
    ...R.map(r => `| ${r.name} | ${r.plies} | ${r.dedup || '–'} | ${r.quick.toFixed(1)} s | ${r.full.toFixed(1)} s | ${r.hits} / ${r.misses} | ${r.qacc ? r.qacc.w + ' / ' + r.qacc.b : '–'} → ${r.acc.w} / ${r.acc.b} | ${r.same}/${r.plies} |`),
    '', `Memory peak (RSS, sampled every 200 ms): Node ${Math.round(peak.node)} MB, Stockfish processes ${Math.round(peak.eng)} MB total, together ${Math.round(peak.total)} MB.`,
    `Position cache after the run: ${h.cacheEntries} entries; totals ${h.stats.hits} hits / ${h.stats.misses} misses.`, '',
    'Times are wall clock from POST /jobs to the SSE event, on a quiet machine, jobs one after another.',
    'Engine note: GitHub release downloads are blocked in the build container, so get-stockfish.sh fell back to the Debian build (baseline x86-64, no AVX2: slower than the official avx2 build). The browser uses Stockfish 18 wasm, so accuracies here differ from tests/analysis/RELATORIO_CHESSCOM.md. Same-version parity with the browser was not measured.',
  ];
  fs.writeFileSync(path.join(__dirname, '..', 'BENCH.md'), md.join('\n') + '\n');
  await a.stop(); console.log('wrote BENCH.md');
})().catch(e => { console.error(e); process.exit(1); });
