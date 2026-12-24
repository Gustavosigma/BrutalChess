const ORIGIN = 'https://gustavosigma.github.io';
const PROJECT_ID = 'brutalchess';
/* Public address of this Worker; sw.js and the APK accept photos only from here. */
const SELF = 'https://brutalchess-push.rutal-hess-repo.workers.dev';
const TOKEN_TTL = 60 * 60 * 24 * 60;
const MAX_TOKENS_PER_USER = 5;
const MAX_BODY_BYTES = 8192;
const MAX_PHOTO_BODY = 48 * 1024;
const PHOTO_TTL = 60 * 60 * 24 * 120;
/* Tokens of APKs that draw the notification themselves are stored with this prefix (a space never occurs in a token). */
const RICH = 'rich ';
const bare = value => value.startsWith(RICH) ? value.slice(RICH.length) : value;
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

async function register(uid, token, env, rich = false) {
  const index = await tokenKey(token);
  const oldUid = await env.PUSH_TOKENS.get(index);
  if (oldUid && oldUid !== uid && validUid(oldUid)) {
    const previous = await readTokens(env, oldUid);
    await saveTokens(env, oldUid, previous.filter(value => bare(value) !== token));
  }
  const entry = rich ? RICH + token : token;
  const next = await saveTokens(env, uid, [...(await readTokens(env, uid)).filter(value => bare(value) !== token), entry]);
  if (!next.includes(entry)) return false;
  await env.PUSH_TOKENS.put(index, uid, { expirationTtl: TOKEN_TTL });
  return true;
}

async function unregister(uid, token, env) {
  const index = await tokenKey(token);
  const owner = await env.PUSH_TOKENS.get(index);
  if (owner !== uid) return;
  await saveTokens(env, uid, (await readTokens(env, uid)).filter(value => bare(value) !== token));
  await env.PUSH_TOKENS.delete(index);
}

/* Rate limits live in the sender's Durable Object: atomic, and they no longer spend the
   KV Free quota (1,000 writes/day) that every chat message used to consume. KV is the fallback. */
async function takeRate(env, uid, scope, limit) {
  if (env.CHALLENGES) {
    try {
      const response = await challengeHub(env, uid, '/rate', { actorUid: uid, scope, limit });
      if (response.ok) return !!(await response.json()).ok;
    } catch {}
  }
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

async function readDoc(auth, path) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`;
  const response = await fetch(url, { headers: { authorization: `Bearer ${auth.token}` } });
  if (!response.ok) return null;
  return (await response.json().catch(() => null))?.fields || null;
}

/* Display name comes from the sender's own public profile, never from the request body. */
async function senderName(auth) {
  try {
    const fields = await readDoc(auth, `profiles/${encodeURIComponent(auth.uid)}`);
    const name = String(fields?.n?.stringValue || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 24);
    const user = String(fields?.u?.stringValue || '').replace(/[^a-z0-9_]/g, '').slice(0, 16);
    return name || (user ? '@' + user : '');
  } catch { return ''; }
}

/* A friend-request push is allowed only while freq/{to}_{from} exists and belongs to the sender. */
async function hasRequest(auth, recipientUid) {
  const fields = await readDoc(auth, `freq/${encodeURIComponent(recipientUid + '_' + auth.uid)}`);
  return fields?.f?.stringValue === auth.uid && fields?.to?.stringValue === recipientUid;
}

/* A preview of the message, only ever sent to a confirmed friend. One line, no control characters. */
function cleanText(value) {
  if (typeof value !== 'string' || value.startsWith('!bc-')) return '';
  const chars = [...value.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()];
  return chars.length > 240 ? chars.slice(0, 239).join('') + '…' : chars.join('');
}

/* Sender photo: a small picture the sender's own app uploads. The address carries a hash of the
   content, reaches only friends inside a push, and stops working when the photo changes. */
const photoKey = uid => `photo:${uid}`;
async function readPhoto(env, uid) {
  try { const value = JSON.parse(await env.PUSH_TOKENS.get(photoKey(uid)) || 'null'); return value?.h && value?.b ? value : null; }
  catch { return null; }
}
function imageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  return '';
}
async function savePhoto(env, uid, base64) {
  let bytes;
  try { bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0)); } catch { return false; }
  if (bytes.length < 64 || !imageType(bytes)) return false;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const h = [...digest.slice(0, 12)].map(value => value.toString(16).padStart(2, '0')).join('');
  await env.PUSH_TOKENS.put(photoKey(uid), JSON.stringify({ h, b: base64 }), { expirationTtl: PHOTO_TTL });
  return true;
}
/* Delivery receipt. Each message push carries an address signed for (sender, recipient, message time).
   The device that receives the push loads it, even with the app closed, and that marks the message as
   delivered for the sender. The installed APK already loads the photo address on arrival, so the
   signature travels there; sw.js loads it on its own. */
const NO_PHOTO = '0'.repeat(24);
let receiptKey = null;
async function sign(env, text) {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) return '';
  if (receiptKey?.from !== env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const seed = await crypto.subtle.digest('SHA-256', enc.encode('receipt:' + env.FIREBASE_SERVICE_ACCOUNT_JSON));
    receiptKey = { from: env.FIREBASE_SERVICE_ACCOUNT_JSON, key: await crypto.subtle.importKey('raw', seed, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']) };
  }
  return b64url(await crypto.subtle.sign('HMAC', receiptKey.key, enc.encode(text))).slice(0, 32);
}
const validTime = value => Number.isSafeInteger(value) && value > 0 && value < Date.now() + 86400_000;
async function receiptQuery(env, fromUid, toUid, t) {
  const signature = env.CHALLENGES ? await sign(env, `${fromUid}|${toUid}|${t}`) : '';
  return signature ? `?r=${toUid}.${t}.${signature}` : '';
}
async function takeReceipt(url, fromUid, env) {
  const [, toUid, time, signature] = url.searchParams.get('r')?.match(/^([A-Za-z0-9_-]{1,128})\.(\d{10,16})\.([A-Za-z0-9_-]{32})$/) || [];
  if (!toUid || !env.CHALLENGES || await sign(env, `${fromUid}|${toUid}|${time}`) !== signature) return;
  await challengeHub(env, fromUid, '/received', { actorUid: toUid, t: Number(time) });
}
async function servePhoto(url, env) {
  const [, uid, h] = url.pathname.match(/^\/photo\/([A-Za-z0-9_-]{1,128})\/([a-f0-9]{24})$/) || [];
  const [photo] = await Promise.all([uid ? readPhoto(env, uid) : null, uid ? takeReceipt(url, uid, env).catch(() => {}) : null]);
  if (!photo || photo.h !== h) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  const bytes = Uint8Array.from(atob(photo.b), char => char.charCodeAt(0));
  return new Response(bytes, { headers: {
    'content-type': imageType(bytes), 'cache-control': 'public, max-age=604800, immutable',
    'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'cross-origin-resource-policy': 'cross-origin',
  } });
}

const TEXT = {
  message: (name, text) => ({ title: name || 'Nova mensagem', body: text || (name ? 'Mandou uma mensagem para você.' : 'Seu amigo enviou uma mensagem no BrutalChess.') }),
  challenge: name => ({ title: name ? `${name} desafiou você` : 'Novo desafio de xadrez', body: 'Toque para ver o convite de partida.' }),
  accepted: name => ({ title: 'Pedido aceito', body: name ? `${name} agora é seu amigo no BrutalChess.` : 'Vocês agora são amigos no BrutalChess.' }),
  request: name => ({ title: 'Novo pedido de amizade', body: name ? `${name} quer ser seu amigo no BrutalChess.` : 'Alguém quer ser seu amigo no BrutalChess.' }),
  test: () => ({ title: 'Avisos funcionando', body: 'Este aparelho vai receber mensagens e desafios dos amigos.' }),
};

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

async function sendActivity(type, fromUid, recipientUid, entry, env, extra = {}) {
  const token = bare(entry), rich = entry !== token;
  const bearer = await accessToken(env);
  const text = (TEXT[type] || TEXT.message)(extra.name || '', extra.text || '');
  const photo = extra.photo || '', receipt = extra.receipt || '';
  // Android loads this one when the push arrives. Without a photo it answers 404 and only the receipt counts.
  const arrival = receipt ? (photo || `${SELF}/photo/${fromUid}/${NO_PHOTO}`) + receipt : photo;
  const response = await fetch(`https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`, {
    method: 'POST', headers: { authorization: `Bearer ${bearer}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: {
      token,
      // Rich tokens get data only: the APK draws photo, name and conversation by itself.
      ...(rich ? {} : { notification: text }),
      data: { type, fromUid, route: 'amigos', ...(validChallengeId(extra.challengeId) ? { challengeId: extra.challengeId } : {}), ...(rich ? (arrival ? { photo: arrival } : {}) : { ...(photo ? { photo } : {}), ...(receipt ? { receipt: arrival } : {}) }),
        ...(rich ? { rich: '1', title: text.title, body: text.body, name: extra.name || '' } : {}) },
      android: { priority: 'high', ...(rich ? {} : { notification: { channel_id: 'brutalchess-social', sound: 'default', color: '#e8532f', tag: `${type}-${fromUid}`, ...(type === 'message' ? { visibility: 'PRIVATE' } : {}), ...(arrival ? { image: arrival } : {}) } }) },
      webpush: { headers: { Urgency: 'high', TTL: '86400' }, fcm_options: { link: `${ORIGIN}/BrutalChess/#amigos` } },
    } }),
  });
  if (response.ok) return true;
  const error = await response.json().catch(() => null);
  const codes = (error?.error?.details || []).map(item => item.errorCode);
  if (response.status === 404 || codes.includes('UNREGISTERED')) await unregister(recipientUid, token, env);
  return false;
}
async function sendAll(type, fromUid, recipientUid, tokens, env, extra = {}) {
  if (!tokens.length) return 0;
  const photo = type === 'test' ? null : await readPhoto(env, fromUid);
  if (photo) extra = { ...extra, photo: `${SELF}/photo/${fromUid}/${photo.h}` };
  const results = await Promise.all(tokens.map(token => sendActivity(type, fromUid, recipientUid, token, env, extra).catch(() => false)));
  return results.filter(Boolean).length;
}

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
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS receipts (peer TEXT PRIMARY KEY, t INTEGER NOT NULL)');
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS rates (scope TEXT PRIMARY KEY, start INTEGER NOT NULL, count INTEGER NOT NULL)');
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
    if (path === '/rate') {
      if (actor !== ownerUid || !/^[a-z]{1,16}$/.test(data.scope || '') || !Number.isInteger(data.limit) || data.limit < 1) return json({ error: 'invalid_rate' }, 400);
      const row = this.ctx.storage.sql.exec('SELECT start,count FROM rates WHERE scope = ?', data.scope).toArray()[0];
      const fresh = !row || now - row.start >= 3600_000;
      if (!fresh && row.count >= data.limit) return json({ ok: false });
      this.ctx.storage.sql.exec('INSERT OR REPLACE INTO rates (scope,start,count) VALUES (?,?,?)', data.scope, fresh ? now : row.start, fresh ? 1 : row.count + 1);
      return json({ ok: true });
    }
    // This object belongs to the sender: newest message of theirs that reached each friend's device.
    if (path === '/received') {
      if (!validUid(actor) || actor === ownerUid || !validTime(data.t)) return json({ error: 'invalid_receipt' }, 400);
      this.ctx.storage.sql.exec('INSERT INTO receipts (peer,t) VALUES (?,?) ON CONFLICT(peer) DO UPDATE SET t = excluded.t WHERE excluded.t > receipts.t', actor, data.t);
      return json({ ok: true });
    }
    if (path === '/delivered') {
      if (actor !== ownerUid || !validUid(data.peer)) return json({ error: 'forbidden' }, 403);
      return json({ ok: true, t: this.ctx.storage.sql.exec('SELECT t FROM receipts WHERE peer = ?', data.peer).toArray()[0]?.t || 0 });
    }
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
  const here = new URL(request.url);
  // Loaded by Android and by the browser's notification, which send no Origin.
  if (request.method === 'GET' && here.pathname.startsWith('/photo/')) return servePhoto(here, env);
  const origin = request.headers.get('origin');
  if (origin !== ORIGIN) return json({ error: 'origin_not_allowed' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
    'access-control-allow-origin': ORIGIN, 'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '600', vary: 'Origin',
  } });
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const path = here.pathname.replace(/\/$/, '');
  const maxBody = path === '/photo' ? MAX_PHOTO_BODY : MAX_BODY_BYTES;
  if (Number(request.headers.get('content-length') || 0) > maxBody) return json({ error: 'body_too_large' }, 413);
  const auth = await authUid(request, env);
  if (!auth) return json({ error: 'unauthorized' }, 401);
  let body;
  try {
    const raw = await request.text();
    if (enc.encode(raw).byteLength > maxBody) return json({ error: 'body_too_large' }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: 'invalid_json' }, 400); }
  if (path === '/photo') {
    const data = body?.data;
    if (typeof data !== 'string') return json({ error: 'invalid_photo' }, 400);
    if (!await takeRate(env, auth.uid, 'photo', 10)) return json({ error: 'rate_limited' }, 429);
    if (!data) await env.PUSH_TOKENS.delete(photoKey(auth.uid));
    else if (!await savePhoto(env, auth.uid, data)) return json({ error: 'invalid_photo' }, 400);
    return json({ ok: true });
  }
  if (path === '/register' || path === '/unregister') {
    if (!validToken(body?.token)) return json({ error: 'invalid_token' }, 400);
    if (path === '/register') {
      if (!await takeRate(env, auth.uid, 'register', 10)) return json({ error: 'rate_limited' }, 429);
      if (!await register(auth.uid, body.token, env, body.rich === 1)) return json({ error: 'token_limit' }, 409);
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
        const [tokens, name] = await Promise.all([readTokens(env, toUid), senderName(auth)]);
        delivered = await sendAll('challenge', auth.uid, toUid, tokens, env, { challengeId, name: name || String(body.fromName || '').slice(0, 24) });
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
  if (path === '/delivered' || path === '/received') {
    if (!env.CHALLENGES) return json({ error: 'receipts_not_configured' }, 503);
    const peer = path === '/delivered' ? body?.toUid : body?.fromUid;
    if (!validUid(peer) || peer === auth.uid) return json({ error: 'invalid_recipient' }, 400);
    if (path === '/delivered') return challengeHub(env, auth.uid, '/delivered', { actorUid: auth.uid, peer });
    if (!validTime(body.t)) return json({ error: 'invalid_receipt' }, 400);
    if (!await isFriend(auth, peer)) return json({ error: 'friendship_required' }, 403);
    if (!await takeRate(env, auth.uid, 'received', 600)) return json({ error: 'rate_limited' }, 429);
    return challengeHub(env, peer, '/received', { actorUid: auth.uid, t: body.t });
  }
  if (path === '/test') {
    if (!await takeRate(env, auth.uid, 'test', 6)) return json({ error: 'rate_limited' }, 429);
    const tokens = await readTokens(env, auth.uid);
    return json({ ok: true, delivered: await sendAll('test', auth.uid, auth.uid, tokens, env), devices: tokens.length });
  }
  const type = { '/challenge': 'challenge', '/message': 'message', '/accepted': 'accepted', '/request': 'request' }[path] || '';
  if (!type) return json({ error: 'not_found' }, 404);
  const recipientUid = body?.toUid;
  if (!validUid(recipientUid) || recipientUid === auth.uid) return json({ error: 'invalid_recipient' }, 400);
  // Permission check and sender name run in parallel: one round trip less per push.
  const [allowed, name] = await Promise.all([type === 'request' ? hasRequest(auth, recipientUid) : isFriend(auth, recipientUid), senderName(auth)]);
  if (!allowed) return json({ error: type === 'request' ? 'request_required' : 'friendship_required' }, 403);
  if (!await takeRate(env, auth.uid, type, { message: 120, challenge: 20, accepted: 20, request: 20 }[type])) return json({ error: 'rate_limited' }, 429);
  const tokens = await readTokens(env, recipientUid);
  const receipt = type === 'message' && tokens.length ? await receiptQuery(env, auth.uid, recipientUid, validTime(body.t) ? body.t : Date.now()) : '';
  return json({ ok: true, delivered: await sendAll(type, auth.uid, recipientUid, tokens, env, { name, receipt, text: type === 'message' ? cleanText(body.text) : '' }) });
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
