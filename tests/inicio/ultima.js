/* Aba "Partidas" e fita de partidas do Início: jogadas com partida salva, famosas sem nenhuma, revisão, revanche e arrastar a fita.
   Uso: NODE_PATH=$(npm root -g) node tests/inicio/ultima.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const PGN='1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',D=new Date().toISOString().slice(0,10);
(async()=>{const b=await chromium.launch(),erros=[];
 const caso=async([rot,w,h,n])=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});
  await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(([n,pgn,d])=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',botHist:Array.from({length:n},()=>({b:'lia',r:'l',d,n:4,c:'b',pgn}))})},[n,PGN,D]);
  const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));const ev=x=>p.evaluate(x=>window.__ev(x),x);
  const abre=async()=>{await p.goto(BASE+'/#inicio');await p.waitForSelector('#mzW canvas',{state:'attached',timeout:30000});await p.waitForSelector('#mzAbas [data-c=jogos]');await p.waitForTimeout(1200)};
  await abre();const aba=()=>p.click('#mzAbas [data-c=jogos]').then(()=>p.waitForTimeout(500));
  ok(rot+' aba '+(n?'Partidas':'Famosas'),(await p.innerText('#mzAbas [data-c=jogos]'))===(n?'Partidas':'Famosas'));
  ok(rot+' sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  ok(rot+' ficha marfim cobre a aba inteira',await p.evaluate(()=>{const f=document.querySelector('#mzAbas .mz-ch').getBoundingClientRect(),a=document.querySelector('#mzAbas [aria-selected=true]').getBoundingClientRect();return Math.abs(f.width-a.width)<2&&Math.abs(f.left-a.left)<2}));
  await p.evaluate(()=>document.querySelector('#mzW').scrollIntoView({block:'center'}));await p.waitForTimeout(150);const r=await p.locator('#mzW').boundingBox(),f0=await ev('TP.b.fen');
  if(m)await p.touchscreen.tap(r.x+r.width*.2,r.y+r.height/2);else{await p.mouse.move(r.x+r.width*.02,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width*(n===4?.2:.6),r.y+r.height/2,{steps:6});await p.mouse.up()}
  await p.waitForTimeout(500);ok(rot+' fita leva a partida ao tabuleiro',await ev("MZ.c==='jogos'&&MZ.k>0")&&await ev('TP.b.fen')!==f0);
  await aba();await p.click('#mzP [data-a=rev]');await p.waitForTimeout(900);ok(rot+(n?' Revisar':' Analisar')+' abre a análise',await p.evaluate(()=>location.hash==='#analise'));
  if(n){await abre();await aba();ok(rot+' derrota oferece revanche',(await p.innerText('#mzP [data-a=nova]'))==='Revanche');await p.click('#mzP [data-a=nova]');await p.waitForTimeout(900);ok(rot+' Revanche abre o jogo',await p.evaluate(()=>location.hash==='#jogar'))}
  if(n===4){await abre();await aba();await p.evaluate(()=>{location.hash='jogar'});await p.waitForTimeout(500);await ev("(()=>{S.botHist.unshift({b:'nina',r:'w',d:today(),n:4,c:'w',pgn:S.botHist[0].pgn});0})()");await p.evaluate(()=>{location.hash='inicio'});await p.waitForTimeout(900);ok(rot+' partida nova entra na fita ao voltar',/Vitória contra Nina/.test(await p.innerText('#mzP'))&&await ev('MZ.L.length===5'),await p.innerText('#mzP'))}
  await c.close()};
 await Promise.all([['celular',360,740,1],['PC',1366,640,1],['PC 4 partidas',1920,980,4],['PC sem partida',1366,640,0]].map(a=>caso(a).catch(e=>ok(a[0]+' cenário',false,String(e).slice(0,300)))));
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
