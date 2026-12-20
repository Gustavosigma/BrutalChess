/* BrutalChess: cache offline + atualização em segundo plano */
const C='bc-v14';
/* perf: guarda os scripts na instalação; o Chrome compila e salva o code cache deles junto, então o app.js (1.8 MB) não é recompilado do zero a cada abertura */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch('./',{cache:'no-store'}).then(r=>r.text()).then(h=>{const L=[...h.matchAll(/<script src="((?:app|chess\.min)\.js\?v=[^"]+)"/g)].map(m=>m[1]);return caches.open(C).then(c=>c.addAll(L))}).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('bc-eng-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 /* motor Stockfish 18: o app guarda as partes em cache próprio (bc-eng-*); aqui não duplica */
 if(u.pathname.includes('/engine/'))return;
 if(r.mode==='navigate'||u.pathname.endsWith('index.html')||u.pathname.endsWith('/')){
  e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{const c=x.clone();caches.open(C).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(x=>{if(x&&x.ok){const c=x.clone();caches.open(C).then(h=>h.put(r,c))}return x}).catch(()=>hit);return hit||net}))});


