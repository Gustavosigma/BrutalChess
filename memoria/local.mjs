/* D1 de mentira sobre o SQLite do Node, para testes e para rodar o serviço no computador: node memoria/local.mjs [porta] */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import worker from './worker.mjs';

export function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const prepare = sql => {
    let args = [];
    const all = () => db.prepare(sql).all(...args).map(row => ({ ...row }));
    return {
      bind(...values) { if (values.length > 100) throw Error('D1: no máximo 100 parâmetros'); args = values; return this; },
      async first() { return all()[0] ?? null; },
      async all() { return { results: all() }; },
      async run() { db.prepare(sql).run(...args); return { success: true }; },
    };
  };
  return { prepare, raw: db };
}

/* log recebe cada pedido (método, caminho, corpo): os testes conferem o que saiu do aparelho */
export function serve(port, env, log = () => {}) {
  const server = createServer(async (req, res) => {
    const parts = [];
    for await (const part of req) parts.push(part);
    const body = Buffer.concat(parts);
    log({ method: req.method, path: req.url, body: body.toString(), headers: req.headers });
    const headers = { ...req.headers };
    const web = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(headers.origin || '') ? headers.origin : null;
    if (web) headers.origin = 'https://gustavosigma.github.io'; // página local fazendo o papel do site
    const answer = await worker.fetch(new Request(`http://local${req.url}`, { method: req.method, headers, body: body.length ? body : undefined }), env, { waitUntil() {} });
    const out = Object.fromEntries(answer.headers);
    if (web && out['access-control-allow-origin']) out['access-control-allow-origin'] = web;
    res.writeHead(answer.status, out).end(Buffer.from(await answer.arrayBuffer()));
  });
  return new Promise(done => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 8787;
  await serve(port, { DB: fakeD1(), CONFERENTE: process.env.CONFERENTE });
  console.log(`Memória local em http://localhost:${port}`);
}
