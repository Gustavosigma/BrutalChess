'use strict';
const os = require('os'), path = require('path');
const E = process.env, num = (k, d) => (E[k] != null && E[k] !== '' && isFinite(+E[k]) ? +E[k] : d);
module.exports = () => ({
  port: num('PORT', 8787),
  host: E.HOST || '0.0.0.0',
  stockfish: E.STOCKFISH_PATH || path.join(__dirname, '..', 'bin', 'stockfish'),
  engines: Math.max(1, Math.min(Math.max(1, os.cpus().length - 1), num('ENGINES', 64))),
  threads: num('THREADS', 1),          /* 1 = deterministic, same result as the browser */
  hash: num('HASH_MB', 32),            /* browser SF18 uses 32 MB per engine */
  quick: [num('QUICK_NODES', 50000), num('QUICK_DEEP_NODES', 100000)],
  full: [num('FULL_NODES', 300000), num('FULL_DEEP_NODES', 1000000)], /* = ANB in dev/index.full.html */
  searchTimeoutMs: num('SEARCH_TIMEOUT_MS', 60000),
  db: E.DB_PATH || path.join(__dirname, '..', 'data', 'brutal.db'),
  maxPgnBytes: num('MAX_PGN_BYTES', 64 * 1024),
  maxPlies: num('MAX_PLIES', 600),
  maxConcurrent: num('MAX_CONCURRENT', 2),   /* games analysed at the same time (they share the engine pool) */
  maxQueue: num('MAX_QUEUE', 100),
  perIpActive: num('PER_IP_ACTIVE', 2),
  ratePerMin: num('RATE_PER_MIN', 12),
  maxAttempts: num('MAX_ATTEMPTS', 3),
  retryBaseMs: num('RETRY_BASE_MS', 2000),
  shutdownMs: num('SHUTDOWN_MS', 10000),
  cacheMax: num('CACHE_MAX', 500000),
  jobTtlDays: num('JOB_TTL_DAYS', 30),
  trustProxy: E.TRUST_PROXY === '1',
  origins: (E.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim()).filter(Boolean),
  bookNet: E.BOOK_NET !== '0',
});
