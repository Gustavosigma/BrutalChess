// O celular mostra a mesma conta do PC: mesma quantidade, partidas trazidas da nuvem sem motor, e o resumo nunca encolhe. Uso: NODE_PATH=$(npm root -g) node tests/analysis/nuvem-conta.js [url]
const {chromium}=require('playwright'),path=require('path');const url=process.argv[2]||'http://localhost:8080/',PORT=8793,API='http://localhost:'+PORT,NK='c3'.repeat(20);
const LN=['e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','e4 e5 Bc4 Nc6 d3 Nf6 Nf3 d6 O-O Be7 Nc3 O-O','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6'];
const jogo=i=>{let t='';LN[i].split(' ').forEach((s,k)=>t+=(k%2?'':k/2+1+'. ')+s+' ');return`[Event "Live"]\n[Site "Chess.com"]\n[Date "2026.12.0${i+1}"]\n[White "Fulano"]\n[Black "rival${i}"]\n[Result "1-0"]\n[WhiteElo "1200"]\n[BlackElo "1210"]\n[TimeControl "300"]\n[Link "https://www.chess.com/game/live/${i}"]\n\n${t}1-0`};
const J=n=>({json:n,headers:{'access-control-allow-origin':'*'}});
(async()=>{let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)))};
const M=await import(path.join(__dirname,'../../memoria/local.mjs')),env={DB:M.fakeD1()},srv=await M.serve(PORT,env),b=await chromium.launch();
const abre=async mob=>{const c=await b.newContext({viewport:mob?{width:360,height:711}:{width:1366,height:768},isMobile:mob,hasTouch:mob,serviceWorkers:'block',bypassCSP:true,...(mob?{userAgent:'Mozilla/5.0 (Linux; Android 14) Mobile'}:{})}),e=[];
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>{const u=r.request().url();if(!/api\.chess\.com/.test(u))return r.abort();if(/archives$/.test(u))return r.fulfill(J({archives:['https://api.chess.com/pub/player/fulano/games/2026/12']}));
  if(/2026\/12$/.test(u))return r.fulfill(J({games:[0,1,2].map(i=>({pgn:jogo(i),rules:'chess',end_time:Date.UTC(2026,11,i+1)/1e3,url:'g'+i}))}));return r.fulfill(J({username:'Fulano'}))});
 await c.route(/push-config\.js/,r=>r.fulfill({contentType:'text/javascript',body:`window.BC_PUSH_ENDPOINT='';window.BC_EVAL_ENDPOINT='${API}';window.BC_NUV_PASSO=50;`}));
 await c.addInitScript(()=>{localStorage.brutalchess2??=JSON.stringify({acct:1,tour:1,name:'Teste'})});const p=await c.newPage();p.on('pageerror',x=>e.push(x.message));await p.goto(url+'#analise');await p.waitForFunction(()=>window.__ev);await p.waitForTimeout(1500);
 const ev=x=>p.evaluate(x=>window.__ev(x),x);await ev(`void(S.nk='${NK}',CLD.id='u1',CLD.loaded=true,CLD.fs=1)`);await p.click('#anMode [data-m=prof]');return{c,p,e,ev}};
const K='chesscom:fulano',ate=async f=>{for(let i=0;i<100;i++){if(await f())return true;await new Promise(r=>setTimeout(r,200))}return false};
try{
 const A=await abre(false);await A.p.fill('#xUser','Fulano');await A.p.click('#xAuto');await A.p.waitForFunction(()=>document.querySelector('#xOut .xr-h'),null,{timeout:9e4});ok('PC analisa as 3',await A.ev(`S.xs['${K}'].n`)===3);
 await A.ev('void NUV.sobe()');ok('PC sobe as 3',await ate(()=>env.DB.raw.prepare("SELECT COUNT(*) n FROM partida WHERE c LIKE 'xr_:%'").get().n===3));
 const cheio=await A.ev(`JSON.stringify(S.xs['${K}'])`);
 ok('resumo menor e mais novo não apaga o maior',await A.p.evaluate(([x,K])=>{const m=__ev('mergeProg'),R=JSON.parse(x),a={xp:1,t:1,xs:{[K]:R}},b={xp:1,t:9,xs:{[K]:{...R,n:1,gids:R.gids.slice(0,1),at:R.at+9}}};return m(a,b).xs[K].n===3&&m(b,a).xs[K].n===3},[cheio,K]));
 /* o celular tinha gravado um resumo menor por cima: o PC refaz com o que já analisou */
 await A.ev(`void(S.xs['${K}'].n=1,S.xs['${K}'].gids.length=1,xConserta())`);ok('PC conserta o resumo encolhido',await A.ev(`S.xs['${K}'].n===3&&S.xs['${K}'].gids.length===3`));
 const P=await abre(true);await P.p.evaluate(([x,K])=>{__ev('S').xs={[K]:JSON.parse(x)};__ev('xAccs')();document.querySelector(`[data-xacc="${K}"]`).click()},[cheio,K]);
 ok('celular mostra as mesmas 3 partidas na lista',await ate(()=>P.ev("document.querySelectorAll('#xGames [data-hg]').length===3")),await P.ev("document.querySelectorAll('#xGames [data-hg]').length"));
 ok('sem ligar o motor',!await P.ev("[...POOL,...APOOL].some(x=>x.st==='on')"));ok('sem aviso sobrando e sem corte',await P.ev("document.querySelector('#xTraz').hidden&&document.documentElement.scrollWidth<=innerWidth"));
 const s=X=>X.ev("JSON.stringify(Object.values(XC).map(g=>g.gid+g.cls+JSON.stringify(g.cnt)+g.acc).sort())");ok('mesmos selos e precisão',await s(A)===await s(P));
 ok('pede ao menos o que já foi visto',await P.ev(`(S.xs['${K}'].n=540,xPede('${K}'))`)===540);
 ok('sem erros na página',!A.e.length&&!P.e.length,[A.e,P.e]);
}finally{await b.close();srv.closeAllConnections();srv.close()}process.exit(ruim?1:0)})().catch(e=>{console.error(e);process.exit(1)});
