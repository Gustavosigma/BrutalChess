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
  let calls = 0;
  globalThis.fetch = async url => {
    calls++;
    if (String(url).includes('identitytoolkit')) return Response.json({ users: [{ localId: 'alice' }] });
    return new Response('', { status: 404 });
  };
  try {
    const response = await __test.handle(makeRequest('/challenge', { toUid: 'bob' }), envWith(new FakeKV()));
    assert.equal(response.status, 403);
    assert.equal(calls, 2);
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

test('helpers reject malformed account ids and FCM tokens', () => {
  assert.equal(__test.validUid('alice_123'), true);
  assert.equal(__test.validUid('../alice'), false);
  assert.equal(__test.validToken(token), true);
  assert.equal(__test.validToken('short'), false);
});
