'use strict';
const http = require('http');
const { HttpError } = require('./jobs');
const { importGame } = require('./importer');
const { serveSite } = require('./site');

function rateLimiter(perMin) {
  const B = new Map();
  setInterval(() => { const t = Date.now(); for (const [k, b] of B) if (t - b.t > 120000) B.delete(k); }, 60000).unref();
  return ip => { const t = Date.now(), b = B.get(ip) || { n: perMin, t }; b.n = Math.min(perMin, b.n + (t - b.t) * perMin / 60000); b.t = t; B.set(ip, b); if (b.n < 1) return false; b.n--; return true; };
}
function clientIp(req, trustProxy) {
  // With the configured single reverse proxy, the final XFF entry is the
  // address that proxy observed. Earlier entries can be supplied by a caller.
  const chain = trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean) : [];
  return (chain.length ? chain[chain.length - 1] : '') || req.socket.remoteAddress || '?';
}

function createServer({ jobs, cfg, log, pool, store, importFetch }) {
  const allow = rateLimiter(cfg.ratePerMin);
  const ipOf = req => clientIp(req, cfg.trustProxy);
  const cors = (req, res) => {
    const o = req.headers.origin;
    let sameOrigin = false;
    if (o && req.headers.host) { try { sameOrigin = ['http:', 'https:'].includes(new URL(o).protocol) && new URL(o).host.toLowerCase() === String(req.headers.host).toLowerCase(); } catch {} }
    const ok = !o || sameOrigin || cfg.origins.includes(o);
    if (o) res.setHeader('Vary', 'Origin');
    if (o && ok) {
      res.setHeader('Access-Control-Allow-Origin', o);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    return ok;
  };
  const send = (res, code, obj) => {
    const b = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" });
    res.end(b);
  };
  const body = req => new Promise((res, rej) => {
    const lim = cfg.maxPgnBytes + 4096; let n = 0; const ch = [];
    req.on('data', d => { n += d.length; if (n > lim) { const e = new HttpError(413, 'Requisição grande demais.', 'too_large'); e.close = true; rej(e); req.removeAllListeners('data'); req.resume(); } else ch.push(d); });
    req.on('end', () => { try { res(ch.length ? JSON.parse(Buffer.concat(ch).toString('utf8')) : {}); } catch (e) { rej(new HttpError(400, 'JSON inválido.', 'bad_json')); } });
    req.on('error', rej);
  });
  const tokenOf = (req, url) => { const a = String(req.headers.authorization || ''); return a.startsWith('Bearer ') ? a.slice(7).trim() : url.searchParams.get('token'); };
  const authed = (req, url, id) => { const j = jobs.auth(id, tokenOf(req, url)); if (!j) throw new HttpError(404, 'Análise não encontrada.', 'not_found'); return j; };

  const sse = (req, res, j) => {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" });
    const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
    const v = jobs.view(j); ev('snapshot', v);
    if (!['queued', 'running'].includes(v.status)) return res.end();
    const on = m => { ev(m.type, m); if (m.type === 'status' && !['queued', 'running'].includes(m.status)) close(); };
    const ka = setInterval(() => res.write(': ka\n\n'), 15000);
    const close = () => { clearInterval(ka); jobs.off('job:' + j.id, on); res.end(); };
    jobs.on('job:' + j.id, on); req.on('close', close); res.on('error', close);
    (jobs.sse = jobs.sse || new Set()).add(close); res.on('close', () => jobs.sse.delete(close));
  };

  const server = http.createServer(async (req, res) => {
    const t0 = Date.now(), url = new URL(req.url, 'http://x'), p = url.pathname, ip = ipOf(req); let route = p.replace(/^\/jobs\/[^/]+/, '/jobs/:id');
    res.on('finish', () => log.info('http', { method: req.method, route, status: res.statusCode, ms: Date.now() - t0 }));
    const originOk = cors(req, res);
    try {
      if (!originOk) return send(res, 403, { error: 'Origem não autorizada.', code: 'origin_denied' });
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }); return res.end(); }
      if (cfg.serveSite && serveSite(req, res, p)) return;
      if (req.method === 'GET' && p === '/health') {
        return send(res, 200, { ok: !jobs.stopping });
      }
      if (req.method === 'POST' && (p === '/jobs' || p === '/import')) {
        if (!allow(ip)) throw new HttpError(429, 'Muitas requisições. Espere um minuto.', 'rate_limited');
        const b = await body(req);
        if (p === '/jobs') return send(res, 201, jobs.submit(b, ip));
        return send(res, 200, await importGame(b, importFetch));
      }
      const m = p.match(/^\/jobs\/([A-Za-z0-9-]{1,64})(\/events)?$/);
      if (m) {
        const j = authed(req, url, m[1]);
        if (req.method === 'GET' && m[2]) return sse(req, res, j);
        if (req.method === 'GET') return send(res, 200, jobs.view(j));
        if (req.method === 'DELETE') { jobs.cancel(j); return send(res, 200, jobs.view(jobs.store.job(j.id))); }
      }
      route = 'other'; throw new HttpError(404, 'Não encontrado.', 'not_found');
    } catch (e) {
      const st = e.status || 500; if (st >= 500 && !e.status) log.error('unhandled', { route, err: String(e && e.stack || e).slice(0, 500) });
      if (e.close) res.setHeader('Connection', 'close');
      if (!res.headersSent) send(res, st, { error: e.status ? e.message : 'Erro interno.', code: e.code || 'internal' });
    }
  });
  server.headersTimeout = 15000; server.requestTimeout = 30000;
  return server;
}
module.exports = { createServer, rateLimiter, clientIp };
