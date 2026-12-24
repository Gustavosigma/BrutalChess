/* Aba Jogar no celular: duas peças no topo, um objeto por cartão, um movimento por vez, nada anima fora da tela.
   uso: node tests/partida/jogar.js [url] */
const {chromium}=require('playwright');const URL=process.argv[2]||'http://localhost:8080/';let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++};
(async()=>{const b=await chromium.launch();
const abre=async(w,h,tc)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block',bypassCSP:true}),p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(String(e.stack||e).slice(0,300)));
 await p.addInitScript(tc=>{localStorage.bc_phtc=JSON.stringify(tc);const s=JSON.parse(localStorage.brutalchess2||'{}');s.onb=1;localStorage.brutalchess2=JSON.stringify(s)},tc);
 await p.goto(URL+'#inicio');await p.waitForTimeout(2200);await p.evaluate(()=>{document.querySelectorAll('.modalbg').forEach(m=>m.remove());location.hash='#jogar'});await p.waitForTimeout(500);await p.evaluate(()=>window.playHub(true));await p.waitForTimeout(700);return p};
await Promise.all([[360,711],[320,568],[393,782],[430,870]].map(async([w,h],i)=>{const n=w+'x'+h,p=await abre(w,h,[[10,0],[1,0],[3,2],[5,0]][i]);
 const r=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll('#playHub '+s)],bx=e=>e.getBoundingClientRect(),W=innerWidth,cruza=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,txt=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()};
  const main=document.querySelector('main'),t=txt(q('.jg-sc h2')[0]);
  return{pecas:q('.jr-p').length,sob:q('.jg-c').filter(c=>{return[...c.querySelectorAll('.jg-o,.jg-r img')].some(o=>[...c.querySelectorAll('.jg-x b,.jg-x small,.jg-nm b')].some(e=>cruza(txt(e),bx(o))))}).map(c=>c.textContent),fora:q('.jg-c,.jg-tc button,#phGo').filter(e=>bx(e).left<0||bx(e).right>W+.5).length,corta:q('.jg-x small,.jg-tc b,.jg-tc small').filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent),obj:q('.jg-c').map(c=>c.classList.contains('c-bots')?+(c.querySelectorAll('.jg-r img').length===3):c.querySelectorAll('.jg-o').length).join(''),lado:main.scrollWidth-main.clientWidth,go:bx(q('#phGo')[0]).bottom<innerHeight-60,tit:q('.jr-p').some(e=>cruza(bx(e),t)),alt:bx(q('.jg-sc')[0]).height/innerHeight}});
 ok(r.pecas===2,n+' duas peças no topo');ok(!r.sob.length,n+' texto e objeto não se cruzam '+r.sob.join('|'));ok(!r.fora&&r.lado<=0,n+' nada passa da largura');ok(!r.corta.length,n+' nenhum texto cortado '+r.corta.join('|'));ok(/^1+$/.test(r.obj),n+' trio de bots e um objeto por cartão '+r.obj);ok(r.go,n+' botão Jogar à vista ao abrir');ok(!r.tit,n+' peça não cobre o título');ok(r.alt<.45,n+' cena ocupa '+Math.round(r.alt*100)+'% da altura');
 if(i===0){
  /* as peças se revezam e o relógio anda só do lado da vez */
  const v=await p.evaluate(()=>new Promise(r=>{const s=document.querySelector('.jg-sc'),L=[s.dataset.vez];const o=new MutationObserver(()=>L.push(s.dataset.vez));o.observe(s,{attributes:true,attributeFilter:['data-vez']});setTimeout(()=>{o.disconnect();r([L.join(''),[...s.querySelectorAll('.jr-c b')].map(b=>b.textContent)])},5600)}));
  ok(/^(01)+0?$|^(10)+1?$/.test(v[0])&&v[0].length>=3,'as peças se revezam '+v[0]);ok(v[1].every(t=>/^9:5\d$/.test(t)),'relógio anda '+v[1]);
  /* tempo escolhido muda peça, cor e relógio */
  const cor=()=>p.evaluate(()=>[getComputedStyle(document.querySelector('.jg-sc')).getPropertyValue('--r0').trim(),document.querySelector('.jr-p').innerHTML.length,document.querySelector('.jr-c b').textContent].join()),A=await cor();await p.click('#playHub [data-tc="3,2"]');await p.waitForTimeout(500);const B=await cor();ok(A!==B&&/3:0\d|2:59/.test(B),'tempo muda a cena '+A+' → '+B);
  /* no fim da página: o topo saiu da tela e para; os cartões mexem um por vez */
  await p.evaluate(()=>{const m=document.querySelector('main');m.scrollTop=m.scrollHeight});await p.waitForTimeout(900);
  const m=await p.evaluate(()=>new Promise(r=>{const t0=performance.now();let mx=0,topo=0,vistos=new Set;const k=()=>{const an=document.getAnimations().filter(a=>a.playState==='running'&&a.effect.target.closest&&a.effect.target.closest('#playHub'));const c=new Set(an.map(a=>a.effect.target.closest('.jg-c')).filter(Boolean));c.forEach(x=>vistos.add(x.dataset.k));mx=Math.max(mx,c.size);if(an.some(a=>a.effect.target.closest('.jg-sc')))topo++;performance.now()-t0<7200?requestAnimationFrame(k):r({mx,topo,v:[...vistos]})};k()}));
  ok(m.mx===1,'um cartão por vez, máximo '+m.mx);ok(m.v.length>=3,'cartões que se mexeram: '+m.v);ok(!m.topo,'topo parado fora da tela '+m.topo);
  /* 960 termina com uma peça só na janela */
  await p.waitForTimeout(1300);ok(await p.evaluate(()=>document.querySelectorAll('.c-x960 .jr-f svg').length)===1,'960 fica com uma peça só');
  /* cada cartão leva ao lugar certo */
  const ir=async(s,t)=>{await p.evaluate(()=>window.playHub(true));await p.waitForTimeout(250);await p.evaluate(s=>document.querySelector('#playHub '+s).click(),s);await p.waitForTimeout(500);return p.evaluate(t)};
  await p.evaluate(()=>window.playHub(true));await p.waitForTimeout(250);const tu=()=>p.evaluate(()=>[document.querySelectorAll('#playHub .jg-t').length,[...document.querySelectorAll('#playHub .jg-r')].map(e=>e.dataset.bot).join()]),t0=await tu();await p.evaluate(()=>{document.querySelector('main').scrollTop=150});await p.waitForTimeout(6200);const t1=await tu();ok(t0[1]!==t1[1]&&t1[0]===1,'a turma de bots troca '+t0[1]+' → '+t1);
  const alvo=await p.evaluate(()=>{const e=document.querySelector('#playHub .jg-r.f');e.click();return e.dataset.bot});await p.waitForTimeout(500);ok(await p.evaluate(()=>window.__ev('PL.bot'))===alvo,'retrato abre o bot '+alvo);
  ok(await ir('.jg-all',()=>!document.body.classList.contains('phub')&&getComputedStyle(document.querySelector('#botList')).display!=='none'),'Bots abre a lista');
  ok(await ir('[data-k=tor]',()=>location.hash==='#torneios'),'Torneios abre');await p.evaluate(()=>{location.hash='#jogar'});await p.waitForTimeout(400);
  ok(await ir('[data-k=arena]',()=>location.hash==='#arena'),'Damas e mais abre');
  await p.waitForTimeout(600);const z=await p.evaluate(()=>document.getAnimations().filter(a=>a.effect.target.closest&&a.effect.target.closest('#playHub')&&a.playState==='running').length);ok(!z,'nada anima depois de sair '+z)}
 ok(!p.er.length,n+' sem erros '+p.er.slice(0,2).join(' | '));await p.close()}));
/* sem animação: cena parada e completa */
{const p=await abre(360,711,[10,0]);await p.evaluate(()=>{window.__ev('S.set.anim=false');window.playHub(true)});await p.waitForTimeout(2600);const r=await p.evaluate(()=>[document.querySelectorAll('.jr-p svg').length,document.querySelector('.jr-c b').textContent,document.querySelector('.jg-sc').dataset.vez].join());ok(r==='2,10:00,0','animação desligada: cena parada '+r);await p.close()}
await b.close();process.exit(f?1:0)})();
