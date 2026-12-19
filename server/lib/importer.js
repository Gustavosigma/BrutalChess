'use strict';
/* POST /import: chess.com / lichess game link -> PGN.
   SSRF: the user's URL is never fetched. It must parse as http(s) on an allowlisted host; the game id is taken
   from it by the same parser the browser uses (ANL.of in dev/index.full.html) and re-validated; requests go
   only to fixed hosts of the documented public APIs, redirects are refused and bodies are size-capped. */
const shared = require('./shared');
const HOSTS = new Set(['lichess.org', 'www.lichess.org', 'm.lichess.org', 'chess.com', 'www.chess.com']);
const UA = 'BrutalChess-analysis-server/1';
const MAX = 2 * 1024 * 1024;
class ImportError extends Error { constructor(status, msg, code) { super(msg); this.status = status; this.code = code; } }

function parseUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 300) throw new ImportError(400, 'Envie o link da partida.', 'url_missing');
  let u; const s = raw.trim();
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s); } catch (e) { throw new ImportError(400, 'Link inválido.', 'url_invalid'); }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) throw new ImportError(400, 'Link inválido.', 'url_invalid');
  if (!HOSTS.has(u.hostname.toLowerCase())) throw new ImportError(400, 'Só links do Chess.com e do Lichess.', 'host_not_allowed');
  const L = shared.context({ net: false }).ANL_OF(u.href);
  if (!L || L.bad) throw new ImportError(400, 'Esse link não é de uma partida.', 'not_a_game');
  if (L.site === 'li' && !/^[A-Za-z0-9]{8}$/.test(L.id)) throw new ImportError(400, 'Esse link não é de uma partida.', 'not_a_game');
  if (L.site === 'cc' && !/^\d{5,15}$/.test(L.id)) throw new ImportError(400, 'Esse link não é de uma partida.', 'not_a_game');
  return { site: L.site, id: L.id, type: L.type, side: L.side, ply: L.ply };
}

async function get(url, accept, fetchImpl) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetchImpl(url, { signal: ctl.signal, redirect: 'error', headers: { Accept: accept, 'User-Agent': UA } });
    if (r.status === 404) return { nf: 1 };
    if (!r.ok) return { err: r.status };
    const length = Number(r.headers.get('content-length'));
    if (Number.isFinite(length) && length > MAX) return { err: 'size' };
    if (!r.body) { const txt = await r.text(); return Buffer.byteLength(txt, 'utf8') > MAX ? { err: 'size' } : { ok: 1, v: txt }; }
    const reader = r.body.getReader(), chunks = []; let size = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > MAX) { await reader.cancel().catch(() => {}); return { err: 'size' }; }
      chunks.push(Buffer.from(value));
    }
    return { ok: 1, v: Buffer.concat(chunks, size).toString('utf8') };
  } catch (e) { return { err: 'net' }; } finally { clearTimeout(t); }
}
const json = r => { try { return r.ok ? JSON.parse(r.v) : null; } catch (e) { return null; } };

async function importGame(body, fetchImpl = fetch) {
  const L = parseUrl(body && body.url);
  if (L.site === 'li') {
    const r = await get(`https://lichess.org/game/export/${L.id}?clocks=false&evals=false&literate=false`, 'application/x-chess-pgn', fetchImpl);
    if (r.nf) throw new ImportError(404, 'Não achei essa partida no Lichess.', 'not_found');
    if (!r.ok || !/\d\./.test(r.v)) throw new ImportError(502, 'O Lichess não respondeu agora. Tente de novo.', 'upstream');
    return { site: 'lichess', id: L.id, side: L.side || null, ply: L.ply || 0, pgn: r.v };
  }
  /* chess.com: the documented public API has no "game by id" endpoint; the game is found in the player's monthly archive. */
  const user = String(body.username || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{2,25}$/.test(user)) throw new ImportError(400, 'Para links do Chess.com, informe também o usuário de um dos jogadores (e, se souber, o mês: AAAA-MM).', 'username_required');
  const months = [];
  const dm = String(body.date || '').match(/^(\d{4})[-./](\d{2})/);
  if (body.date && !dm) throw new ImportError(400, 'Data inválida. Use AAAA-MM.', 'bad_date');
  const base = `https://api.chess.com/pub/player/${encodeURIComponent(user)}/games`;
  if (dm) { const y = +dm[1], m = +dm[2]; if (m < 1 || m > 12) throw new ImportError(400, 'Data inválida. Use AAAA-MM.', 'bad_date');
    months.push(`${base}/${y}/${String(m).padStart(2, '0')}`); const n = m === 12 ? [y + 1, 1] : [y, m + 1]; months.push(`${base}/${n[0]}/${String(n[1]).padStart(2, '0')}`); }
  else {
    const a = json(await get(`${base}/archives`, 'application/json', fetchImpl));
    if (!a || !Array.isArray(a.archives)) throw new ImportError(404, 'Não achei esse usuário no Chess.com.', 'user_not_found');
    for (const u of a.archives.slice(-3).reverse()) if (typeof u === 'string' && u.startsWith(base + '/')) months.push(u);
  }
  for (const url of months) {
    const g = json(await get(url, 'application/json', fetchImpl));
    const hit = g && Array.isArray(g.games) && g.games.find(x => String(x.url || '').split(/[/?#]/).filter(Boolean).pop() === L.id && x.pgn);
    if (hit) return { site: 'chesscom', id: L.id, side: null, ply: 0, pgn: hit.pgn };
  }
  throw new ImportError(404, 'Não achei essa partida nos jogos desse usuário no Chess.com. Confira o usuário e o mês.', 'not_found');
}
module.exports = { importGame, parseUrl, ImportError, HOSTS };
