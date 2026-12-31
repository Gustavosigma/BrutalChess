/* As quatro casas do Início: treino, modo do dia, última partida (ou as aulas, para quem ainda não jogou) e missões.
   Uso: NODE_PATH=$(npm root -g) node tests/inicio/ultima.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const PGN='1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',D=new Date().toISOString().slice(0,10);
(async()=>{const b=await chromium.launch(),erros=[];
 const caso=async([rot,w,h,n])=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});
  await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(([n,pgn,d])=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',botHist:Array.from({length:n},()=>({b:'lia',r:'l',d,n:4,c:'b',pgn}))})},[n,PGN,D]);
  const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));const ev=x=>p.evaluate(x=>window.__ev(x),x),casa=k=>`#hzList [data-hz=${k}]`;
  const abre=async()=>{await p.goto(BASE+'/#inicio');await p.waitForSelector(casa('treino')+' img[src]',{timeout:30000});await p.waitForTimeout(1200)};
  await abre();const L=await p.evaluate(()=>[...document.querySelectorAll('#hzList button')].map(b=>{const r=b.getBoundingClientRect(),t=b.querySelector('b').getBoundingClientRect(),f=b.querySelector('.cs-f').getBoundingClientRect(),s=b.querySelector('small').getBoundingClientRect();return{k:b.dataset.hz,cabe:t.right<=r.right+1&&f.right<=r.right+1&&f.bottom<=r.bottom+1&&s.right<=r.right+1&&s.bottom<=f.bottom,base:r.bottom}}));
  ok(rot+' quatro casas, sem corte',L.map(x=>x.k).join()===(n?'treino,modo,jogo,miss':'treino,modo,aulas,miss')&&L.every(x=>x.cabe),JSON.stringify(L));
  ok(rot+' tudo na primeira tela, sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)&&L.every(x=>x.base<=(m?h-60:h)),JSON.stringify(L));
  ok(rot+' nenhum gráfico nem tabuleiro à vista',await p.evaluate(()=>![...document.querySelectorAll('#v-inicio canvas,#v-inicio .bd')].some(e=>e.offsetParent)));
  /* todos os modos cabem na casa */
  const ruim=await ev(`(()=>{const R=[],b=$('#hzList [data-hz=modo]'),t=b.querySelector('b'),s=t.textContent;for(const k of VAR.ORD){t.textContent=VAR.M[k].n;const r=b.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(t);const z=q.getBoundingClientRect(),f=b.querySelector('.cs-f').getBoundingClientRect();if(z.right>r.right-6||b.querySelector('small').getBoundingClientRect().bottom>f.top+f.height*.3)R.push(VAR.M[k].n)}t.textContent=s;return R})()`);ok(rot+' nome de todos os modos cabe',!ruim.length,ruim.join(', '));
  await p.click(casa('miss'));await p.waitForTimeout(500);ok(rot+' Missões abre a folha de hoje',await p.isVisible('#hxToday')&&await p.isVisible('#wkS'));await p.click('[data-hz-close]');await p.waitForTimeout(400);
  if(n){ok(rot+' casa traz o adversário e o resultado',/LIA/i.test(await p.innerText(casa('jogo')))&&/Derrota, hoje/.test(await p.innerText(casa('jogo'))),await p.innerText(casa('jogo')));await p.click(casa('jogo'));await p.waitForTimeout(900);ok(rot+' abre a análise dela',await p.evaluate(()=>location.hash==='#analise'));
   await abre();await p.evaluate(()=>{location.hash='jogar'});await p.waitForTimeout(500);await ev("(()=>{S.botHist.unshift({b:'nina',r:'w',d:today(),n:4,c:'w',pgn:S.botHist[0].pgn});0})()");await p.evaluate(()=>{location.hash='inicio'});await p.waitForTimeout(900);ok(rot+' partida nova troca a casa ao voltar',/NINA[^]*Vitória/i.test(await p.innerText(casa('jogo'))),await p.innerText(casa('jogo')));
   await p.click('#hmCta [data-jogar]');await p.waitForTimeout(900);ok(rot+' Jogar começa a partida',await ev("curView==='jogar'&&!!PL.c&&!PL.over"))}
  else{await p.click(casa('aulas'));await p.waitForTimeout(700);ok(rot+' Aulas abre a trilha',await p.evaluate(()=>location.hash==='#aberturas'))}
  await c.close()};
 await Promise.all([['celular',360,711,1],['celular alto',412,823,0],['PC',1366,640,1],['PC largo',1920,980,4]].map(a=>caso(a).catch(e=>ok(a[0]+' cenário',false,String(e).slice(0,300)))));
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
