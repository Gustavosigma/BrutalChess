/* Os selos da janela de resultado têm de ser os mesmos da Revisão: mesmo número por classificação, e brilhante na janela só se a Revisão também marcar.
   Uso: NODE_PATH=$(npm root -g) node tests/partida/selos.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const JOGOS=[['mate com brilhante','e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','mate','w'],
 ['erros e capivaradas','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 a3 Nxc2+ Kd1 Nxa1 Nxd5 Kd6 d4 Be7','resign','w'],
 ['dama entregue','e4 e5 Qh5 Nc6 Bc4 g6 Qxg6 fxg6 Nf3 Nf6 d3 Bg7','resign','w'],
 ['de pretas','f3 e5 g4 Nc6 Nc3 Qh4#','mate','b'],
 ['abertura calma','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6','resign','b'],
 ['no celular','e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','mate','w',1]];
(async()=>{const b=await chromium.launch();
 for(const [nome,mv,why,cor,m] of JOGOS){const c=await b.newContext({viewport:m?{width:360,height:711}:{width:1366,height:700},isMobile:!!m,hasTouch:!!m,serviceWorkers:'block',bypassCSP:true});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G'})});const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));const ev=x=>p.evaluate(x=>window.__ev(x),x);
  await p.goto(BASE+'/#jogar');await p.waitForTimeout(2000);await ev(`botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,null,'lia','${cor}');for(const m of '${mv}'.split(' '))PL.c.move(m);bPlay.set(PL.c.fen());PL.thinking=false;plUpdate();gameOver('${why}');0`);
  await p.waitForSelector('#gxChips[data-ok]',{timeout:120000});await p.waitForTimeout(3500);
  const jan=await p.evaluate(()=>[...document.querySelectorAll('#gxChips [data-k]')].map(e=>[e.dataset.k,+e.querySelector('b').textContent]));
  await p.click('#goAn');await p.waitForFunction(()=>window.__ev('!!(AN.data&&AN.data.done)'),null,{timeout:120000});
  const rev=await ev(`(()=>{const k={};AN.data.moves.forEach((m,i)=>{const c=AN.data.cls[i];if(c&&m.color==='${cor}')k[c]=(k[c]||0)+1});return k})()`);
  ok(nome+': números iguais aos da revisão',jan.length>0&&jan.every(([k,n])=>rev[k]===n),JSON.stringify(jan)+' x '+JSON.stringify(rev));
  ok(nome+': brilhante sempre à mostra quando existe',!rev.brilliant===!jan.some(x=>x[0]==='brilliant'),JSON.stringify(rev));
  ok(nome+': sem erros',!erros.length,erros[0]);await c.close()}
 await b.close();process.exit(falhas?1:0)})();
