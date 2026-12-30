/* Bots calmos: na partida só falam no começo, no que decide o jogo e no fim. Na escolha, o rosto acompanha a frase; tocar de novo não provoca reação.
   Uso: NODE_PATH=$(npm root -g) node tests/bots/calmo.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
/* conta trocas de rosto, balões e gestos do adversário */
const OLHO=`(()=>{const R=window.__r={rosto:0,fala:[],gesto:0,pontos:0};const A=Element.prototype.animate;Element.prototype.animate=function(){if(this.closest&&this.closest('.botface,.ac,.bt-p'))R.gesto++;return A.apply(this,arguments)};
 new MutationObserver(L=>{for(const m of L){if(m.type==='attributes'){if(m.target.classList.contains('botface')&&m.oldValue&&m.oldValue!==m.target.dataset.m)R.rosto++}else for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches('.bubble'))R.fala.push(n.textContent);if(n.matches('.typing'))R.pontos++;if(n.matches('.ac-x'))R.rosto++}}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-m'],attributeOldValue:true});return 1})()`;
(async()=>{const b=await chromium.launch(),erros=[];
 const caso=async(rot,w,h,f)=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',cr:1000,crh:[900,1000]})});const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));
  const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&r.nodeType?null:r},x),ate=async(x,ms=15000)=>{for(const t=Date.now();Date.now()-t<ms;await p.waitForTimeout(60))if(await ev(x).catch(()=>0))return true;throw Error(rot+' não chegou em '+x)};
  await p.goto(BASE+'/#jogar');await ate("typeof startGame==='function'&&!!document.querySelector('#botList .bpk.bt')");await p.waitForTimeout(700);await p.evaluate(OLHO);
  const r=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__r))),zera=()=>p.evaluate(()=>{Object.assign(window.__r,{rosto:0,fala:[],gesto:0,pontos:0})});
  /* os dois lados seguem a linha; o bot responde em 300 ms */
  const linha=async(L,bot='lia',fen='')=>{await ev(`window.__L=${JSON.stringify(L.split(' '))};PL.tc=0;botPick=async()=>{const s=window.__L[PL.c.history().length],m=PL.c.moves({verbose:true}).find(m=>m.san===s);return m?m.from+m.to+(m.promotion||''):null};startGame(false,${fen?`'${fen}'`:'null'},'${bot}','w');1`);await p.waitForTimeout(m?5200:4600)};
  const joga=async n=>{for(;;){const k=await ev('PL.c.history().length');if(k>=n||await ev('PL.over'))return;await ev(`(()=>{const s=window.__L[PL.c.history().length],m=PL.c.moves({verbose:true}).find(m=>m.san===s);playMove({from:m.from,to:m.to,promotion:m.promotion});return 1})()`);await ate(`PL.over||PL.c.history().length>${k+1}||(PL.c.history().length>${k}&&PL.c.turn()===PL.you)`);await p.waitForTimeout(260)}};
  try{await f({p,ev,ate,r,zera,linha,joga,m})}catch(e){ok(rot+' sem travar',false,e.message.split('\n')[0])}await c.close()};
 const partida=rot=>async({p,ev,ate,r,zera,linha,joga,m})=>{
  await linha('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5 Qd4 Nf3 Qxe4+ Qe2 Qxe2+ Kxe2 Bg4 h3 Bxf3+ gxf3 O-O-O');let x=await r();ok(rot+' cumprimenta uma vez no começo',x.fala.length===1,JSON.stringify(x));
  await zera();await joga(20);x=await r();ok(rot+' capturas, xeques, trocas e roque sem reação',!x.fala.length&&!x.rosto&&!x.gesto,JSON.stringify(x));ok(rot+' resposta rápida não mostra "pensando"',!x.pontos,x.pontos);
  /* tocar no adversário durante a partida */
  await zera();await p.evaluate(()=>{const f=[...document.querySelectorAll('.player .botface')].find(e=>e.offsetParent);f.click();f.parentElement.click()});await p.waitForTimeout(700);x=await r();ok(rot+' tocar no rosto do adversário não faz nada',!x.fala.length&&!x.rosto&&!x.gesto,JSON.stringify(x));
  /* dama de graça: um comentário só */
  await linha('e4 e5 Qh5 Nf6 Qxe5+ Be7 d3 Nc6 Qxc7 Qxc7 a3 a6 b3 b6','lia');await zera();await joga(14);x=await r();ok(rot+' dama perdida rende um comentário só',x.fala.length===1&&x.rosto<=2,JSON.stringify(x));
  await linha('f3 e5 g4 Qh4#','lia');await zera();await joga(4);await p.waitForTimeout(900);x=await r();ok(rot+' fala no fim da partida',x.fala.length===1,JSON.stringify(x));};
 const escolha=rot=>async({p,ev,ate,r,zera,m})=>{await zera();
  const alvo=await p.evaluate(()=>{const L=[...document.querySelectorAll('#botList .bpk.bt')],i=L.findIndex(x=>x.dataset.b==='caio');L[i].click();return L[i].dataset.b});await ate(`document.querySelector('#botStage .bh')?.dataset.id==='${alvo}'`);await p.waitForTimeout(900);let x=await r();
  await p.waitForTimeout(500);ok(rot+' bot escolhido fala com expressão, sem mexer nos outros',await p.evaluate(()=>/_[^n]\.webp/.test(document.querySelector('#botStage .ac img')?.src||'')&&!document.querySelector('#botList .live,#botList .bl-cv')),JSON.stringify(x));
  const antes=await p.evaluate(()=>document.querySelector('#botStage .bh-say').textContent);await zera();await p.evaluate(()=>{document.querySelector('#botList .bpk.bt.on').click();const h=document.querySelector('#botStage .bh-p');h.click();h.querySelector('.ac').click()});await p.waitForTimeout(700);x=await r();
  ok(rot+' tocar no bot escolhido não muda fala nem rosto',!x.rosto&&!x.gesto&&antes===await p.evaluate(()=>document.querySelector('#botStage .bh-say').textContent),JSON.stringify(x));
  ok(rot+' retrato não se apresenta como botão',await p.evaluate(()=>{const h=document.querySelector('#botStage .bh-p');return h.tagName!=='BUTTON'&&getComputedStyle(h).cursor!=='pointer'}))};
 await Promise.all([caso('celular',360,740,partida('celular')),caso('PC',1366,640,partida('PC')),caso('celular escolha',360,740,escolha('celular')),caso('PC escolha',1366,640,escolha('PC'))]);
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
