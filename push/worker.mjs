const ORIGIN = 'https://gustavosigma.github.io';
const PROJECT_ID = 'brutalchess';
const TOKEN_TTL = 60 * 60 * 24 * 60;
const MAX_TOKENS_PER_USER = 5;
const MAX_BODY_BYTES = 8192;
const enc = new TextEncoder();
let cachedAccessToken = null;

function json(body, status = 200, origin = ORIGIN) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'authorization, content-type',
      'vary': 'Origin',
    },
  });
}

function b64url(value) {
  const bytes = typeof value === 'string' ? enc.encode(value) : new Uint8Array(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function validUid(value) { return typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value); }
function validToken(value) { return typeof value === 'string' && value.length >= 32 && value.length <= 4096 && !/[\u0000-\u001f\u007f]/.test(value); }
function validPeerId(value) { return typeof value === 'string' && /^brutalchess-u-[a-z0-9_]{3,16}-[a-z0-9]{8,16}$/.test(value); }
function validChallengeId(value) { return typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value); }
function fail(status, error) { return { response: json({ error }, status) }; }

async function authUid(request, env) {
  const token = request.headers.get('authorization')?.match(/^Bearer ([^\s]{20,4096})$/)?.[1];
  if (!token || !env.FIREBASE_WEB_API_KEY) return null;
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(env.FIREBASE_WEB_API_KEY)}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token }),
  });
  if (!response.ok) return null;
  const data = await response.json().catch(() => null);
  const user = data?.users?.[0];
  return user && !user.disabled && validUid(user.localId) ? { uid: user.localId, token } : null;
}

async function tokenKey(token) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(token));
  return `token:${b64url(digest)}`;
}

async function readTokens(env, uid) {
  const value = await env.PUSH_TOKENS.get(`user:${uid}`);
  if (!value) return [];
  try { const data = JSON.parse(value); return Array.isArray(data) ? data.filter(validToken).slice(0, MAX_TOKENS_PER_USER) : []; }
  catch { return []; }
}

async function saveTokens(env, uid, tokens) {
  const clean = [...new Set(tokens.filter(validToken))].slice(-MAX_TOKENS_PER_USER);
  if (clean.length) await env.PUSH_TOKENS.put(`user:${uid}`, JSON.stringify(clean), { expirationTtl: TOKEN_TTL });
  else await env.PUSH_TOKENS.delete(`user:${uid}`);
  return clean;
}

async function register(uid, token, env) {
  const index = await tokenKey(token);
  const oldUid = await env.PUSH_TOKENS.get(index);
  if (oldUid && oldUid !== uid && validUid(oldUid)) {
    const previous = await readTokens(env, oldUid);
    await saveTokens(env, oldUid, previous.filter(value => value !== token));
  }
  const next = await saveTokens(env, uid, [...await readTokens(env, uid), token]);
  if (!next.includes(token)) return false;
  await env.PUSH_TOKENS.put(index, uid, { expirationTtl: TOKEN_TTL });
  return true;
}

async function unregister(uid, token, env) {
  const index = await tokenKey(token);
  const owner = await env.PUSH_TOKENS.get(index);
  if (owner !== uid) return;
  await saveTokens(env, uid, (await readTokens(env, uid)).filter(value => value !== token));
  await env.PUSH_TOKENS.delete(index);
}

async function takeRate(env, uid, scope, limit) {
  const key = `rate:${scope}:${uid}`;
  let current = null;
  try { current = JSON.parse(await env.PUSH_TOKENS.get(key) || 'null'); } catch {}
  const now = Date.now();
  const windowStart = Number(current?.start);
  const count = Number.isFinite(windowStart) && now - windowStart < 3600_000 ? Number(current?.count) || 0 : 0;
  if (count >= limit) return false;
  await env.PUSH_TOKENS.put(key, JSON.stringify({ start: count ? windowStart : now, count: count + 1 }), { expirationTtl: 3600 });
  return true;
}

async function isFriend(auth, recipientUid) {
  const first = auth.uid < recipientUid ? auth.uid : recipientUid;
  const second = auth.uid < recipientUid ? recipientUid : auth.uid;
  const id = `${first}_${second}`;
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/fr/${encodeURIComponent(id)}`;
  const response = await fetch(url, { headers: { authorization: `Bearer ${auth.token}` } });
  if (!response.ok) return false;
  const doc = await response.json().catch(() => null);
  const members = doc?.fields?.m?.arrayValue?.values?.map(item => item.stringValue) || [];
  return members.includes(auth.uid) && members.includes(recipientUid);
}

async function accessToken(env) {
  if (cachedAccessToken && cachedAccessToken.expires > Date.now() + 30_000) return cachedAccessToken.value;
  let account;
  try { account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON || ''); } catch { throw new Error('push_not_configured'); }
  if (!account.client_email || !account.private_key || account.project_id !== PROJECT_ID) throw new Error('push_not_configured');
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(JSON.stringify({ iss: account.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const body = `${head}.${claims}`;
  const pem = account.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '');
  const raw = Uint8Array.from(atob(pem), char => char.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', raw, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(body));
  const assertion = `${body}.${b64url(signature)}`;
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!response.ok) throw new Error('push_auth_failed');
  const result = await response.json();
  cachedAccessToken = { value: result.access_token, expires: Date.now() + Math.max(60, Number(result.expires_in || 3600) - 120) * 1000 };
  return cachedAccessToken.value;
}

async function sendActivity(type, fromUid, recipientUid, token, env, extra = {}) {
  const bearer = await accessToken(env);
  const isMessage = type === 'message';
  const response = await fetch(`https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`, {
    method: 'POST', headers: { authorization: `Bearer ${bearer}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: {
      token,
      notification: isMessage
        ? { title: 'Nova mensagem', body: 'Seu amigo enviou uma mensagem no BrutalChess.' }
        : { title: 'Novo desafio de xadrez', body: 'Seu amigo chamou você para uma partida.' },
      data: { type, fromUid, route: 'amigos', ...(validChallengeId(extra.challengeId) ? { challengeId: extra.challengeId } : {}) },
      android: { priority: 'high', notification: { channel_id: 'brutalchess-social', sound: 'default', tag: `${type}-${fromUid}` } },
    } }),
  });
  if (response.ok) return true;
  const error = await response.json().catch(() => null);
  const codes = (error?.error?.details || []).map(item => item.errorCode);
  if (response.status === 404 || codes.includes('UNREGISTERED')) await unregister(recipientUid, token, env);
  return false;
}
const sendChallenge = (fromUid, recipientUid, token, env) => sendActivity('challenge', fromUid, recipientUid, token, env);
const sendMessage = (fromUid, recipientUid, token, env) => sendActivity('message', fromUid, recipientUid, token, env);

async function challengeHub(env, ownerUid, path, body) {
  if (!env.CHALLENGES) throw new Error('challenges_not_configured');
  const id = env.CHALLENGES.idFromName(`user:${ownerUid}`);
  return env.CHALLENGES.get(id).fetch(`https://challenge.internal${path.startsWith('/') ? path : `/${path}`}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...body, ownerUid }),
  });
}

/* One SQLite-backed object per recipient serializes acceptance across their devices. */
export class ChallengeHub {
  constructor(ctx) {
    this.ctx = ctx;
    ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY, from_uid TEXT NOT NULL, to_uid TEXT NOT NULL,
      from_name TEXT NOT NULL, peer_id TEXT NOT NULL, tc INTEGER NOT NULL,
      inc INTEGER NOT NULL, status TEXT NOT NULL, accepted_device TEXT,
      accepted_peer TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    )`);
  }
  async fetch(request) {
    let data;
    try { data = await request.json(); } catch { return json({ error: 'invalid_json' }); }
    const ownerUid = data?.ownerUid;
    if (!validUid(ownerUid)) return json({ error: 'invalid_account' }, 400);
    const knownOwner = await this.ctx.storage.get('ownerUid');
    if (knownOwner && knownOwner !== ownerUid) return json({ error: 'wrong_account' }, 403);
    if (!knownOwner) await this.ctx.storage.put('ownerUid', ownerUid);
    const actor = data.actorUid;
    const path = new URL(request.url).pathname;
    const now = Date.now();
    if (path === '/offer') {
      if (data.toUid !== ownerUid || !validUid(actor) || actor === ownerUid || !validChallengeId(data.id) || !validPeerId(data.peerId)
        || !Number.isInteger(data.tc) || data.tc < 0 || data.tc > 5400 || !Number.isInteger(data.inc) || data.inc < 0 || data.inc > 60) return json({ error: 'invalid_challenge' }, 400);
      const expiresAt = now + 3 * 60_000;
      this.ctx.storage.sql.exec('DELETE FROM challenges WHERE expires_at < ? OR updated_at < ?', now, now - 24 * 60 * 60_000);
      this.ctx.storage.sql.exec('INSERT INTO challenges (id,from_uid,to_uid,from_name,peer_id,tc,inc,status,accepted_device,accepted_peer,created_at,updated_at,expires_at) VALUES (?,?,?,?,?,?,?,\'pending\',NULL,NULL,?,?,?)',
        data.id, actor, ownerUid, String(data.fromName || 'Amigo').slice(0, 24), data.peerId, data.tc, data.inc, now, now, expiresAt);
      return json({ ok: true, id: data.id, expiresAt });
    }
    if (path === '/list') {
      if (actor !== ownerUid) return json({ error: 'forbidden' }, 403);
      const challenges = this.ctx.storage.sql.exec('SELECT id,from_uid,to_uid,from_name,peer_id,tc,inc,status,accepted_device,accepted_peer,created_at,updated_at,expires_at FROM challenges WHERE to_uid = ? AND expires_at > ? AND status IN (\'pending\',\'accepted\') ORDER BY created_at DESC LIMIT 20', ownerUid, now).toArray();
      return json({ ok: true, challenges });
    }
    const id = data.id;
    if (!validChallengeId(id) || !validUid(actor)) return json({ error: 'invalid_challenge' }, 400);
    const row = this.ctx.storage.sql.exec('SELECT id,from_uid,to_uid,from_name,peer_id,tc,inc,status,accepted_device,accepted_peer,created_at,updated_at,expires_at FROM challenges WHERE id = ?', id).toArray()[0];
    if (!row || (actor !== row.from_uid && actor !== row.to_uid)) return json({ error: 'challenge_not_found' }, 404);
    if (path === '/status') return json({ ok: true, challenge: row });
    if (path === '/list') return json({ error: 'not_found' }, 404);
    if (path === '/accept') {
      if (actor !== ownerUid || row.to_uid !== ownerUid || !validPeerId(data.acceptedPeer) || !/^[a-z0-9]{8,16}$/.test(data.deviceId || '')) return json({ error: 'forbidden' }, 403);
      if (row.status !== 'pending' || row.expires_at <= now) return json({ ok: false, status: row.expires_at <= now && row.status === 'pending' ? 'expired' : row.status, acceptedDevice: row.accepted_device || '' });
      this.ctx.storage.sql.exec('UPDATE challenges SET status = \'accepted\', accepted_device = ?, accepted_peer = ?, updated_at = ? WHERE id = ? AND status = \'pending\'', data.deviceId, data.acceptedPeer, now, id);
      const accepted = this.ctx.storage.sql.exec('SELECT status,accepted_device,accepted_peer FROM challenges WHERE id = ?', id).toArray()[0];
      return json({ ok: accepted?.status === 'accepted' && accepted.accepted_device === data.deviceId, status: accepted?.status || 'expired', acceptedDevice: accepted?.accepted_device || '', acceptedPeer: accepted?.accepted_peer || '' });
    }
    if (path === '/decline' || path === '/cancel') {
      const allowed = path === '/decline' ? actor === ownerUid && row.to_uid === ownerUid : actor === row.from_uid;
      if (!allowed) return json({ error: 'forbidden' }, 403);
      if (row.status === 'pending') this.ctx.storage.sql.exec('UPDATE challenges SET status = ?, updated_at = ? WHERE id = ? AND status = \'pending\'', path === '/decline' ? 'declined' : 'cancelled', now, id);
      return json({ ok: true });
    }
    return json({ error: 'not_found' }, 404);
  }
}

async function handle(request, env) {
  const origin = request.headers.get('origin');
  if (origin !== ORIGIN) return json({ error: 'origin_not_allowed' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
    'access-control-allow-origin': ORIGIN, 'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '600', vary: 'Origin',
  } });
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) return json({ error: 'body_too_large' }, 413);
  const auth = await authUid(request, env);
  if (!auth) return json({ error: 'unauthorized' }, 401);
  let body;
  try {
    const raw = await request.text();
    if (enc.encode(raw).byteLength > MAX_BODY_BYTES) return json({ error: 'body_too_large' }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: 'invalid_json' }, 400); }
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  if (path === '/register' || path === '/unregister') {
    if (!validToken(body?.token)) return json({ error: 'invalid_token' }, 400);
    if (path === '/register') {
      if (!await takeRate(env, auth.uid, 'register', 10)) return json({ error: 'rate_limited' }, 429);
      if (!await register(auth.uid, body.token, env)) return json({ error: 'token_limit' }, 409);
    } else {
      if (!await takeRate(env, auth.uid, 'unregister', 10)) return json({ error: 'rate_limited' }, 429);
      await unregister(auth.uid, body.token, env);
    }
    return json({ ok: true });
  }
  if (path.startsWith('/challenge/')) {
    if (!env.CHALLENGES) return json({ error: 'challenges_not_configured' }, 503);
    const op = path.slice('/challenge'.length);
    const recipientOwnsObject = ['/list', '/accept', '/decline'].includes(op);
    const toUid = recipientOwnsObject ? auth.uid : body?.toUid;
    if (!validUid(toUid) || ((op === '/create' || op === '/status' || op === '/cancel') && toUid === auth.uid)) return json({ error: 'invalid_recipient' }, 400);
    if (op === '/create') {
      if (!validPeerId(body?.peerId) || !Number.isInteger(body?.tc) || body.tc < 0 || body.tc > 5400 || !Number.isInteger(body?.inc) || body.inc < 0 || body.inc > 60) return json({ error: 'invalid_challenge' }, 400);
      if (!await isFriend(auth, toUid)) return json({ error: 'friendship_required' }, 403);
      if (!await takeRate(env, auth.uid, 'challenge', 20)) return json({ error: 'rate_limited' }, 429);
      const challengeId = crypto.randomUUID();
      const made = await challengeHub(env, toUid, '/offer', { id: challengeId, actorUid: auth.uid, toUid, fromName: String(body.fromName || '').slice(0, 24), peerId: body.peerId, tc: body.tc, inc: body.inc });
      if (!made.ok) return json({ error: 'challenge_unavailable' }, 503);
      let delivered = 0;
      try {
        const tokens = await readTokens(env, toUid);
        for (const token of tokens) if (await sendActivity('challenge', auth.uid, toUid, token, env, { challengeId })) delivered++;
      } catch {}
      return json({ ok: true, challengeId, delivered });
    }
    if (op === '/list') {
      return challengeHub(env, auth.uid, '/list', { actorUid: auth.uid });
    }
    if (!validChallengeId(body?.id)) return json({ error: 'invalid_challenge' }, 400);
    if (op === '/status') return challengeHub(env, toUid, '/status', { actorUid: auth.uid, id: body.id });
    if (op === '/accept') {
      if (!validPeerId(body?.peerId) || !/^[a-z0-9]{8,16}$/.test(body?.deviceId || '')) return json({ error: 'invalid_device' }, 400);
      return challengeHub(env, auth.uid, '/accept', { actorUid: auth.uid, id: body.id, acceptedPeer: body.peerId, deviceId: body.deviceId });
    }
    if (op === '/decline') return challengeHub(env, auth.uid, '/decline', { actorUid: auth.uid, id: body.id });
    if (op === '/cancel') return challengeHub(env, toUid, '/cancel', { actorUid: auth.uid, id: body.id });
    return json({ error: 'not_found' }, 404);
  }
  const type = path === '/challenge' ? 'challenge' : path === '/message' ? 'message' : '';
  if (!type) return json({ error: 'not_found' }, 404);
  const recipientUid = body?.toUid;
  if (!validUid(recipientUid) || recipientUid === auth.uid) return json({ error: 'invalid_recipient' }, 400);
  if (!await isFriend(auth, recipientUid)) return json({ error: 'friendship_required' }, 403);
  if (!await takeRate(env, auth.uid, type, type === 'message' ? 40 : 20)) return json({ error: 'rate_limited' }, 429);
  const tokens = await readTokens(env, recipientUid);
  if (!tokens.length) return json({ ok: true, delivered: 0 });
  let delivered = 0;
  const send = type === 'message' ? sendMessage : sendChallenge;
  for (const token of tokens) if (await send(auth.uid, recipientUid, token, env)) delivered++;
  return json({ ok: true, delivered });
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (error) {
      return json({ error: error?.message === 'push_not_configured' ? 'push_not_configured' : 'push_unavailable' }, error?.message === 'push_not_configured' ? 503 : 502);
    }
  },
};

export const __test = { handle, validUid, validToken, b64url };
