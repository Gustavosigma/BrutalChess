/* Resumo no fim da partida: só classificações que aconteceram, brilhante primeiro, resto por quantidade; curva e fala levam ao lance.
   Uso: NODE_PATH=$(npm root -g) node tests/partida/resumo.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const BR='e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',ER='e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 a3 Nxc2+ Kd1 Nxa1 Nxd5 Kd6 d4 Be7 dxe5+ Kc5 Be3+ Kxc4 b3+ Kb5 Nc3+ Ka6';
(async()=>{const b=await chromium.launch();const erros=[];const caso=async(w,h,mv,why,fn)=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G'})});const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));const ev=x=>p.evaluate(x=>window.__ev(x),x);
 await p.goto(BASE+'/#jogar');await p.waitForTimeout(2000);await ev(`botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,null,'lia','w');for(const m of '${mv}'.split(' '))PL.c.move(m);bPlay.set(PL.c.fen());PL.thinking=false;plUpdate();gameOver('${why}');0`);
 await p.waitForSelector('.modal.gom .gv[data-ok]',{timeout:60000});await p.waitForTimeout(2200);await fn(p,ev);await c.close()};
 const ks=p=>p.evaluate(()=>[...document.querySelectorAll('#gxChips [data-k]')].map(e=>[e.dataset.k,+e.querySelector('b').textContent]));
 await Promise.all([caso(360,711,BR,'mate',async(p,ev)=>{const k=await ks(p);ok('brilhante aparece primeiro',k[0]&&k[0][0]==='brilliant',JSON.stringify(k));ok('nenhuma classificação zerada',k.every(x=>x[1]>0),JSON.stringify(k));
   ok('resto em ordem de quantidade',k.slice(1).every((x,i,a)=>!i||a[i-1][1]>=x[1]),JSON.stringify(k));ok('fala cita o brilhante',/brilhante no 5º/.test(await p.innerText('#gxSay')));
   ok('soma confere com os lances',await ev("Object.values(VD.st.all.w).reduce((a,b)=>a+b,0)===7"));
   await p.click('.modal.gom [data-close]');await p.waitForTimeout(500);ok('faixa depois da partida mostra o brilhante',await p.evaluate(()=>/\d brilhantes?/.test(document.querySelector('#gmEnd .gv-e')?.textContent||'')&&!!document.querySelector('#gmStrip [data-pv="9"] .ic')))}),
  caso(1280,720,ER,'resign',async(p,ev)=>{const k=await ks(p);ok('sem brilhante quando não teve',!k.some(x=>x[0]==='brilliant'),JSON.stringify(k));const ply=await p.evaluate(()=>+document.querySelector('.modal.gom [data-gvp]').dataset.gvp);
   await p.click('.modal.gom [data-gvp]');await p.waitForTimeout(600);ok('tocar na fala abre a análise no lance',await p.evaluate(()=>location.hash)==='#analise'&&ply>0)})]);
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
