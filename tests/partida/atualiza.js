/* Uma atualização chega no meio da partida: o resultado e a revisão ficam na tela; o app só recarrega no Início.
   Uso: NODE_PATH=$(npm root -g) node tests/partida/atualiza.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
(async()=>{const b=await chromium.launch();const caso=async(acao)=>{const c=await b.newContext({viewport:{width:360,height:711},hasTouch:true,isMobile:true,serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36'});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G'})});const p=await c.newPage();let cargas=0;p.on('load',()=>cargas++);const ev=x=>p.evaluate(x=>window.__ev(x),x),t=n=>p.waitForTimeout(n);
 await p.goto(BASE+'/#jogar');await t(2500);await ev("botPick=()=>new Promise(()=>{});startGame(false,null,'lia','w');for(const m of 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' '))PL.c.move(m);bPlay.set(PL.c.fen());PL.thinking=false;plUpdate();bcReloadSafe();0");
 await t(400);await ev('gameOver();0');await acao(p,t,()=>cargas);await c.close()};
 await Promise.all([caso(async(p,t,n)=>{await t(10000);ok('resultado continua na tela',n()===1&&await p.evaluate(()=>!!document.querySelector('.modal.gom #goAn')),n()+' cargas');
  const h=await p.evaluate(()=>document.querySelector('.modal.gom').offsetHeight);ok('janela compacta na vitória',h<=300,h+' px');
  await p.evaluate(()=>{document.querySelector('.modal.gom [data-close]').click();location.hash='inicio'});await t(3000);ok('atualiza ao voltar ao Início',n()===2,n()+' cargas')}),
 caso(async(p,t,n)=>{await t(3000);await p.click('.modal.gom #goAn');await t(15000);ok('revisão continua na tela',n()===1&&await p.evaluate(()=>location.hash==='#analise'&&!!document.querySelector('.avs,#anRun:not([hidden])')),n()+' cargas')})]);
 await b.close();process.exit(falhas?1:0)})();
