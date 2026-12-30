/* Regressões das telas depois da partida, em tamanho de celular e com a CPU 4x mais lenta.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/partida/fim.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
const LONGA='e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 c4 c6 cxb5 axb5 Nc3 Bb7 Bg5 b4 Nb1 h6 Bh4 c5 dxe5 Nxe4 Bxe7 Qxe7 exd6 Qf6 Nbd2 Nxd6 Nc4 Nxc4 Bxc4 Nb6 Ne5 Rae8 Bxf7+ Rxf7 Nxf7 Rxe1+ Qxe1 Kxf7 Qe3 Qg5 Qxg5 hxg5 b3 Ke6 a3 Kd6 axb4 cxb4 Ra5 Nd5';
const CURTA='e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#';
let falhas=0;
const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:690},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',serviceWorkers:'block'});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 const ev=x=>p.evaluate(x=>window.__ev(x),x),espera=ms=>p.waitForTimeout(ms);
 const clica=re=>p.evaluate(re=>{const r=new RegExp(re),b=[...document.querySelectorAll('button')].reverse().find(b=>b.offsetParent&&r.test(b.textContent.trim()));b&&b.click();return !!b},re);
 const partida=async(lances,cor='w')=>ev(`window.__bp=window.__bp||botPick;botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,null,'lia','${cor}');for(const m of ${JSON.stringify(lances.split(' '))})PL.c.move(m);bPlay.set(PL.c.fen());PL.thinking=false;plUpdate()`);
 await p.goto(BASE+'/#jogar');await espera(2500);
 const cdp=await c.newCDPSession(p),cpu=rate=>cdp.send('Emulation.setCPUThrottlingRate',{rate});
 await p.evaluate(()=>{window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(Math.round(e.duration)))).observe({entryTypes:['longtask']})});

 await cpu(4);await partida(LONGA);await espera(800);await p.evaluate(()=>{__lt=[]});
 await ev("gameOver('resign')");await espera(6000);
 const pior=Math.max(0,...await p.evaluate(()=>__lt));ok('resultado de partida longa não congela',pior<700,pior+' ms');


 await clica('^Revanche');await espera(900);
 ok('revanche começa limpa',await ev("!PL.over&&PL.c.history().length===0&&!document.querySelector('.modalbg')"));

 await cpu(1);await partida(CURTA,'b');await ev('gameOver()');await espera(3500);
 /* sem a análise adiantada, para ainda haver andamento na tela */await ev('PRE.tick=()=>{};PRE.stop();EVC.clear();EVDB.get=async()=>null');await clica('^Revisão da partida');await espera(250);
 let texto='';for(let i=0;i<60&&!await ev('!!(AN.data&&AN.data.done)');i++){texto+=await p.evaluate(()=>document.querySelector('#anRun').textContent.match(/Posições avaliadas \d+ de \d+/)?.[0]||'');await espera(150)}
 ok('revisão mostra o andamento',/avaliadas [1-9]/.test(texto));
 await espera(1200);ok('gráfico do resumo aparece',await p.evaluate(()=>!!document.querySelector('.avs-g svg')));
 await clica('^Revisar partida');await espera(600);await ev('AN.ply=6;anShow()');await espera(1500);
 const r=await p.evaluate(()=>{const e=document.querySelector('#anCoach .rvph'),n=[...document.querySelectorAll('#anRun button')].find(b=>b.offsetParent&&/Próximo/.test(b.textContent)),q=n.getBoundingClientRect(),h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{t:e&&e.innerText,livre:n.contains(h)}});
 ok('explicação do lance legível',/^Permite mate em 1/.test(r.t||''),r.t);ok('botão Próximo livre em tela pequena',r.livre);
 await ev("toast('Aviso','Mesmo texto','info');toast('Aviso','Mesmo texto','info');toast('Aviso','Mesmo texto','info')");
 ok('aviso repetido não se acumula',await p.evaluate(()=>(document.querySelector('#toasts').textContent.match(/Mesmo texto/g)||[]).length)===1);

 // botão Voltar com o resultado aberto
 await p.goto(BASE+'/#inicio');await espera(700);await p.evaluate(()=>{location.hash='jogar'});await espera(700);await partida(CURTA);await ev('gameOver()');await espera(3000);
 await p.goBack();await espera(700);const v1=await p.evaluate(()=>location.hash+document.querySelectorAll('.modalbg').length);await p.goBack();await espera(700);
 ok('Voltar fecha o resultado antes de trocar de tela',v1==='#jogar0'&&await p.evaluate(()=>location.hash)==='#inicio',v1);

 // celular deitado: tabuleiro inteiro e grande
 await p.evaluate(()=>{location.hash='jogar'});await partida('e4 e5');await p.setViewportSize({width:740,height:360});await espera(1200);
 const q=await p.evaluate(()=>{const r=document.querySelector('#bPlay').getBoundingClientRect();return{w:r.width,dentro:r.top>=0&&r.bottom<=innerHeight}});ok('tabuleiro com o celular deitado',q.w>240&&q.dentro,JSON.stringify(q));
 await p.setViewportSize({width:360,height:690});await espera(1000);ok('tabuleiro volta ao girar em pé',await p.evaluate(()=>document.querySelector('#bPlay').getBoundingClientRect().width)>300);

 // cancelar a revisão e jogar de novo com o motor livre
 await p.goto(BASE+'/#jogar');await p.reload();await espera(2500);await partida(LONGA);await ev("gameOver('resign')");await espera(3500);
 await clica('^Revisão da partida');await espera(1200);const cancelou=await clica('^Cancelar an');await espera(500);
 await p.evaluate(()=>{location.hash='jogar'});await espera(1000);
 await ev("botPick=window.__bp;PL.tc=0;startGame(false,null,'lia','w');playMove({from:'e2',to:'e4'})");await espera(4500);
 ok('bot responde depois de cancelar a revisão',cancelou&&await ev('PL.c.history().length')===2);
 const pgn=async t=>ev(`(()=>{const c=loadGame(${JSON.stringify(t)});return c.history().length+' '+(c.header().Result||'')+' '+(c._cut||'')})()`);
 let g=await pgn('1. e4 e5 2. Nf3 Nf6 3. Bc4 Be7 4. 0-0 0-0 1-0');ok('PGN com roque 0-0 é lido inteiro',g==='8 1-0 ',g);
 g=await pgn('1. f3 e5 2. g4 Qh4# 0-1');ok('PGN sem cabeçalho traz o resultado',g==='4 0-1 ',g);
 g=await pgn('1. e4 {a} e5 (1... c5 2. Nf3 (2. c3)) 2. Qxz9');ok('PGN com lance inválido avisa onde parou',/^2  ?Qxz9$/.test(g.trim()),g);
 await ev("S.games=[{id:'a',date:'01/12/2026',w:'Teste',b:'Lia',you:'w',acc:90,cnt:{brilliant:1,tricky:2},pgn:'1. e4 e5 1-0'}];S.cls={brilliant:1,tricky:2}");
 for(const [k,t] of [['brilliant','1 lance brilhante'],['tricky','2 armadilhas']]){const r=await ev(`(()=>{document.querySelectorAll('.modalbg').forEach(m=>m.remove());colList('${k}');return document.querySelector('.modalbg').innerText})()`);ok('lista de '+t,r.includes(t)&&!r.includes('undefined'),r.slice(0,120))}
 await ev("document.querySelectorAll('.modalbg').forEach(m=>m.remove());document.querySelector('#toasts').innerHTML='';for(let i=0;i<9;i++)toast('Conquista desbloqueada','Nome comprido '+i,'ach')");
 const av=await p.evaluate(()=>document.querySelector('#toasts').innerText);ok('várias conquistas juntas viram um aviso curto',av.includes('e mais')&&av.length<120,av);
 await ev("document.querySelectorAll('.modalbg').forEach(m=>m.remove());location.hash='jogar'");await espera(700);
 await ev("botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,'7k/8/5KQ1/8/8/8/8/8 w - - 0 1','lia','w');S.xp=need(9)-1;S.frz=0;playMove({from:'g6',to:'g7'})");await espera(4200);
 const jan=()=>p.evaluate(()=>[...document.querySelectorAll('.modalbg')].map(m=>/Você chegou ao nível/.test(m.innerText)?'nivel':/venceu/.test(m.innerText)?'fim':'?').join());
 const j1=await jan();await p.evaluate(()=>document.querySelector('.modalbg [data-close]').click());await espera(3200);const j2=await jan();
 ok('novo nível espera o resultado fechar',j1==='fim'&&j2==='nivel',j1+' depois '+j2);
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));
 await b.close();process.exit(falhas?1:0)})();
