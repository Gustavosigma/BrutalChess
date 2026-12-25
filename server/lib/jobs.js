'use strict';
/* Job queue. One "work" per dedup key does the engine work; every job (each with its own id and token)
   attached to that key gets the same QUICK and FULL results. */
const crypto = require('crypto');
const { EventEmitter } = require('events');
const shared = require('./shared');

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
class HttpError extends Error { constructor(status, msg, code) { super(msg); this.status = status; this.code = code; } }
const ACTIVE = new Set(['queued', 'running']);

function parseGame(api, pgn) {
  const c = api.loadGame(pgn); if (!c) return null;
  const H = c.header(), hist = c.history({ verbose: true }), s = new api.Chess(H.FEN || undefined), fens = [s.fen()], moves = [];
  for (const m of hist) { s.move(m); moves.push(m); fens.push(s.fen()); }
  return { H, fens, moves };
}
const fen4 = f => f.split(' ').slice(0, 4).join(' ');

class Jobs extends EventEmitter {
  constructor({ store, pool, cfg, log }) {
    super(); this.setMaxListeners(0);
    Object.assign(this, { store, pool, cfg, log, queue: [], running: new Map(), work: new Map(), stopping: false, stats: { hits: 0, misses: 0, jobs: 0, dedup: 0, done: 0, failed: 0 } });
    this.clsv = shared.context({ net: false }).CLSV;
  }

  /* ---------- input ---------- */
  validate(body) {
    const pgn = body && body.pgn, rating = body && body.rating != null ? +body.rating : 0;
    if (typeof pgn !== 'string' || !pgn.trim()) throw new HttpError(400, 'Envie o PGN da partida.', 'pgn_missing');
    if (Buffer.byteLength(pgn) > this.cfg.maxPgnBytes) throw new HttpError(413, 'PGN grande demais.', 'pgn_too_large');
    if (!isFinite(rating) || rating < 0 || rating > 4000) throw new HttpError(400, 'Rating inválido.', 'bad_rating');
    const api = shared.context({ rating, net: false });
    if (api.pgnSplit(pgn).length > 1) throw new HttpError(400, 'O texto tem mais de uma partida. Envie só uma.', 'pgn_multi');
    const G = parseGame(api, pgn);
    if (!G || !G.moves.length) throw new HttpError(400, 'Não consegui ler esse PGN.', 'pgn_invalid');
    if (G.moves.length > this.cfg.maxPlies) throw new HttpError(413, 'Partida longa demais.', 'pgn_too_long');
    if (G.H.Variant && !/^(standard|from position)$/i.test(G.H.Variant)) throw new HttpError(400, 'Só xadrez normal.', 'variant');
    const elo = api.anElo({ H: G.H }), mode = api.gameMode(G.H), c = this.cfg;
    const settings = { elo, mode, quick: c.quick, full: c.full, threads: c.threads, hash: c.hash, bookNet: c.bookNet };
    const key = sha(JSON.stringify({ f: G.fens[0], m: G.moves.map(m => m.from + m.to + (m.promotion || '')), s: settings, clsv: this.clsv, eng: this.pool.id }));
    return { key, input: { pgn, rating }, plies: G.moves.length };
  }

  submit(body, ip) {
    if (this.stopping) throw new HttpError(503, 'Servidor reiniciando. Tente de novo em instantes.', 'stopping');
    const { key, input, plies } = this.validate(body);
    if (this.store.activeByIp(ip) >= this.cfg.perIpActive) throw new HttpError(429, 'Você já tem análises em andamento. Espere terminar.', 'per_ip');
    const full = this.store.result(key, 'full'), w = this.work.get(key);
    if (!full && !w && this.queue.length >= this.cfg.maxQueue) throw new HttpError(503, 'Fila cheia. Tente de novo em alguns minutos.', 'queue_full');
    const token = crypto.randomBytes(24).toString('base64url');
    const job = { id: crypto.randomUUID(), token: sha(token), key, ip, status: full ? 'done' : 'queued', stage: full ? 'full' : null, progress: full ? 100 : 0, attempts: 0, input, created: Date.now() };
    this.store.insertJob(job); this.stats.jobs++;
    let dedup = full ? 'result' : w ? 'running' : null;
    if (full) this.stats.done++;
    else this.attach(job.id, key, input);
    if (dedup) this.stats.dedup++;
    this.log.info('job created', { job: job.id, plies, dedup });
    return { id: job.id, token, status: job.status, dedup };
  }

  auth(id, token) {
    const j = typeof id === 'string' && id.length < 64 ? this.store.job(id) : null;
    if (!j || typeof token !== 'string' || !token) return null;
    const a = Buffer.from(sha(token), 'hex'), b = Buffer.from(j.token, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b) ? j : null;
  }

  view(j) {
    const q = this.store.result(j.key, 'quick'), f = j.status === 'cancelled' ? null : this.store.result(j.key, 'full');
    const w = this.work.get(j.key), pos = w && w.state === 'queued' ? this.queue.indexOf(w) : -1;
    return { id: j.id, status: j.status, stage: f ? 'full' : q ? 'quick' : null, progress: Math.round(j.progress), error: j.error || null, queuePos: pos >= 0 ? pos + 1 : null, quick: q, full: f };
  }

  cancel(j) {
    if (!ACTIVE.has(j.status)) return false;
    this.setJob(j.id, { status: 'cancelled' });
    const w = this.work.get(j.key);
    if (w) { w.jobs.delete(j.id); if (!w.jobs.size) { w.dead = true; const i = this.queue.indexOf(w); if (i >= 0) this.queue.splice(i, 1); if (w.state !== 'running') this.work.delete(j.key); } }
    this.log.info('job cancelled', { job: j.id });
    return true;
  }

  /* ---------- scheduling ---------- */
  attach(id, key, input) {
    let w = this.work.get(key);
    if (!w) { w = { key, input, jobs: new Set(), state: 'queued', attempts: 0, dead: false }; this.work.set(key, w); this.queue.push(w); }
    w.jobs.add(id); this.tick();
  }
  tick() {
    while (!this.stopping && this.running.size < this.cfg.maxConcurrent && this.queue.length) {
      const w = this.queue.shift(); if (w.dead) { this.work.delete(w.key); continue; }
      w.state = 'running'; w.attempts++;
      for (const id of w.jobs) this.setJob(id, { status: 'running', attempts: w.attempts });
      const p = this.run(w).then(() => this.finish(w), e => this.fail(w, e)).finally(() => { this.running.delete(w.key); this.tick(); });
      this.running.set(w.key, p);
    }
  }
  finish(w) { this.work.delete(w.key); if (w.dead) return; for (const id of w.jobs) this.setJob(id, { status: 'done', stage: 'full', progress: 100 }); this.stats.done += w.jobs.size; }
  fail(w, e) {
    if (w.interrupted) return; /* shutdown: jobs stay queued/running in the DB and are resumed at the next start */
    if (w.dead) { this.work.delete(w.key); return; }
    this.log.warn('work failed', { key: w.key.slice(0, 12), attempt: w.attempts, err: String(e && e.message || e) });
    if (w.attempts < this.cfg.maxAttempts) {
      w.state = 'retry'; for (const id of w.jobs) this.setJob(id, { status: 'queued' });
      setTimeout(() => { if (w.dead || this.stopping) return; w.state = 'queued'; this.queue.unshift(w); this.tick(); }, this.cfg.retryBaseMs * 2 ** (w.attempts - 1)).unref();
      return;
    }
    this.work.delete(w.key); this.stats.failed += w.jobs.size;
    for (const id of w.jobs) this.setJob(id, { status: 'failed', error: 'A análise falhou depois de várias tentativas.' });
  }
  setJob(id, patch) {
    const j = this.store.job(id); if (!j) return; Object.assign(j, patch); this.store.updateJob(j);
    this.emit('job:' + id, { type: 'status', status: j.status, stage: j.stage, progress: Math.round(j.progress), error: j.error || null });
  }
  progress(w, stage, pct) {
    const p = Math.max(1, stage === 'quick' ? pct * .3 : 30 + pct * .7), now = Date.now();
    if (now - (w.lastEmit || 0) < 250 && pct < 100) return; w.lastEmit = now;
    const save = now - (w.lastSave || 0) > 2000; if (save) w.lastSave = now;
    for (const id of w.jobs) { if (save) { const j = this.store.job(id); if (j && ACTIVE.has(j.status)) { j.progress = p; this.store.updateJob(j); } } this.emit('job:' + id, { type: 'progress', stage, progress: Math.round(p) }); }
  }

  /* ---------- the analysis itself: shared evalTwo + classify, two budgets ---------- */
  evdb(w) {
    const c = this.cfg, eng = this.pool.id, st = this.store, S = this.stats;
    const cfg = ['t' + c.threads + 'h' + c.hash, 'c' + this.clsv];
    /* chaves da análise (dev/index.full.html, `ck`): a posição é sempre o último campo e tudo que vem antes (nós, linhas, 2ª e 3ª opções) separa os registros */
    const k = key => {
      const p = key.split('|');
      if (/^bc-eval-v[46]$/.test(p[0])) { const fen = p.pop(); return [fen, eng, p.join('|'), ...cfg].join('|'); }
      const [, b, ...f] = p; return [fen4(f.join('|')), eng, b, 'mpv' + (b.endsWith('d') ? 3 : 2), ...cfg].join('|');
    };
    return {
      get: async key => { if (key.startsWith('bc-eval-v5|')) return null; /* formato antigo, só existe no navegador */ const v = st.pos(k(key)); if (v) { S.hits++; w.hits++; } else { S.misses++; w.misses++; } return v; },
      put: async (key, v) => { st.putPos(k(key), v); if (++S.puts % 1000 === 0 && st.posCount() > c.cacheMax) st.trimPos(Math.round(c.cacheMax * .1)); },
    };
  }
  async run(w) {
    const c = this.cfg; w.hits = w.misses = 0; const att = { stop: false }; this.stats.puts = this.stats.puts || 0;
    const api = shared.context({ rating: w.input.rating, evdb: this.evdb(w), net: c.bookNet });
    const G = parseGame(api, w.input.pgn), dead = () => w.dead || att.stop, engs = this.pool.engines;
    const bkP = api.bookNet(G.fens, dead).catch(() => new Set());
    const pass = async (stage, [fast, deep], bk) => {
      const D = { fens: G.fens, moves: G.moves, H: G.H, you: 'n', evs: [], cls: [], acc: {}, pgn: '' }, t0 = Date.now(), h0 = w.hits, m0 = w.misses;
      try { await api.evalTwo(D, 20, engs, dead, pct => this.progress(w, stage, pct), fast, deep); } catch (e) { att.stop = true; throw e; }
      if (dead()) throw new Error('aborted');
      D.bkN = await bk; D._F = null; api.classify(D);
      const r = { stage, preliminary: stage === 'quick', engine: this.pool.id, nodes: [fast, deep], clsv: this.clsv,
        san: D.moves.map(m => m.san), cls: D.cls, loss: D.loss, acc: D.acc, det: D.det, mode: D.mode, elo: api.anElo(D),
        book: D._F.map(f => f.book), bkN: [...D.bkN], evs: D.evs.map(x => x && { e: x.e, best: x.best, lines: x.lines, dp: x.dp, deep: x.deep ? 1 : 0 }),
        secs: +((Date.now() - t0) / 1000).toFixed(1), cache: { hits: w.hits - h0, misses: w.misses - m0 } };
      this.store.putResult(w.key, stage, JSON.parse(JSON.stringify(r)));
      for (const id of w.jobs) { const j = this.store.job(id); if (j) { j.stage = stage; this.store.updateJob(j); } this.emit('job:' + id, { type: stage, result: r }); }
      this.log.info('stage done', { key: w.key.slice(0, 12), stage, secs: r.secs, hits: r.cache.hits, misses: r.cache.misses });
    };
    if (!this.store.result(w.key, 'quick') && !this.store.result(w.key, 'full')) await pass('quick', c.quick, Promise.race([bkP, sleep(1500).then(() => new Set())]));
    if (!this.store.result(w.key, 'full')) await pass('full', c.full, bkP);
  }

  /* ---------- lifecycle ---------- */
  recover() {
    const by = new Map();
    for (const j of this.store.pendingJobs()) { if (!by.has(j.key)) by.set(j.key, []); by.get(j.key).push(j); }
    for (const [key, js] of by) {
      if (this.store.result(key, 'full')) { js.forEach(j => this.setJob(j.id, { status: 'done', stage: 'full', progress: 100 })); continue; }
      js.forEach(j => { this.setJob(j.id, { status: 'queued' }); this.attach(j.id, key, j.input); });
    }
    if (by.size) this.log.info('recovered jobs', { works: by.size });
    return by.size;
  }
  async shutdown() {
    this.stopping = true;
    for (const w of this.work.values()) if (w.state === 'running') { w.interrupted = true; w.dead = true; }
    await Promise.race([Promise.allSettled([...this.running.values()]), sleep(this.cfg.shutdownMs)]);
  }
}
module.exports = { Jobs, HttpError, parseGame };
