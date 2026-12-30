/* "Sua última partida" no Início: aparece com partida salva, leva à revisão e à revanche, e o PC não fica com coluna vazia.
   Uso: NODE_PATH=$(npm root -g) node tests/inicio/ultima.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const PGN='1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',D=new Date().toISOString().slice(0,10);
(async()=>{const b=await chromium.launch(),erros=[];
 for(const [rot,w,h,n] of [['celular',360,740,1],['PC',1366,640,1],['PC 4 partidas',1920,980,4],['PC sem partida',1366,640,0]]){const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});
  await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(([n,pgn,d])=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',botHist:Array.from({length:n},()=>({b:'lia',r:'l',d,n:4,c:'b',pgn}))})},[n,PGN,D]);
  const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));await p.goto(BASE+'/#inicio');await p.waitForTimeout(2500);
  const q=await p.evaluate(()=>{const g=s=>{const e=document.querySelector(s);return e&&!e.hidden&&e.getBoundingClientRect()};const u=g('#ultS'),ms=g('#msS'),wk=g('#wkS'),ev=g('#evS'),sobra=[u,ev].filter(Boolean);
   return{u:!!u,larg:document.documentElement.scrollWidth<=innerWidth,msx:ms&&ms.x,wkx:wk&&wk.x,cruza:!!(u&&ms&&u.x<ms.right&&ms.x<u.right&&u.y<ms.bottom&&ms.y<u.bottom)}});
  ok(rot+' cartão '+(n?'aparece':'some'),q.u===!!n);ok(rot+' sem rolagem lateral',q.larg);ok(rot+' nada sobreposto',!q.cruza);
  if(!n&&!m&&q.msx!==false)ok(rot+' missões ocupam a coluna principal',Math.abs(q.msx-q.wkx)<2,q.msx+' '+q.wkx);
  if(n){await p.click('#ultS .ult-t [data-u=rev]');await p.waitForTimeout(800);ok(rot+' Revisar abre a análise',await p.evaluate(()=>location.hash==='#analise'));
   await p.goto(BASE+'/#inicio');await p.waitForTimeout(1500);await p.click('#ultS .ult-n');await p.waitForTimeout(800);ok(rot+' Revanche abre o jogo',await p.evaluate(()=>location.hash==='#jogar'))}
  await c.close()}
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
