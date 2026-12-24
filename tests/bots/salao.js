/* Escolher o adversário: salão no PC, página no celular, sugestões, busca, placar e começo da partida.
   Uso: NODE_PATH=$(npm root -g) node tests/bots/salao.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const dia=n=>Date.now()-n*864e5;
const COM={acct:1,tour:1,name:'G',cr:1015,crh:[900,960,1015],bot:{w:2,l:2,d:0},botHist:[{b:'duda',r:'l',t:dia(0.2)},{b:'lia',r:'w',t:dia(2)},{b:'lia',r:'l',t:dia(3)},{b:'nina',r:'w',t:dia(4)}],beat:{lia:1,nina:1}};
(async()=>{const b=await chromium.launch(),erros=[];
 const caso=async(rot,w,h,seed,f)=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(e=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify(e)},seed);const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));
  const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&r.nodeType?null:r},x),ate=async(x,ms=15000)=>{for(const t=Date.now();Date.now()-t<ms;await p.waitForTimeout(80))if(await ev(x).catch(()=>0))return true;throw Error(rot+' não chegou em '+x)};
  const vis=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1},q);
  await p.goto(BASE+'/#jogar');await ate("!!document.querySelector('#botList .bvi')");await p.waitForTimeout(900);try{await f({p,ev,ate,vis,m})}catch(e){ok(rot+' sem travar',false,e.message.split('\n')[0])}
  ok(rot+' sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await c.close()};
 const comum=rot=>async({p,ev,ate,vis,m})=>{
  const GO=m?'#mCtaGo':'#startBot',v=await ev('muxVoce().map(x=>x.b.id+"|"+x.t)');ok(rot+' primeira sugestão é a revanche',/^duda\|/.test(v[0])&&new Set(v.map(x=>x.split('|')[0])).size===v.length,v.join());
  ok(rot+' botão de começar à vista',await vis(GO));
  if(!m){ok(rot+' salão no lugar do tabuleiro',await vis('#botSala')&&!await vis('#bPlay'));const r=await p.evaluate(()=>{const l=document.querySelector('#botList');l.scrollTop=700;return l.scrollTop});ok(rot+' lista rola sozinha',r>300,r);await p.waitForTimeout(300);
   ok(rot+' aba acompanha a rolagem',await p.evaluate(()=>{const x=document.querySelector('.bs-bar [aria-current=true]');return !!x&&x.dataset.go!=='voce'}));await p.evaluate(()=>{document.querySelector('#botList').scrollTop=0})}
  await ev("muxPick('lia')");await ate("document.querySelector('#botStage .bh').dataset.id==='lia'");ok(rot+' placar contra o bot',/1 x 1/.test(await p.innerText('#botStage .bh-f')),await p.innerText('#botStage .bh-f'));
  await p.click(m?'#botStage .bh-q':'#botSala .sala-q');await p.fill('#muxSearch','kenji');await p.waitForTimeout(350);ok(rot+' busca acha pelo nome',await p.evaluate(()=>{const L=[...document.querySelectorAll('#botList .bpk.bt')].filter(x=>x.offsetParent);return L.length===1&&L[0].dataset.b==='kenji'}));
  await p.click(m?'#botStage .bh-q':'#botSala .sala-q');await p.waitForTimeout(350);ok(rot+' busca fecha e a lista volta',await p.evaluate(()=>document.querySelectorAll('#botList .bpk.bt').length>40));
  await p.click('#botList .bvi');await p.waitForTimeout(500);ok(rot+' sugestão escolhe o bot',await ev("PL.bot==='duda'"));
  await p.click(GO);await ate("!!(PL.c&&PL.live)||!!(PL.c&&document.querySelector('#playSetup').hidden)");await p.waitForTimeout(3200);
  ok(rot+' partida abre com o tabuleiro',await p.evaluate(()=>{const t=document.querySelector('#bPlay').getBoundingClientRect();return t.width>250&&t.left>=-1&&t.right<=innerWidth+1&&t.bottom<=innerHeight+1}));
  ok(rot+' salão some na partida',await p.evaluate(()=>{const s=document.querySelector('#botSala');return !s||!s.offsetParent}))};
 await Promise.all([caso('celular',360,740,COM,comum('celular')),caso('PC',1366,640,COM,comum('PC')),
  caso('primeira vez',360,740,{acct:1,tour:1,name:'G'},async({p,ev})=>{const v=await ev('muxVoce().map(x=>x.t)');ok('primeira vez sem prometer nível que não foi medido',!v.some(x=>/seu nível|degrau|ritmo|Revanche/.test(x)),v.join());ok('primeira vez avisa que é a primeira partida',/Primeira vez/.test(await p.innerText('#botStage .bh-f')))}),
  caso('virar',1366,640,COM,async({p})=>{const onde=()=>p.evaluate(()=>document.querySelector('#botList').parentElement.id||document.querySelector('#botList').parentElement.className);const a=await onde();await p.setViewportSize({width:800,height:900});await p.waitForTimeout(400);const d=await onde();await p.setViewportSize({width:1366,height:640});await p.waitForTimeout(400);ok('lista muda de lugar ao mudar o tamanho da janela',a==='botSala'&&d!=='botSala'&&await onde()==='botSala',[a,d].join())})]);
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
