import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { __test } from './worker.mjs';

class FakeKV {
  values = new Map();
  async get(key) { return this.values.get(key) ?? null; }
  async put(key, value) { this.values.set(key, String(value)); }
  async delete(key) { this.values.delete(key); }
}

class FakeChallengeNamespace {
  objects = new Map();
  idFromName(name) { return name; }
  get(name) {
    if (this.objects.has(name)) return this.objects.get(name);
    const rows = new Map();
    const object = { async fetch(request, init = {}) {
      const path = new URL(typeof request === 'string' ? request : request.url).pathname;
      const body = typeof request === 'string' ? JSON.parse(init.body || '{}') : await request.json();
      const now = Date.now();
      if (path === '/offer') {
        if (rows.has(body.id)) return Response.json({ error: 'duplicate' }, { status: 409 });
        rows.set(body.id, { id: body.id, from_uid: body.actorUid, to_uid: body.ownerUid, from_name: body.fromName, peer_id: body.peerId, tc: body.tc, inc: body.inc, status: 'pending', accepted_device: null, accepted_peer: null, expires_at: now + 180000 });
        return Response.json({ ok: true });
      }
      if (path === '/list') return Response.json({ ok: true, challenges: [...rows.values()].filter(row => row.to_uid === body.ownerUid && row.expires_at > now && ['pending', 'accepted'].includes(row.status)) });
      const row = rows.get(body.id);
      if (!row || ![row.from_uid, row.to_uid].includes(body.actorUid)) return Response.json({ error: 'challenge_not_found' }, { status: 404 });
      if (path === '/status') return Response.json({ ok: true, challenge: row });
      if (path === '/accept') {
        if (row.status !== 'pending' || row.expires_at <= now) return Response.json({ ok: false, status: row.status, acceptedDevice: row.accepted_device || '' });
        row.status = 'accepted'; row.accepted_device = body.deviceId; row.accepted_peer = body.acceptedPeer;
        return Response.json({ ok: true, status: row.status, acceptedDevice: row.accepted_device, acceptedPeer: row.accepted_peer });
      }
      if (path === '/decline' || path === '/cancel') { if (row.status === 'pending') row.status = path === '/decline' ? 'declined' : 'cancelled'; return Response.json({ ok: true }); }
      return Response.json({ error: 'not_found' }, { status: 404 });
    } };
    this.objects.set(name, object);
    return object;
  }
}

const token = 'fcm-device-token-'.padEnd(48, 'x');
const makeRequest = (path, body, uid = 'alice', origin = 'https://gustavosigma.github.io') => new Request(`https://push.test${path}`, {
  method: 'POST', headers: { origin, authorization: `Bearer ${'id-token-for-user-' + uid}`, 'content-type': 'application/json' }, body: JSON.stringify(body),
});
const envWith = kv => ({ PUSH_TOKENS: kv, FIREBASE_WEB_API_KEY: 'public-web-key' });

test('origin and method are constrained before service calls', async () => {
  let calls = 0;
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => { calls++; throw new Error('unexpected network'); };
  try {
    const denied = await __test.handle(makeRequest('/register', { token }, 'alice', 'https://evil.test'), envWith(new FakeKV()));
    assert.equal(denied.status, 403);
    const get = await __test.handle(new Request('https://push.test/register', { method: 'GET', headers: { origin: 'https://gustavosigma.github.io' } }), envWith(new FakeKV()));
    assert.equal(get.status, 405);
    assert.equal(calls, 0);
  } finally { globalThis.fetch = oldFetch; }
});

test('registration validates Firebase identity and unregisters its own token', async () => {
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    assert.match(String(url), /identitytoolkit\.googleapis\.com/);
    return Response.json({ users: [{ localId: 'alice' }] });
  };
  const kv = new FakeKV();
  try {
    const registered = await __test.handle(makeRequest('/register', { token }), envWith(kv));
    assert.equal(registered.status, 200);
    assert.deepEqual(JSON.parse(kv.values.get('user:alice')), [token]);
    const removed = await __test.handle(makeRequest('/unregister', { token }), envWith(kv));
    assert.equal(removed.status, 200);
    assert.equal(kv.values.has('user:alice'), false);
  } finally { globalThis.fetch = oldFetch; }
});

test('registration has a per-account hourly limit', async () => {
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ users: [{ localId: 'alice' }] });
  try {
    const kv = new FakeKV();
    for (let i = 0; i < 10; i++) assert.equal((await __test.handle(makeRequest('/register', { token: token + i }), envWith(kv))).status, 200);
    assert.equal((await __test.handle(makeRequest('/register', { token: token + '11' }), envWith(kv))).status, 429);
  } finally { globalThis.fetch = oldFetch; }
});

test('challenge refuses non-friends before reading recipient tokens', async () => {
  const oldFetch = globalThis.fetch;
  const urls = [];
  globalThis.fetch = async url => {
    urls.push(String(url));
    if (String(url).includes('identitytoolkit')) return Response.json({ users: [{ localId: 'alice' }] });
    return new Response('', { status: 404 });
  };
  try {
    const kv = new FakeKV();
    kv.values.set('user:bob', JSON.stringify([token]));
    const response = await __test.handle(makeRequest('/challenge', { toUid: 'bob' }), envWith(kv));
    assert.equal(response.status, 403);
    assert.equal(urls.some(url => /fcm|oauth2/.test(url)), false);
    assert.equal(kv.values.has('rate:challenge:alice'), false);
  } finally { globalThis.fetch = oldFetch; }
});

test('challenge reaches a registered friend with a generic payload', async () => {
  const oldFetch = globalThis.fetch;
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const kv = new FakeKV();
  kv.values.set('user:bob', JSON.stringify([token]));
  const env = { ...envWith(kv), FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    client_email: 'push@brutalchess.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    project_id: 'brutalchess',
  }) };
  const sent = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('identitytoolkit')) return Response.json({ users: [{ localId: 'alice' }] });
    if (target.includes('/documents/fr/')) return Response.json({ fields: { m: { arrayValue: { values: [{ stringValue: 'alice' }, { stringValue: 'bob' }] } } } });
    if (target === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'test-access-token', expires_in: 3600 });
    if (target.includes('fcm.googleapis.com')) { sent.push(JSON.parse(options.body)); return Response.json({ name: 'projects/brutalchess/messages/test' }); }
    throw new Error('unexpected URL');
  };
  try {
    const response = await __test.handle(makeRequest('/challenge', { toUid: 'bob' }), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).delivered, 1);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].message.data.fromUid, 'alice');
    assert.equal(sent[0].message.notification.title, 'Novo desafio de xadrez');
  } finally { globalThis.fetch = oldFetch; }
});

test('a challenge is listed on the recipient account and only the first device can accept it', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV();
  const challenges = new FakeChallengeNamespace();
  const env = { ...envWith(kv), CHALLENGES: challenges };
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('identitytoolkit')) {
      const { idToken = '' } = JSON.parse(options.body || '{}');
      return Response.json({ users: [{ localId: idToken.replace('id-token-for-user-', '') }] });
    }
    if (target.includes('/documents/fr/')) return Response.json({ fields: { m: { arrayValue: { values: [{ stringValue: 'alice' }, { stringValue: 'bob' }] } } } });
    throw new Error(`unexpected URL ${target}`);
  };
  try {
    const peerId = 'brutalchess-u-alice-a1b2c3d4e5f6';
    const made = await __test.handle(makeRequest('/challenge/create', { toUid: 'bob', peerId, tc: 5, inc: 3, fromName: 'Alice' }), env);
    assert.equal(made.status, 200, await made.clone().text());
    const { challengeId } = await made.json();
    const listed = await __test.handle(makeRequest('/challenge/list', {}, 'bob'), env);
    const list = await listed.json();
    assert.equal(list.challenges.length, 1);
    assert.equal(list.challenges[0].id, challengeId);

    const accepts = await Promise.all([
      __test.handle(makeRequest('/challenge/accept', { id: challengeId, peerId: 'brutalchess-u-bob-1111aaaa2222', deviceId: '1111aaaa2222' }, 'bob'), env),
      __test.handle(makeRequest('/challenge/accept', { id: challengeId, peerId: 'brutalchess-u-bob-3333bbbb4444', deviceId: '3333bbbb4444' }, 'bob'), env),
    ]);
    const outcomes = await Promise.all(accepts.map(response => response.json()));
    assert.equal(outcomes.filter(result => result.ok).length, 1);
    assert.equal(outcomes.filter(result => !result.ok && result.status === 'accepted').length, 1);

    const status = await __test.handle(makeRequest('/challenge/status', { id: challengeId, toUid: 'bob' }), env);
    const result = await status.json();
    assert.equal(result.challenge.status, 'accepted');
    assert.ok(['1111aaaa2222', '3333bbbb4444'].includes(result.challenge.accepted_device));
  } finally { globalThis.fetch = oldFetch; }
});

test('message notifications reach a registered friend without including chat text', async () => {
  const oldFetch = globalThis.fetch;
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const kv = new FakeKV();
  kv.values.set('user:bob', JSON.stringify([token]));
  const env = { ...envWith(kv), FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    client_email: 'push@brutalchess.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    project_id: 'brutalchess',
  }) };
  const sent = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('identitytoolkit')) return Response.json({ users: [{ localId: 'alice' }] });
    if (target.includes('/documents/fr/')) return Response.json({ fields: { m: { arrayValue: { values: [{ stringValue: 'alice' }, { stringValue: 'bob' }] } } } });
    if (target === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'test-message-access-token', expires_in: 3600 });
    if (target.includes('fcm.googleapis.com')) { sent.push(JSON.parse(options.body)); return Response.json({ name: 'projects/brutalchess/messages/test' }); }
    throw new Error('unexpected URL');
  };
  try {
    const response = await __test.handle(makeRequest('/message', { toUid: 'bob' }), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).delivered, 1);
    assert.equal(sent[0].message.data.type, 'message');
    assert.equal(sent[0].message.notification.title, 'Nova mensagem');
    assert.equal(sent[0].message.notification.body, 'Seu amigo enviou uma mensagem no BrutalChess.');
    assert.equal(JSON.stringify(sent[0]).includes('conversa privada'), false);
  } finally { globalThis.fetch = oldFetch; }
});

const serviceEnv = kv => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return { ...envWith(kv), FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    client_email: 'push@brutalchess.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    project_id: 'brutalchess',
  }) };
};
const fakeGoogle = (sent, docs = {}) => async (url, options = {}) => {
  const target = String(url);
  if (target.includes('identitytoolkit')) {
    const { idToken = '' } = JSON.parse(options.body || '{}');
    return Response.json({ users: [{ localId: idToken.replace('id-token-for-user-', '') }] });
  }
  for (const [part, fields] of Object.entries(docs)) if (target.includes(part)) return fields ? Response.json({ fields }) : new Response('', { status: 404 });
  if (target.includes('/documents/')) return new Response('', { status: 404 });
  if (target === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'test-access-token', expires_in: 3600 });
  if (target.includes('fcm.googleapis.com')) { sent.push(JSON.parse(options.body)); return Response.json({ name: 'projects/brutalchess/messages/test' }); }
  throw new Error(`unexpected URL ${target}`);
};
const friends = { fields: { m: { arrayValue: { values: [{ stringValue: 'alice' }, { stringValue: 'bob' }] } } } }.fields;

test('message push names the sender from the profile and carries a web push block', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV();
  kv.values.set('user:bob', JSON.stringify([token, token + 'web']));
  const sent = [];
  globalThis.fetch = fakeGoogle(sent, { '/documents/fr/': friends, '/documents/profiles/alice': { n: { stringValue: 'Alice <b>' }, u: { stringValue: 'alice' } } });
  try {
    const response = await __test.handle(makeRequest('/message', { toUid: 'bob', fromName: 'Spoofed' }), serviceEnv(kv));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).delivered, 2);
    assert.equal(sent[0].message.notification.title, 'Alice b');
    assert.equal(sent[0].message.webpush.headers.Urgency, 'high');
    assert.match(sent[0].message.webpush.fcm_options.link, /^https:\/\/gustavosigma\.github\.io\/BrutalChess\//);
    assert.equal(JSON.stringify(sent).includes('Spoofed'), false);
  } finally { globalThis.fetch = oldFetch; }
});

test('friend request push requires the pending request from the sender', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV();
  kv.values.set('user:bob', JSON.stringify([token]));
  const sent = [];
  try {
    globalThis.fetch = fakeGoogle(sent, { '/documents/freq/': null });
    assert.equal((await __test.handle(makeRequest('/request', { toUid: 'bob' }), serviceEnv(kv))).status, 403);
    globalThis.fetch = fakeGoogle(sent, { '/documents/freq/bob_alice': { f: { stringValue: 'alice' }, to: { stringValue: 'bob' } } });
    const response = await __test.handle(makeRequest('/request', { toUid: 'bob' }), serviceEnv(kv));
    assert.equal(response.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].message.data.type, 'request');
  } finally { globalThis.fetch = oldFetch; }
});

test('test push goes only to the caller own devices and is rate limited', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV();
  kv.values.set('user:alice', JSON.stringify([token]));
  kv.values.set('user:bob', JSON.stringify([token + 'bob']));
  const sent = [];
  globalThis.fetch = fakeGoogle(sent);
  try {
    const env = serviceEnv(kv);
    const first = await (await __test.handle(makeRequest('/test', {}), env)).json();
    assert.deepEqual([first.delivered, first.devices], [1, 1]);
    assert.equal(sent[0].message.token, token);
    for (let i = 1; i < 6; i++) await __test.handle(makeRequest('/test', {}), env);
    assert.equal((await __test.handle(makeRequest('/test', {}), env)).status, 429);
  } finally { globalThis.fetch = oldFetch; }
});

test('rate limits use the Durable Object when it answers', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV();
  const scopes = [];
  const env = { ...envWith(kv), CHALLENGES: { idFromName: name => name, get: () => ({ async fetch(url, init) {
    const body = JSON.parse(init.body);
    scopes.push([new URL(url).pathname, body.ownerUid, body.scope]);
    return Response.json({ ok: false });
  } }) } };
  globalThis.fetch = fakeGoogle([], { '/documents/fr/': friends });
  try {
    assert.equal((await __test.handle(makeRequest('/message', { toUid: 'bob' }), env)).status, 429);
    assert.deepEqual(scopes, [['/rate', 'alice', 'message']]);
    assert.equal([...kv.values.keys()].some(key => key.startsWith('rate:')), false);
  } finally { globalThis.fetch = oldFetch; }
});

test('helpers reject malformed account ids and FCM tokens', () => {
  assert.equal(__test.validUid('alice_123'), true);
  assert.equal(__test.validUid('../alice'), false);
  assert.equal(__test.validToken(token), true);
  assert.equal(__test.validToken('short'), false);
});

test('ChallengeHub rate counter is atomic per scope and resets after an hour', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { ChallengeHub } = await import('./worker.mjs');
  const db = new DatabaseSync(':memory:');
  const kvStore = new Map();
  const ctx = { storage: {
    sql: { exec: (query, ...args) => { const stmt = db.prepare(query); const rows = /^\s*SELECT/i.test(query) ? stmt.all(...args) : (stmt.run(...args), []); return { toArray: () => rows }; } },
    get: async key => kvStore.get(key), put: async (key, value) => { kvStore.set(key, value); },
  } };
  const hub = new ChallengeHub(ctx);
  const call = body => hub.fetch(new Request('https://challenge.internal/rate', { method: 'POST', body: JSON.stringify({ ownerUid: 'alice', actorUid: 'alice', limit: 3, ...body }) })).then(r => r.json());
  const results = [];
  for (let i = 0; i < 4; i++) results.push((await call({ scope: 'message' })).ok);
  assert.deepEqual(results, [true, true, true, false]);
  assert.equal((await call({ scope: 'challenge' })).ok, true);
  db.prepare('UPDATE rates SET start = start - 3600000 WHERE scope = ?').run('message');
  assert.equal((await call({ scope: 'message' })).ok, true);
  assert.equal((await call({ scope: 'message', actorUid: 'mallory' })).error, 'invalid_rate');
});

test('a message push carries text and photo to friends, and data only to rich tokens', async () => {
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV(), sent = [];
  const plain = 'p'.repeat(40), rich = 'r'.repeat(40);
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  const env = { ...envWith(kv), FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'x@y.z', private_key: privateKey, project_id: 'brutalchess' }) };
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('identitytoolkit')) return Response.json({ users: [{ localId: JSON.parse(options.body).idToken.replace('id-token-for-user-', '') }] });
    if (target.includes('/documents/fr/')) return Response.json({ fields: { m: { arrayValue: { values: [{ stringValue: 'alice' }, { stringValue: 'bob' }] } } } });
    if (target.includes('/documents/profiles/')) return Response.json({ fields: { n: { stringValue: 'Alice' } } });
    if (target.includes('oauth2')) return Response.json({ access_token: 'test-access-token', expires_in: 3600 });
    if (target.includes('fcm.googleapis.com')) { sent.push(JSON.parse(options.body).message); return Response.json({}); }
    throw new Error('unexpected URL ' + target);
  };
  try {
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(9000, 7)]).toString('base64');
    assert.equal((await __test.handle(makeRequest('/photo', { data: jpeg }), env)).status, 200);
    assert.equal((await __test.handle(makeRequest('/photo', { data: Buffer.from('<svg onload=alert(1)>'.repeat(9)).toString('base64') }), env)).status, 400);
    assert.equal((await __test.handle(makeRequest('/register', { token: 'x'.repeat(9000) }), env)).status, 413);
    await __test.handle(makeRequest('/register', { token: plain }, 'bob'), env);
    await __test.handle(makeRequest('/register', { token: rich }, 'bob'), env);
    await __test.handle(makeRequest('/register', { token: rich, rich: 1 }, 'bob'), env);
    assert.deepEqual(JSON.parse(kv.values.get('user:bob')), [plain, 'rich ' + rich]);
    const response = await __test.handle(makeRequest('/message', { toUid: 'bob', text: 'Oi!\n Bora   jogar?\u202e' }), env);
    assert.equal((await response.json()).delivered, 2);
    const a = sent.find(item => item.token === plain), b = sent.find(item => item.token === rich);
    assert.deepEqual(a.notification, { title: 'Alice', body: 'Oi! Bora jogar?' });
    assert.equal(a.android.notification.visibility, 'PRIVATE');
    assert.equal(a.android.notification.image, a.data.photo);
    assert.equal(b.notification, undefined);
    assert.equal(b.android.notification, undefined);
    assert.equal(b.data.rich, '1');
    assert.equal(b.data.title, 'Alice');
    assert.equal(b.data.body, 'Oi! Bora jogar?');
    const path = new URL(b.data.photo).pathname;
    const photo = await __test.handle(new Request('https://push.test' + path), env);
    assert.equal(photo.status, 200);
    assert.equal(photo.headers.get('content-type'), 'image/jpeg');
    assert.equal((await photo.arrayBuffer()).byteLength, 9004);
    assert.equal((await __test.handle(new Request('https://push.test' + path.slice(0, -2) + '00'), env)).status, 404);
    await __test.handle(makeRequest('/photo', { data: '' }), env);
    assert.equal((await __test.handle(new Request('https://push.test' + path), env)).status, 404);
    // Internal markers never become notification text.
    sent.length = 0;
    await __test.handle(makeRequest('/message', { toUid: 'bob', text: '!bc-challenge:1' }), env);
    assert.equal(sent[0].data.body || sent[0].notification.body, 'Mandou uma mensagem para você.');
    // Unregistering removes the rich entry too.
    await __test.handle(makeRequest('/unregister', { token: rich }, 'bob'), env);
    assert.deepEqual(JSON.parse(kv.values.get('user:bob')), [plain]);
  } finally { globalThis.fetch = oldFetch; }
});

test('a message is marked delivered only when the friend device confirms it', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { ChallengeHub } = await import('./worker.mjs');
  const hubs = new Map();
  const CHALLENGES = { idFromName: name => name, get: name => {
    if (!hubs.has(name)) {
      const db = new DatabaseSync(':memory:'), store = new Map();
      const hub = new ChallengeHub({ storage: {
        sql: { exec: (query, ...args) => { const stmt = db.prepare(query); const rows = /^\s*SELECT/i.test(query) ? stmt.all(...args) : (stmt.run(...args), []); return { toArray: () => rows }; } },
        get: async key => store.get(key), put: async (key, value) => { store.set(key, value); },
      } });
      hubs.set(name, { fetch: (url, init) => hub.fetch(new Request(url, init)) });
    }
    return hubs.get(name);
  } };
  const oldFetch = globalThis.fetch;
  const kv = new FakeKV(), sent = [];
  const plain = 'p'.repeat(40), rich = 'r'.repeat(40);
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  const env = { ...envWith(kv), CHALLENGES, FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'x@y.z', private_key: privateKey, project_id: 'brutalchess' }) };
  let friends = ['alice', 'bob'];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('identitytoolkit')) return Response.json({ users: [{ localId: JSON.parse(options.body).idToken.replace('id-token-for-user-', '') }] });
    if (target.includes('/documents/fr/')) return Response.json({ fields: { m: { arrayValue: { values: friends.map(stringValue => ({ stringValue })) } } } });
    if (target.includes('/documents/profiles/')) return Response.json({ fields: { n: { stringValue: 'Alice' } } });
    if (target.includes('oauth2')) return Response.json({ access_token: 'test-access-token', expires_in: 3600 });
    if (target.includes('fcm.googleapis.com')) { sent.push(JSON.parse(options.body).message); return Response.json({}); }
    throw new Error('unexpected URL ' + target);
  };
  const delivered = async () => (await (await __test.handle(makeRequest('/delivered', { toUid: 'bob' }), env)).json()).t;
  const load = address => __test.handle(new Request(address), env);
  try {
    await __test.handle(makeRequest('/register', { token: plain }, 'bob'), env);
    await __test.handle(makeRequest('/register', { token: rich, rich: 1 }, 'bob'), env);
    const t = Date.now() - 5000;
    await __test.handle(makeRequest('/message', { toUid: 'bob', text: 'oi', t }), env);
    const a = sent.find(item => item.token === plain), b = sent.find(item => item.token === rich);
    // Accepted by Google is not delivered: nothing changes until a device loads the address.
    assert.equal(await delivered(), 0);
    // Works without a profile photo, for the APK that draws the notice, the older one and the site.
    assert.equal(b.data.photo, a.data.receipt);
    assert.equal(a.android.notification.image, a.data.receipt);
    assert.equal(a.data.photo, undefined);
    assert.match(a.data.receipt, /^https:\/\/brutalchess-push\.rutal-hess-repo\.workers\.dev\/photo\/[A-Za-z0-9_-]{1,128}\/[a-f0-9]{24}\?r=[A-Za-z0-9_.-]{1,200}$/);
    // Forged time or recipient is ignored.
    await load(b.data.photo.replace(String(t), String(t + 1000)));
    await load(b.data.photo.replace('bob.', 'eve.'));
    assert.equal(await delivered(), 0);
    assert.equal((await load(b.data.photo)).status, 404);
    assert.equal(await delivered(), t);
    // App open: the recipient confirms by itself, never goes back in time, and only friends can.
    assert.equal((await __test.handle(makeRequest('/received', { fromUid: 'alice', t: t + 2000 }, 'bob'), env)).status, 200);
    await __test.handle(makeRequest('/received', { fromUid: 'alice', t: t + 1000 }, 'bob'), env);
    assert.equal(await delivered(), t + 2000);
    friends = ['alice', 'carol'];
    assert.equal((await __test.handle(makeRequest('/received', { fromUid: 'alice', t: t + 3000 }, 'bob'), env)).status, 403);
    assert.equal((await __test.handle(makeRequest('/received', { fromUid: 'alice', t: 'x' }, 'bob'), env)).status, 400);
    friends = ['alice', 'bob'];
    // With a photo the same address serves the picture and confirms.
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(900, 7)]).toString('base64');
    await __test.handle(makeRequest('/photo', { data: jpeg }), env);
    sent.length = 0;
    await __test.handle(makeRequest('/message', { toUid: 'bob', text: 'oi', t: t + 4000 }), env);
    assert.equal((await load(sent.find(item => item.token === rich).data.photo)).status, 200);
    assert.equal(await delivered(), t + 4000);
    assert.match(sent.find(item => item.token === plain).data.photo, /\/[a-f0-9]{24}$/);
  } finally { globalThis.fetch = oldFetch; }
});
