// Raio-X no app Android com o app minimizado: primeiro a nuvem, depois o motor, com o aviso fixo ligado. Uso: NODE_PATH=$(npm root -g) node tests/analysis/segundo-plano.js [url]
const {chromium}=require('playwright'),path=require('path');const url=process.argv[2]||'http://localhost:8080/',PORT=8794,API='http://localhost:'+PORT,NK='c3'.repeat(20);
const LN=['e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','e4 e5 Bc4 Nc6 d3 Nf6 Nf3 d6 O-O Be7 Nc3 O-O','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6'];
const jogo=i=>{let t='';LN[i].split(' ').forEach((s,k)=>t+=(k%2?'':k/2+1+'. ')+s+' ');return`[Event "Live"]\n[Site "Chess.com"]\n[Date "2026.12.0${i+1}"]\n[White "Fulano"]\n[Black "rival${i}"]\n[Result "1-0"]\n[WhiteElo "1200"]\n[BlackElo "1210"]\n[TimeControl "300"]\n[Link "https://www.chess.com/game/live/${i}"]\n\n${t}1-0`};
const J=n=>({json:n,headers:{'access-control-allow-origin':'*'}});
(async()=>{let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)))};
const M=await import(path.join(__dirname,'../../memoria/local.mjs')),env={DB:M.fakeD1()},srv=await M.serve(PORT,env),b=await chromium.launch();
const abre=async(mob,cap,qtos=3)=>{const c=await b.newContext({viewport:mob?{width:360,height:711}:{width:1366,height:768},isMobile:mob,hasTouch:mob,serviceWorkers:'block',bypassCSP:true,...(mob?{userAgent:'Mozilla/5.0 (Linux; Android 14) Mobile'}:{})}),e=[];
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>{const u=r.request().url();if(!/api\.chess\.com/.test(u))return r.abort();if(/archives$/.test(u))return r.fulfill(J({archives:['https://api.chess.com/pub/player/fulano/games/2026/12']}));
  if(/2026\/12$/.test(u))return r.fulfill(J({games:[...Array(qtos).keys()].map(i=>({pgn:jogo(i),rules:'chess',end_time:Date.UTC(2026,11,i+1)/1e3,url:'g'+i}))}));return r.fulfill(J({username:'Fulano'}))});
 await c.route(/push-config\.js/,r=>r.fulfill({contentType:'text/javascript',body:`window.BC_PUSH_ENDPOINT='';window.BC_EVAL_ENDPOINT='${API}';window.BC_NUV_PASSO=50;`}));
 await c.addInitScript(()=>{localStorage.brutalchess2??=JSON.stringify({acct:1,tour:1,name:'Teste'})});await c.addInitScript(cap=>{window.__h=false;Object.defineProperty(document,'hidden',{get:()=>window.__h});Object.defineProperty(document,'visibilityState',{get:()=>window.__h?'hidden':'visible'});
  window.__esconde=v=>{window.__h=v;document.dispatchEvent(new Event('visibilitychange'))};if(!cap)return;const L=window.__nat=[],f=n=>async a=>{L.push([n,a]);if(cap==='falha'&&n==='startForegroundService')throw Error('negado');return{}};
  window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:n=>/ForegroundService|LocalNotifications/.test(n),Plugins:{ForegroundService:Object.fromEntries(['createNotificationChannel','startForegroundService','updateForegroundService','stopForegroundService','requestPermissions'].map(n=>[n,f(n)])),LocalNotifications:Object.fromEntries(['schedule','addListener','requestPermissions','removeDeliveredNotifications'].map(n=>[n,f(n)]))}}},cap);const p=await c.newPage();p.on('pageerror',x=>e.push(x.message));await p.goto(url+'#analise');await p.waitForFunction(()=>window.__ev);await p.waitForTimeout(1500);
 const ev=x=>p.evaluate(x=>window.__ev(x),x);await ev(`void(S.nk='${NK}',CLD.id='u1',CLD.loaded=true,CLD.fs=1)`);await p.click('#anMode [data-m=prof]');return{c,p,e,ev}};
const ate=async(f,n=100)=>{for(let i=0;i<n;i++){if(await f())return true;await new Promise(r=>setTimeout(r,200))}return false};
const vai=async X=>{await X.p.fill('#xUser','Fulano');await X.p.click('#xAuto')},pronto=X=>X.ev("!!document.querySelector('#xOut .xr-h')"),espera=ms=>new Promise(r=>setTimeout(r,ms));
/* quantas buscas o motor do celular já terminou: posições avaliadas guardadas na memória */
const buscas=X=>X.ev('EVC.size'),ligado=X=>ate(()=>X.ev("[...POOL,...APOOL].some(x=>x.st==='on')"),200);
try{
 const A=await abre(false,0,2);await vai(A);ok('PC analisa 2 partidas',await ate(()=>pronto(A),450));await A.ev('void NUV.sobe()');
 ok('as 2 estão na nuvem',await ate(()=>env.DB.raw.prepare("SELECT COUNT(DISTINCT k) n FROM partida WHERE c LIKE 'xr_:%'").get().n===2));await A.c.close();
 /* app com o aviso fixo: minimiza logo depois de pedir */
 const P=await abre(true,1);await vai(P);await ate(()=>P.ev('!!window.__xrRun||bcXFetching'));await P.p.evaluate(()=>__esconde(true));
 ok('termina com o app minimizado',await ate(()=>P.ev('!window.__xrRun&&!!S.xs&&!!S.xs["chesscom:fulano"]'),225));
 ok('2 vieram da nuvem e 1 do motor do celular',await P.ev('window.__xrNuv===2&&Object.values(XC).filter(g=>g.nv).length===2&&Object.values(XC).length===3'),await P.ev('[window.__xrNuv,Object.values(XC).map(g=>[g.nv,g.lv])]'));
 ok('resumo na ordem das datas',await P.ev(`S.xs['chesscom:fulano'].gids.map(g=>XC[g].d).join()===Object.values(XC).map(g=>g.d).sort().reverse().join()`));
 await ate(()=>P.ev("__nat.some(x=>x[0]==='stopForegroundService')"));const N=await P.ev('JSON.parse(JSON.stringify(__nat))'),t=N.filter(x=>/^(start|update)F/.test(x[0])).map(x=>x[1].title+'|'+x[1].body);
 ok('aviso fixo ligou, mostrou a nuvem e saiu',N.some(x=>x[0]==='startForegroundService')&&t.some(x=>/2 de 3 partidas prontas · 2 da nuvem/.test(x))&&N.some(x=>x[0]==='stopForegroundService'),t);
 ok('avisa que terminou',N.some(x=>x[0]==='schedule'&&x[1].notifications[0].id===8&&/3 partidas/.test(x[1].notifications[0].body)),N.filter(x=>x[0]==='schedule'));
 await P.p.evaluate(()=>__esconde(false));ok('ao voltar, o resultado está na tela',await pronto(P));ok('sem erros na página',!P.e.length,P.e);await P.c.close();
 /* sem o aviso fixo (navegador, ou o Android negou), o motor espera a volta */
 await Promise.all([['navegador',0],['serviço negado','falha']].map(async([nome,cap])=>{const Q=await abre(true,cap);await vai(Q);await ligado(Q);await ate(async()=>await buscas(Q)>1);await Q.p.evaluate(()=>__esconde(true));await espera(2500);const a=await buscas(Q);await espera(4000);const b2=await buscas(Q);
  ok(nome+': pausa escondido',a===b2&&await Q.ev('!!window.__xrRun'),[a,b2]);await Q.p.evaluate(()=>__esconde(false));ok(nome+': segue ao voltar',await ate(()=>pronto(Q),225));await Q.c.close()}));
}finally{await b.close();srv.closeAllConnections();srv.close()}process.exit(ruim?1:0)})().catch(e=>{console.error(e);process.exit(1)});
