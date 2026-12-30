/* Memória compartilhada da análise. Guarda e entrega resultados do motor por partida; o Stockfish roda sempre no aparelho.
   GET  /g/<k>[?ok=1]  melhor versão guardada (ok=1: só conferida)
   POST /lote          até 60 chaves, uma por linha → {r:{chave:{s,v}}} com a melhor versão de cada uma
   POST /g             corpo em texto: configuração, lances e uma linha por resultado
   GET  /fila?c=&n=    versões em quarentena (conferente, com segredo)
   POST /veredito      {k,h,ok} (conferente, com segredo) */
const ORIGINS = ['https://gustavosigma.github.io'];
const MAX_BODY = 64 * 1024;
const MAX_PLIES = 300;
const MAX_VERSIONS = 3;
const MAX_PUTS_DAY = 8000;
const MAX_LOTE = 60;
const MAX_BYTES = 350e6; // o banco grátis para em 500 MB
const SWEEP_EVERY = 100;
const enc = new TextEncoder();

const MV = '[\\w-]{2}(?:\\.[qrbn])?';
const RE_CFG = /^[\w.:-]{4,80}$/;
const RE_MOVES = new RegExp(`^(?:${MV})+$`);
const RE_MOVE_G = new RegExp(MV, 'g');
const RE_LINE = new RegExp(`^(\\d{1,3})\\|([fdc23])\\|(?:x\\|-?\\d{1,5}|\\d{4,8}\\|\\d{1,3}\\|${MV}(?:\\|[cm]-?\\d{1,5};(?:${MV}){0,120}){1,3})$`);
const RE_HASH = /^[a-f0-9]{64}$/;

const today = () => Math.floor(Date.now() / 864e5);
const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)))].map(x => x.toString(16).padStart(2, '0')).join('');

function json(body, status = 200, origin = '') {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
  if (origin) headers['access-control-allow-origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

/* lê o corpo com teto, sem confiar no content-length */
async function bodyText(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY || !request.body) return null;
  const reader = request.body.getReader(), parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BODY) { await reader.cancel(); return null; }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  return new TextDecoder().decode(all);
}

/* só passa o formato exato: índice dentro da partida, sem repetição, e a passagem básica completa */
export function parseGame(text) {
  const [cfg, moves, ...lines] = String(text || '').split('\n');
  if (!RE_CFG.test(cfg) || !moves || moves.length > MAX_PLIES * 4 || !RE_MOVES.test(moves)) return null;
  const plies = moves.match(RE_MOVE_G).length;
  if (plies < 10 || plies > MAX_PLIES || lines.length <= plies || lines.length > (plies + 1) * 5) return null;
  const seen = new Set();
  let base = 0;
  for (const line of lines) {
    const hit = RE_LINE.exec(line);
    if (!hit || +hit[1] > plies || seen.has(hit[1] + hit[2])) return null;
    seen.add(hit[1] + hit[2]);
    if (hit[2] === 'f') base++;
  }
  return base === plies + 1 ? { cfg, moves, value: lines.join('\n') } : null;
}

async function limited(binding, request) {
  if (!binding) return false;
  const { success } = await binding.limit({ key: request.headers.get('cf-connecting-ip') || '-' });
  return !success;
}

async function read(env, ctx, key, onlyChecked) {
  const row = await env.DB.prepare('SELECT id, h, v, s, t FROM partida WHERE k = ? ORDER BY s DESC, q DESC, t DESC LIMIT 1').bind(key).first();
  if (!row) return {};
  /* no máximo uma gravação por dia e por partida: diz o que é usado e o que o conferente deve ver primeiro */
  if (row.t !== today()) ctx.waitUntil(env.DB.prepare('UPDATE partida SET q = q + 1, t = ? WHERE id = ?').bind(today(), row.id).run().catch(() => {}));
  return row.s || !onlyChecked ? { s: row.s, v: row.v } : {};
}

async function readMany(env, ctx, text) {
  const keys = [...new Set(String(text || '').split('\n'))];
  if (keys.length > MAX_LOTE || !keys.every(k => RE_HASH.test(k))) return [{ error: 'formato' }, 400];
  const { results } = await env.DB.prepare(`SELECT id, k, v, s, t FROM partida WHERE k IN (${keys.map(() => '?').join(',')}) ORDER BY s DESC, q DESC, t DESC`).bind(...keys).all();
  const r = {}, old = [];
  for (const row of results) if (!r[row.k]) { r[row.k] = { s: row.s, v: row.v }; if (row.t !== today()) old.push(row.id); }
  if (old.length) ctx.waitUntil(env.DB.prepare(`UPDATE partida SET q = q + 1, t = ? WHERE id IN (${old.map(() => '?').join(',')})`).bind(today(), ...old).run().catch(() => {}));
  return [{ r }, 200];
}

async function sweep(env) {
  const { total } = await env.DB.prepare('SELECT COALESCE(SUM(b), 0) AS total FROM partida').first();
  if (total <= MAX_BYTES) return;
  let need = total - MAX_BYTES * 0.9;
  const { results } = await env.DB.prepare('SELECT id, b FROM partida ORDER BY s, t LIMIT 4000').all();
  let last = null;
  const ids = [];
  for (const row of results) { if (need <= 0) break; ids.push(row.id); need -= row.b; last = row; }
  if (!last) return;
  for (let i = 0; i < ids.length; i += 90) {
    const part = ids.slice(i, i + 90);
    await env.DB.prepare(`DELETE FROM partida WHERE id IN (${part.map(() => '?').join(',')})`).bind(...part).run();
  }
}

async function write(env, ctx, text) {
  const game = parseGame(text);
  if (!game) return [{ error: 'formato' }, 400];
  const k = await sha(`${game.cfg}|${game.moves}`), h = await sha(game.value);
  const { results } = await env.DB.prepare('SELECT h FROM partida WHERE k = ? LIMIT ?').bind(k, MAX_VERSIONS).all();
  if (results.some(row => row.h === h)) return [{ ok: true }, 200];
  if (results.length >= MAX_VERSIONS) return [{ error: 'em_conferencia' }, 409];
  const day = await env.DB.prepare('INSERT INTO dia (t, n) VALUES (?, 1) ON CONFLICT (t) DO UPDATE SET n = n + 1 RETURNING n').bind(today()).first();
  if (day.n > MAX_PUTS_DAY) return [{ error: 'limite_do_dia' }, 429];
  await env.DB.prepare('INSERT OR IGNORE INTO partida (k, h, c, m, v, b, t) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(k, h, game.cfg, game.moves, game.value, game.value.length + game.moves.length + 300, today()).run();
  if (day.n % SWEEP_EVERY === 0) ctx.waitUntil(sweep(env).catch(() => {}));
  return [{ ok: true }, 201];
}

async function isChecker(request, env) {
  const sent = request.headers.get('authorization')?.match(/^Bearer (\S{32,200})$/)?.[1];
  if (!sent || !env.CONFERENTE || env.CONFERENTE.length < 32) return false;
  return await sha(sent) === await sha(env.CONFERENTE); // compara resumos: o tempo não revela o segredo
}

async function verdict(env, body) {
  if (!body || !RE_HASH.test(body.k) || !RE_HASH.test(body.h) || typeof body.ok !== 'boolean') return [{ error: 'formato' }, 400];
  if (!body.ok) await env.DB.prepare('DELETE FROM partida WHERE k = ? AND h = ?').bind(body.k, body.h).run();
  else {
    await env.DB.prepare('UPDATE partida SET s = 1 WHERE k = ? AND h = ?').bind(body.k, body.h).run();
    /* duas versões certas da mesma partida: fica a mais completa */
    await env.DB.prepare('DELETE FROM partida WHERE k = ?1 AND s = 1 AND id <> (SELECT id FROM partida WHERE k = ?1 AND s = 1 ORDER BY b DESC, id LIMIT 1)').bind(body.k).run();
  }
  return [{ ok: true }, 200];
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), method = request.method;
    try {
      if (url.pathname === '/fila' || url.pathname === '/veredito') {
        if (!await isChecker(request, env)) return json({ error: 'nao_autorizado' }, 401);
        if (url.pathname === '/fila' && method === 'GET') {
          const n = Math.min(50, Math.max(1, Number(url.searchParams.get('n')) || 10));
          const { results } = await env.DB.prepare('SELECT k, h, m, v FROM partida WHERE s = 0 AND c = ? ORDER BY q DESC, t DESC LIMIT ?').bind(url.searchParams.get('c') || '', n).all();
          return json({ fila: results });
        }
        if (url.pathname === '/veredito' && method === 'POST') {
          const text = await bodyText(request);
          let body = null;
          try { body = JSON.parse(text); } catch { /* formato inválido abaixo */ }
          return json(...await verdict(env, body));
        }
        return json({ error: 'metodo' }, 405);
      }
      const origin = request.headers.get('origin') || '';
      if (!ORIGINS.includes(origin)) return json({ error: 'origem' }, 403);
      const key = url.pathname.match(/^\/g\/([a-f0-9]{64})$/)?.[1];
      if (key && method === 'GET') {
        if (await limited(env.LER, request)) return json({ error: 'devagar' }, 429, origin);
        return json(await read(env, ctx, key, url.searchParams.get('ok') === '1'), 200, origin);
      }
      if (url.pathname === '/lote' && method === 'POST') {
        if (await limited(env.LER, request)) return json({ error: 'devagar' }, 429, origin);
        return json(...await readMany(env, ctx, await bodyText(request)), origin);
      }
      if (url.pathname === '/g' && method === 'POST') {
        if (await limited(env.GRAVAR, request)) return json({ error: 'devagar' }, 429, origin);
        const text = await bodyText(request);
        if (text === null) return json({ error: 'tamanho' }, 413, origin);
        return json(...await write(env, ctx, text), origin);
      }
      return json({ error: 'nao_encontrado' }, 404, origin);
    } catch {
      return json({ error: 'indisponivel' }, 503);
    }
  },
};

export const __test = { sweep, sha, MAX_BYTES, MAX_PUTS_DAY };
