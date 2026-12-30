/* Conferente da memória compartilhada: refaz as partidas em quarentena com o mesmo motor do app e só libera o que bater número por número.
   Uso: CONFERENTE=<segredo> node memoria/conferir.js <endereço do serviço> [quantas=20] [motores=núcleos-1]
   --fila só diz quantas esperam, sem abrir o motor (a rotina do GitHub usa antes de instalar o navegador).
   O segredo fica no Node; a página do motor nunca o vê. */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const [url, n = 20, engines = Math.max(1, Math.min(6, os.cpus().length - 1))] = process.argv.slice(2).filter(x => x !== '--fila'), key = process.env.CONFERENTE, root = path.join(__dirname, '..');
if (!url || !key) { console.error('Faltou o endereço ou a variável CONFERENTE.'); process.exit(2); }
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' };
const api = async (route, body) => {
  const r = await fetch(url.replace(/\/+$/, '') + route, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { authorization: `Bearer ${key}` } });
  if (!r.ok) throw Error(`${route.split('?')[0]}: ${r.status}`);
  return r.json();
};
/* mesma identificação de motor e esforço que o app usa (SHM.cfg), lida do código para não precisar abrir a página */
const appCfg = () => {
  const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8'), engine = /const SF18=\{[^}]*?\bC:["']([\w.-]+)["']/.exec(src), b = /EVBUD=\{sf18:\{fast:(\w+),deep:(\w+),crit:(\w+),alt:(\w+)\}/.exec(src);
  if (!engine || !b) throw Error('não achei a configuração do motor em app.js');
  const alt = /\bALTX=(\w+)/.exec(src);
  if (!alt) throw Error('não achei o esforço do Raio-X em app.js');
  /* revisão completa e Raio-X (NUV.pub) */
  return [[engine[1], ...b.slice(1).map(Number)].join(':'), ['xp1', engine[1], Number(b[1]), Number(alt[1])].join(':')];
};
(async () => {
  const [cfg, cfgX] = appCfg(), fila = async (c, k) => (await api(`/fila?c=${encodeURIComponent(c)}&n=${k}`)).fila;
  const filaR = await fila(cfg, n), filaX = await fila(cfgX, 50), fim = Date.now() + 40 * 6e4;
  if (process.argv.includes('--fila') || !filaR.length && !filaX.length) return console.log(`esperando=${filaR.length + filaX.length}`);
  const { chromium } = require('playwright');
  const site = http.createServer((req, res) => {
    const file = path.normalize(path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': type[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(done => site.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  let good = 0, bad = 0;
  try {
    const page = await (await browser.newContext({ serviceWorkers: 'block', bypassCSP: true })).newPage();
    await page.route(u => u.hostname !== 'localhost', r => r.abort()); // só o motor, sem internet
    await page.goto(`http://localhost:${site.address().port}/`);
    await page.waitForFunction(() => window.__ev);
    if (await page.evaluate(() => __ev('SHM').cfg() + ' ' + __ev('NUV').pub()) !== `${cfg} ${cfgX}`) throw Error('a configuração lida do código não bate com a do app');
    const julga = async (g, quem) => {
      const t = Date.now(), ok = await page.evaluate(async ([m, v, k, quem]) => {
        const engs = await __ev('apool')(k);
        if (!engs || !engs.length || engs[0].kind !== 'sf18') throw Error('motor completo indisponível');
        return __ev(quem).audit(m, v, engs);
      }, [g.m, g.v, +engines, quem]);
      await api('/veredito', { k: g.k, h: g.h, ok });
      ok ? good++ : bad++;
      console.log(`${ok ? 'conferida ' : 'DESCARTADA'} ${g.k.slice(0, 10)} em ${((Date.now() - t) / 1000).toFixed(0)} s`);
    };
    for (const g of filaR) await julga(g, 'SHM');
    /* Raio-X: poucos segundos por partida; segue até a fila acabar ou dar 40 min */
    for (let lista = filaX; lista.length && Date.now() < fim; lista = await fila(cfgX, 50))
      for (const g of lista) { if (Date.now() >= fim) break; await julga(g, 'NUV'); }
    console.log(`${good} conferidas, ${bad} descartadas.`);
  } finally { await browser.close(); site.close(); }
})().catch(e => { console.error('Conferência interrompida:', e.message); process.exit(1); });
