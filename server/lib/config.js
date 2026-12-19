'use strict';
const os = require('os'), path = require('path');
const E = process.env, num = (k, d) => (E[k] != null && E[k] !== '' && isFinite(+E[k]) ? +E[k] : d);
module.exports = () => ({
  port: num('PORT', 8787),
  // Public API instances bind loopback unless an operator explicitly exposes them.
  host: E.HOST || '127.0.0.1',
  serveSite: E.SERVE_SITE === '1',
  stockfish: E.STOCKFISH_PATH || path.join(__dirname, '..', 'bin', 'stockfish'),
  engines: 1,
  threads: Math.max(1, Math.min(2, num('THREADS', 2))),
  hash: Math.max(16, Math.min(64, num('HASH_MB', 64))),
  quick: [num('QUICK_NODES', 50000), num('QUICK_DEEP_NODES', 100000)],
  full: [num('FULL_NODES', 100000), num('FULL_DEEP_NODES', 1000000)], /* = ANB in dev/index.full.html */
  searchTimeoutMs: num('SEARCH_TIMEOUT_MS', 60000),
  db: E.DB_PATH || path.join(__dirname, '..', 'data', 'brutal.db'),
  maxPgnBytes: num('MAX_PGN_BYTES', 64 * 1024),
  maxPlies: num('MAX_PLIES', 600),
  maxConcurrent: 1,
  maxQueue: num('MAX_QUEUE', 100),
  perIpActive: num('PER_IP_ACTIVE', 2),
  ratePerMin: num('RATE_PER_MIN', 12),
  maxAttempts: num('MAX_ATTEMPTS', 3),
  retryBaseMs: num('RETRY_BASE_MS', 2000),
  shutdownMs: num('SHUTDOWN_MS', 10000),
  cacheMax: num('CACHE_MAX', 500000),
  jobTtlDays: num('JOB_TTL_DAYS', 30),
  trustProxy: E.TRUST_PROXY === '1',
  origins: (E.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  bookNet: E.BOOK_NET !== '0',
});
