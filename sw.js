/* BrutalChess: cache offline + atualização em segundo plano */
const C='bc-v18';
/* CacheStorage só deve guardar recursos públicos da interface. */
const ASSET=/\.(?:html|js|css|wasm|json|webp|png|jpe?g|svg|woff2?|ttf|mp3|ogg|ico|webmanifest)$/i;
const PRIVATE=/(?:^|\/)(?:api|jobs?|analysis|analyses|import)(?:\/|$)/i;
const cacheable=(r,u)=>!!r&&r.status===200&&!/\bno-store\b/i.test(r.headers.get('cache-control')||'')&&!PRIVATE.test(u.pathname);
const store=(request,response,url)=>{if(!cacheable(response,url))return Promise.resolve();return caches.open(C).then(cache=>cache.put(request,response.clone())).catch(()=>{})};
/* perf: guarda os scripts na instalação; o Chrome compila e salva o code cache deles junto, então o app.js (1.8 MB) não é recompilado do zero a cada abertura */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch('./',{cache:'no-store'}).then(r=>r.text()).then(h=>{const L=[...h.matchAll(/<script src="((?:app|chess\.min|push-config)\.js\?v=[^"]+|push\/client\.js\?v=[^"]+)"/g)].map(m=>m[1]);return caches.open(C).then(c=>c.addAll(L))}).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('bc-eng-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 /* motor Stockfish 18: o app guarda as partes em cache próprio (bc-eng-*); aqui não duplica */
 if(u.pathname.includes('/engine/'))return;
 if(r.mode==='navigate'||u.pathname.endsWith('index.html')||u.pathname.endsWith('/')){
  e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{void store(r,x,u);return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
 if(!ASSET.test(u.pathname)||PRIVATE.test(u.pathname))return;
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(x=>{void store(r,x,u);return x}).catch(()=>hit);return hit||net}))});


