'use strict';
process.env.SERVE_SITE = '1';
process.env.HOST = process.env.HOST || '0.0.0.0';
const os = require('node:os'), { start } = require('./index');
start().then(app => {
  const addresses = Object.values(os.networkInterfaces()).flat().filter(x => x && !x.internal && (x.family === 'IPv4' || x.family === 4));
  console.log('\nBrutalChess na rede Wi-Fi');
  for (const a of addresses) console.log('  Abra no celular: http://' + a.address + ':' + app.port + '/');
  console.log('Mantenha este computador ligado. Pressione Ctrl+C para encerrar.\n');
  const stop = () => app.stop().then(() => process.exit(0));
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}, e => { console.error('Não foi possível iniciar:', e.message); process.exitCode = 1; });
