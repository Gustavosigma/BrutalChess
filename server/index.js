'use strict';
const config = require('./lib/config'), log = require('./lib/log'), { open } = require('./lib/store');
const { Pool } = require('./lib/engine'), { Jobs } = require('./lib/jobs'), { createServer } = require('./lib/http');

async function start(over = {}) {
  const cfg = { ...config(), ...over };
  const store = over.store || open(cfg.db);
  const pool = over.pool || await new Pool(cfg.engines, cfg.stockfish, { threads: cfg.threads, hash: cfg.hash, timeoutMs: cfg.searchTimeoutMs, log }).start();
  const jobs = new Jobs({ store, pool, cfg, log });
  store.purge(cfg.jobTtlDays);
  jobs.recover();
  const server = createServer({ jobs, cfg, log, pool, store, importFetch: over.importFetch });
  await new Promise(r => server.listen(cfg.port, cfg.host, r));
  log.info('listening', { port: server.address().port, engine: pool.id, engines: pool.engines.length, threads: cfg.threads, hash: cfg.hash });
  let closing = null;
  const stop = () => closing || (closing = (async () => {
    log.info('shutting down');
    server.close(); (jobs.sse || new Set()).forEach(f => f());
    await jobs.shutdown(); await pool.close(); store.close();
    log.info('stopped');
  })());
  return { cfg, store, pool, jobs, server, stop, port: server.address().port };
}
module.exports = { start };

if (require.main === module) {
  start().then(app => {
    const bye = () => app.stop().then(() => process.exit(0));
    process.on('SIGTERM', bye); process.on('SIGINT', bye);
  }, e => { log.error('startup failed', { err: String(e && e.message || e) }); process.exit(1); });
}
