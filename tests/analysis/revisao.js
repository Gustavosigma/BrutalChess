/* Revisão da partida sem corte: ícones na mesma coluna com o nome ao lado, texto do treinador inteiro, tabuleiro e botões dentro da tela.
   Uso: NODE_PATH=$(npm root -g) node tests/analysis/revisao.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const PGN='[White "Teste"]\n[Black "Jade"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';
const TELAS=[[320,568],[360,640],[360,711],[430,870],[1366,640]];
(async()=>{const b=await chromium.launch();
 const abre=async(w,h)=>{const m=w<900,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block',bypassCSP:true});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
  const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(String(e)));p.ev=x=>p.evaluate(x=>window.__ev(x),x);await p.goto(BASE+'/#inicio');await p.waitForTimeout(1500);return p};
 const a=await abre(360,711);await a.ev(`AN.pending={pgn:${JSON.stringify(PGN)},you:'w',auto:true};location.hash='analise';1`);
 await a.waitForFunction(()=>window.__ev("!!(AN.data&&AN.data.done&&document.querySelector('#rvGo'))"),null,{timeout:80000});const dados=await a.ev('JSON.stringify(AN.data)');await a.context().close();
 await Promise.all(TELAS.map(async([w,h])=>{const p=await abre(w,h),n=w+'x'+h;
  await p.evaluate(d=>{location.hash='analise';window.__d=d},dados);await p.waitForTimeout(500);
  await p.ev("(()=>{AN.data=JSON.parse(window.__d);AN.you='w';AN.ply=0;$('#anRun').hidden=false;$('#anInput').hidden=true;$('#anRun').classList.remove('an-loading');anNames();anSummary();anShow();return 1})()");await p.waitForTimeout(1500);
  const s=await p.evaluate(()=>{const L=[...document.querySelectorAll('.avs-t .avs-r')].filter(e=>e.offsetParent);return{n:L.length,x:[...new Set(L.map(r=>{const i=r.querySelector('i').firstElementChild.getBoundingClientRect();return Math.round(i.x+i.width/2)}))],nome:L.every(r=>r.querySelector('span').textContent.trim()),larg:document.documentElement.scrollWidth-innerWidth}});
  ok(n+' resumo: ícones na mesma coluna',s.n>0&&s.x.length===1,JSON.stringify(s));ok(n+' resumo: toda linha tem nome',s.nome);ok(n+' resumo: sem rolagem lateral',s.larg<=0,s.larg);
  const ruim=[];for(const ply of [1,6,9,12]){await p.ev(`rvStart(${ply});1`);await p.waitForTimeout(700);
   const r=await p.evaluate(()=>{const R=[],V=e=>e&&e.offsetParent?e.getBoundingClientRect():null,dentro=(k,e)=>{const c=V(e);if(!c||c.left<-1||c.right>innerWidth+1||c.top<-1||c.bottom>innerHeight+1)R.push(k+' '+(c?[c.left,c.top,c.right,c.bottom].map(Math.round):'sumiu'))};
    dentro('tabuleiro',document.querySelector('#anRun .boardwrap'));dentro('próximo',[...document.querySelectorAll('#rvBar button')].filter(e=>e.offsetParent).pop());
    for(const e of document.querySelectorAll('#anCoach p,#anCoach b')){if(!e.offsetParent)continue;const c=getComputedStyle(e);if((c.overflow!=='visible')&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2)&&!/auto|scroll/.test(c.overflowY))R.push('texto cortado: '+e.textContent.slice(0,40))}
    return R});if(r.length)ruim.push(ply+': '+r.join('; '))}
  ok(n+' lances: nada cortado',!ruim.length,ruim.join(' | '));ok(n+' sem erros',!p.erros.length,p.erros[0]);await p.context().close()}));
 await b.close();process.exit(falhas?1:0)})();
