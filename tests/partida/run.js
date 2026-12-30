/* Regressões da partida em tamanho de celular.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/partida/run.js
   BASE=http://localhost:8080 pode ser trocado por variável de ambiente. */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;
const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',serviceWorkers:'block'});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 const ev=x=>p.evaluate(x=>window.__ev(x),x),espera=ms=>p.waitForTimeout(ms);
 const toque=async sq=>{const q=await p.evaluate(sq=>{const r=document.querySelector('#bPlay').getBoundingClientRect(),f='abcdefgh'.indexOf(sq[0]),n=+sq[1],v=window.__ev('bPlay.flip');return[r.left+((v?7-f:f)+.5)*r.width/8,r.top+((v?n-1:8-n)+.5)*r.height/8]},sq);await p.touchscreen.tap(...q);await espera(90)};
 const lances=()=>ev("PL.c?PL.c.history().join(' '):''"),promo=()=>p.evaluate(()=>!document.querySelector('#bPlay .promo').hidden);
 await p.goto(BASE+'/#jogar');await espera(2500);

 for(const [casa,san] of [['g1','O-O'],['c1','O-O-O']]){
  await ev("PL.tc=0;botPick=async()=>{await sleep(900);return 'a7a6'};startGame(false,'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1','lia','w');playMove({from:'h2',to:'h3'})");
  await espera(150);await toque('e1');await toque(casa);await espera(2200);ok('pré-lance de roque '+san,(await lances()).split(' ').slice(2).includes(san),await lances())}

 await ev("startGame(false,'7k/P6p/8/8/8/8/8/K7 w - - 0 1','lia','w')");await espera(300);await toque('a7');await toque('a8');
 const abriu=await promo();await ev("startGame(false,null,'lia','w')");ok('escolha de promoção fecha ao começar outra partida',abriu&&!await promo());

 await ev("botPick=async()=>'e7e5';document.querySelector('#pHint').onclick();playMove({from:'e2',to:'e4'})");await espera(1500);
 await ev("document.querySelector('#pHint').onclick()");await espera(4000);ok('Dica funciona depois de jogar durante a busca',await ev('bPlay.arrows.length')===1);

 for(const [fen,res] of [['4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','1/2-1/2'],['4kr2/8/8/8/8/8/4P3/4K3 w - - 0 1','0-1']]){
  await ev(`PL.tc=60;PL.inc=0;botPick=()=>new Promise(()=>{});startGame(false,'${fen}','lia','w');PL.c.move(PL.c.moves()[0]);PL.c.move(PL.c.moves()[0]);PL.t.w=30`);await espera(400);
  const r=await ev('PL.lastGO&&PL.lastGO.res');ok('tempo esgotado '+res,r===res,r)}

 await ev("PL.net={kind:'p2p',opp:'Antigo',color:'w',tc:0,send(){},open:()=>false};startGame(true);PL.over=true;botPick=async()=>'e7e5';PL.tc=0;startGame(false,null,'lia','w');playMove({from:'e2',to:'e4'})");await espera(1800);
 ok('bot joga depois de uma partida online',await ev('!PL.net')&&await lances()==='e4 e5',await lances());

 await espera(400);await p.reload();await espera(3500);ok('partida contra bot volta ao recarregar',await lances()==='e4 e5',await lances());
 await ev("gameOver('resign')");await p.reload();await espera(2500);ok('partida terminada não volta',await lances()==='');
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));
 await b.close();process.exit(falhas?1:0)})();
