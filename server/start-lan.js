'use strict';
const fs = require('node:fs'), path = require('node:path');
const { pipeline } = require('node:stream/promises'), { Readable } = require('node:stream');
const { spawnSync } = require('node:child_process');
async function main() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < 22 || (major === 22 && minor < 13)) throw Error('Use Node.js 22.13 ou superior.');
  if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Este iniciador é para Windows x64.');
  const bin = path.join(__dirname, 'bin'), exe = path.join(bin, 'stockfish.exe');
  if (!fs.existsSync(exe)) {
    fs.mkdirSync(bin, { recursive: true });
    const zip = path.join(bin, 'stockfish18.zip'), dir = path.join(bin, 'stockfish18');
    console.log('Baixando Stockfish 18 oficial para o computador...');
    const r = await fetch('https://github.com/official-stockfish/Stockfish/releases/download/sf_18/stockfish-windows-x86-64.zip');
    if (!r.ok || !r.body) throw Error('Não foi possível baixar o Stockfish.');
    await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(zip));
    fs.mkdirSync(dir, { recursive: true });
    const extract = spawnSync('tar.exe', ['-xf', zip, '-C', dir], { stdio: 'inherit' });
    if (extract.error || extract.status !== 0) throw Error('Não foi possível extrair o pacote do Stockfish.');
    const find = folder => {
      for (const e of fs.readdirSync(folder, { withFileTypes: true })) {
        const p = path.join(folder, e.name);
        if (e.isDirectory()) { const f = find(p); if (f) return f; }
        else if (/^stockfish.*\.exe$/i.test(e.name)) return p;
      }
    };
    const found = find(dir); if (!found) throw Error('Executável do Stockfish 18 não encontrado.');
    fs.copyFileSync(found, exe);
  }
  process.env.STOCKFISH_PATH = exe;
  require('./lan');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
