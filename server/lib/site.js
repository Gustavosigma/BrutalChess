'use strict';
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../..');
const files = new Set(['index.html','app.js','apkver.js','chess.min.js','manifest.json','avatars.json','news.json','sw.js','fenrir.png','fenrir_idle.webp','fenrir_idle_slow.webp','ob-hero.webp','thumb.png','an1.png','an2.png','stockfish.js','stockfish.wasm','stockfish.wasm.js','stockfish19.js','stockfish19.wasm','dev/lan-mode.js']);
const dirs = /^(av|boards|pieces|pz|music|sounds|voice)\//;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
function serveSite(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  let name; try { name = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html'; } catch { return false; }
  if (!files.has(name) && !dirs.test(name) && !/^dev\/(experience|learning-ui)\.(js|css)$/.test(name) && !/^dev\/lesson-art\/(maps\.js|(?:board|plate|piece)-(?:base|mates|tat|fin|peoes|foco)(?:-\d+)?\.webp|icons\/(?:[a-z_]+-ivory\.png|piece-(?:pawn|rook|knight|bishop|queen|king)\.webp)|cartoon\/[a-z-]+\.svg|tv\/lumi\.webp|path\/[wdg][KQRBNP]\.webp)$/.test(name) && !/^engine\/sf18-lite\/stockfish-18-lite-single\.(js|wasm)$/.test(name) && !/^engine\/sf18\/sf18\.(js|wasm\.[0-2])$/.test(name)) return false;
  const target = path.resolve(root, name);
  if (!target.startsWith(root + path.sep)) return false;
  if (name === 'index.html') {
    try {
      const html = fs.readFileSync(target, 'utf8').replace(/<script src="app\.js\?v=/, '<script src="dev/lan-mode.js"></script><script src="app.js?v=');
      res.writeHead(200, { ...securityHeaders, 'Content-Type': mime['.html'], 'Cache-Control':'no-store' }); return res.end(req.method === 'HEAD' ? undefined : html), true;
    } catch { return false; }
  }
  let st; try { st = fs.statSync(target); } catch { return false; }
  if (!st.isFile()) return false;
  res.writeHead(200, { ...securityHeaders, 'Content-Type':mime[path.extname(target).toLowerCase()] || 'application/octet-stream','Content-Length':st.size,'Cache-Control':'public, max-age=3600' });
  if (req.method === 'HEAD') res.end();
  else fs.createReadStream(target).on('error', () => res.destroy()).pipe(res);
  return true;
}
const securityHeaders = {
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Frame-Options':'DENY',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https:; script-src 'self' https://www.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com 'wasm-unsafe-eval' blob:; script-src-attr 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; media-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src 'self' https://accounts.google.com https://brutalchess.firebaseapp.com; worker-src 'self' blob:; manifest-src 'self'"
};
module.exports = { serveSite };
