import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseGame, __test } from './worker.mjs';
import { fakeD1 } from './local.mjs';

const SITE = 'https://gustavosigma.github.io', KEY = 'x'.repeat(40);
const MOVES = 'MccsGVBx'.repeat(3); // 12 lances: a forma é conferida aqui, a legalidade no aparelho
const game = (score = 20, extra = []) => ['bc-eng-sf18-1:150000:350000:1200000:250000', MOVES,
  ...Array.from({ length: 13 }, (_, i) => `${i}|f|150000|18|Mc|c${score};McscGV`), ...extra].join('\n');
const setup = (more = {}) => {
  const env = { DB: fakeD1(), CONFERENTE: KEY, ...more }, waits = [];
  const call = async (path, o = {}) => {
    const response = await worker.fetch(new Request(`https://m.test${path}`, { ...o, headers: { origin: SITE, ...o.headers } }), env, { waitUntil: p => waits.push(p) });
    await Promise.all(waits.splice(0));
    return { status: response.status, body: await response.json(), headers: response.headers };
  };
  return { env, call, put: body => call('/g', { method: 'POST', body }), boss: (path, o = {}) => call(path, { ...o, headers: { authorization: `Bearer ${KEY}` } }) };
};
const keyOf = async text => { const [c, m] = text.split('\n'); return __test.sha(`${c}|${m}`); };

test('guarda em quarentena, entrega ao PC e esconde do celular até conferir', async () => {
  const { call, put, boss } = setup(), k = await keyOf(game());
  assert.deepEqual((await call(`/g/${k}`)).body, {});
  assert.equal((await put(game())).status, 201);
  const pc = await call(`/g/${k}`);
  assert.equal(pc.body.s, 0);
  assert.equal(pc.body.v, game().split('\n').slice(2).join('\n'));
  assert.equal(pc.headers.get('access-control-allow-origin'), SITE);
  assert.deepEqual((await call(`/g/${k}?ok=1`)).body, {});
  const { fila } = (await boss('/fila?c=bc-eng-sf18-1:150000:350000:1200000:250000')).body;
  assert.equal(fila.length, 1);
  assert.equal(fila[0].m, MOVES);
  assert.equal((await boss('/veredito', { method: 'POST', body: JSON.stringify({ k: fila[0].k, h: fila[0].h, ok: true }) })).status, 200);
  assert.equal((await call(`/g/${k}?ok=1`)).body.s, 1);
  assert.equal((await boss('/fila?c=bc-eng-sf18-1:150000:350000:1200000:250000')).body.fila.length, 0);
});

test('lote: entrega várias partidas num pedido e recusa formato errado', async () => {
  const { call, put } = setup(), other = game().replace('sf18-1', 'sf18-2'), a = await keyOf(game()), b = await keyOf(other), none = 'a'.repeat(64);
  await put(game()); await put(other);
  const lote = body => call('/lote', { method: 'POST', body });
  const { status, body, headers } = await lote([a, b, none].join('\n'));
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.r).sort(), [a, b].sort());
  assert.equal(body.r[a].s, 0);
  assert.equal(headers.get('access-control-allow-origin'), SITE);
  assert.equal((await lote('x')).status, 400);
  assert.equal((await lote(Array.from({ length: 61 }, (_, i) => i.toString(16).padStart(64, '0')).join('\n'))).status, 400);
});

test('resultado falso não expulsa o certo; o conferente apaga o falso', async () => {
  const { env, call, put, boss } = setup(), k = await keyOf(game());
  await put(game(900)); await put(game(20)); await put(game(20));
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) n FROM partida').get().n, 2);
  await put(game(1));
  assert.equal((await put(game(2))).status, 409);
  for (const row of (await boss('/fila?c=bc-eng-sf18-1:150000:350000:1200000:250000')).body.fila)
    await boss('/veredito', { method: 'POST', body: JSON.stringify({ k: row.k, h: row.h, ok: row.v.includes('c20;') }) });
  assert.match((await call(`/g/${k}`)).body.v, /c20;/);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) n FROM partida').get().n, 1);
});

test('duas versões certas: fica a mais completa', async () => {
  const { env, call, put, boss } = setup(), more = game(20, ['3|d|350000|20|Mc|c21;McscGV']), k = await keyOf(game());
  for (const body of [more, game()]) {
    await put(body);
    const h = await __test.sha(body.split('\n').slice(2).join('\n'));
    await boss('/veredito', { method: 'POST', body: JSON.stringify({ k, h, ok: true }) });
  }
  assert.match((await call(`/g/${k}`)).body.v, /\|d\|/);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) n FROM partida').get().n, 1);
});

test('formato: só passa lance e número', () => {
  assert.ok(parseGame(game()));
  assert.ok(parseGame(game(20, ['3|2|150000|18|Mc|c20;Mc|m-3;sc', '4|d|350000|9|wA.q|m1;wA.q'])));
  const bad = ['', 'x', game() + '\n<script>', game() + '\n[White "Fulano"]', game() + '\n3|f|150000|18|Mc|c1;Mc', game() + '\n99|d|350000|18|Mc|c1;Mc',
    game() + '\n3|z|350000|18|Mc|c1;Mc', game().replace('c20', 'c2e9'), game().split('\n').slice(0, -1).join('\n'), game().replace(MOVES, 'Mc'), game().replace('bc-eng', 'bc eng')];
  for (const text of bad) assert.equal(parseGame(text), null, text.slice(-40));
});

test('origem, segredo, tamanho e métodos', async () => {
  const { call, put } = setup();
  assert.equal((await call('/g/' + 'a'.repeat(64), { headers: { origin: 'https://outro.site' } })).status, 403);
  for (const headers of [{}, { authorization: 'Bearer ' + 'y'.repeat(40) }]) for (const path of ['/fila', '/veredito']) assert.equal((await call(path, { headers })).status, 401);
  assert.equal((await setup({ CONFERENTE: undefined }).boss('/fila')).status, 401);
  assert.equal((await put('a'.repeat(70000))).status, 413);
  assert.equal((await put('nada')).status, 400);
  assert.equal((await call('/g', { method: 'DELETE' })).status, 404);
});

test('limites: por endereço, por dia e tamanho do banco', async () => {
  const no = { limit: async () => ({ success: false }) }, slow = setup({ GRAVAR: no, LER: no });
  assert.equal((await slow.put(game())).status, 429);
  assert.equal((await slow.call('/g/' + 'a'.repeat(64))).status, 429);
  const full = setup(), day = Math.floor(Date.now() / 864e5);
  full.env.DB.raw.prepare('INSERT INTO dia VALUES (?, ?)').run(day, __test.MAX_PUTS_DAY);
  assert.equal((await full.put(game())).status, 429);
  const add = full.env.DB.raw.prepare("INSERT INTO partida (k, h, c, m, v, b, s, t) VALUES (?, 'h', 'c', 'm', 'v', ?, ?, ?)");
  for (let i = 0; i < 400; i++) add.run('k' + i, 1e6, i < 100 ? 1 : 0, i);
  await __test.sweep(full.env);
  const left = full.env.DB.raw.prepare('SELECT SUM(b) b, SUM(s) s, MIN(CASE WHEN s = 0 THEN t END) t FROM partida').get();
  assert.ok(left.b <= __test.MAX_BYTES * 0.9);
  assert.equal(left.s, 100, 'as conferidas ficam');
  assert.ok(left.t > 100, 'saem as mais antigas');
});

test('banco fora do ar responde 503', async () => {
  const { call } = setup({ DB: { prepare() { throw Error('fora'); } } });
  assert.equal((await call('/g/' + 'a'.repeat(64))).status, 503);
});
