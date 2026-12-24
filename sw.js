/* BrutalChess: cache offline + atualização em segundo plano */
const C='bc-v21';
/* CacheStorage só deve guardar recursos públicos da interface. */
const ASSET=/\.(?:html|js|css|wasm|json|webp|png|jpe?g|svg|woff2?|ttf|mp3|ogg|ico|webmanifest)$/i;
const PRIVATE=/(?:^|\/)(?:api|jobs?|analysis|analyses|import)(?:\/|$)/i;
const cacheable=(r,u)=>!!r&&r.status===200&&!/\bno-store\b/i.test(r.headers.get('cache-control')||'')&&!PRIVATE.test(u.pathname);
const store=(request,response,url)=>{if(!cacheable(response,url))return Promise.resolve();const copy=response.clone();return caches.open(C).then(async cache=>{
 /* arquivo com ?v= novo substitui as versões antigas dele */
 if(url.searchParams.has('v'))for(const k of await cache.keys()){const o=new URL(k.url);if(o.pathname===url.pathname&&o.search!==url.search)await cache.delete(k)}
 await cache.put(request,copy)}).catch(()=>{})};
/* perf: guarda os scripts na instalação; o Chrome compila e salva o code cache deles junto, então o app.js (1.8 MB) não é recompilado do zero a cada abertura */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch('./',{cache:'no-store'}).then(r=>r.text()).then(h=>{const L=[...h.matchAll(/<script src="((?:app|chess\.min|push-config)\.js\?v=[^"]+|push\/client\.js\?v=[^"]+)"/g)].map(m=>m[1]);return caches.open(C).then(c=>c.addAll(L))}).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('bc-eng-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 /* motor Stockfish 18: o app guarda as partes em cache próprio (bc-eng-*); aqui não duplica */
 if(u.pathname.includes('/engine/'))return;
 if(r.mode==='navigate'||u.pathname.endsWith('index.html')||u.pathname.endsWith('/')){
  e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{void store(r,x,u);return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
 if(!ASSET.test(u.pathname)||PRIVATE.test(u.pathname))return;
 e.respondWith(caches.match(r).then(hit=>{if(hit&&/^\?v=[0-9a-f]{8}$/.test(u.search))return hit;const net=fetch(r).then(x=>{void store(r,x,u);return x}).catch(()=>hit);return hit||net}))});
/* Web Push (FCM): avisos de amigos com o site fechado. O trecho da mensagem só chega para o amigo que a recebeu. */
const PHOTO=/^https:\/\/brutalchess-push\.rutal-hess-repo\.workers\.dev\/photo\/[A-Za-z0-9_-]{1,128}\/[a-f0-9]{24}$/;
/* confirma ao remetente que a mensagem chegou neste aparelho, mesmo com o site fechado */
const RECEIPT=/^https:\/\/brutalchess-push\.rutal-hess-repo\.workers\.dev\/photo\/[A-Za-z0-9_-]{1,128}\/[a-f0-9]{24}\?r=[A-Za-z0-9_.-]{1,200}$/;
const APP=new URL('./',self.registration.scope).href;
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(x){}const d=p.data||{},n=p.notification||{};
 if(!/^(message|challenge|accepted|request|test)$/.test(d.type||''))return;
 if(RECEIPT.test(d.receipt||''))e.waitUntil(fetch(d.receipt,{mode:'no-cors',credentials:'omit',cache:'no-store'}).catch(()=>{}));
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  /* com o app visível, ele mesmo mostra o aviso (sem duplicar) */
  const live=list.find(c=>c.visibilityState==='visible'&&c.url.startsWith(APP));if(live&&d.type!=='test'){live.postMessage({bcPush:d});return}
  return self.registration.showNotification(String(n.title||'BrutalChess').slice(0,80),{body:String(n.body||'').slice(0,260),icon:PHOTO.test(d.photo||'')?d.photo:APP+'fenrir.png',badge:APP+'av/ui/badge.png',tag:d.type+'-'+(d.fromUid||''),renotify:true,data:d})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},q=/^[A-Za-z0-9_-]{1,128}$/.test(d.fromUid||'')?'?bcFrom='+encodeURIComponent(d.fromUid)+'&bcType='+encodeURIComponent(d.type||'')+(/^[a-f0-9-]{36}$/.test(d.challengeId||'')?'&bcCh='+d.challengeId:''):'',url=APP+q+'#amigos';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const c=list.find(x=>x.url.startsWith(APP));if(c){c.postMessage({bcOpen:d});return c.focus()}return self.clients.openWindow(url)}))});


