/* Abrir a aba Puzzles: o tabuleiro já nasce no tamanho e no lugar certos, sem piscar. Uso: NODE_PATH=$(npm root -g) node tests/puzzles/abrir.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
(async()=>{const b=await chromium.launch();
await Promise.all([[1366,640],[1536,730],[1920,950],[360,711]].map(async([w,h])=>{const m=w<900,c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,serviceWorkers:'block'});
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',cr:1000,ps:30,trLast:30,pr:1300});window.L=[];
  const f=()=>{const v=document.querySelector('#v-puzzles'),e=document.querySelector(v&&v.classList.contains('trail')?'#pzTrail':'#bPz'),bt=document.querySelector('#bcBoot');
   /* o voo de uma tela para outra é de propósito: só vale onde o tabuleiro pousa */if(v&&!v.hidden&&!v.classList.contains('mz-voo')&&!(bt&&getComputedStyle(bt).opacity>.9&&getComputedStyle(bt).visibility!=='hidden')){const r=e.getBoundingClientRect();let o=1;for(let x=e;x;x=x.parentElement)o*=+getComputedStyle(x).opacity;const s=[e.id,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),o].join(' ');if(L[L.length-1]!==s)L.push(s)}requestAnimationFrame(f)};requestAnimationFrame(f)});
 const ve=async(t,f)=>{const p=await c.newPage();await f(p);await p.waitForTimeout(2600);const l=await p.evaluate(()=>L);ok(`${w}x${h} ${t}`,l.length===1,l.slice(0,8).join(' > '));await p.close()};
 await ve('vindo do Início',async p=>{await p.goto(BASE+'/#inicio');await p.waitForFunction(()=>typeof window.__ev==='function');await p.waitForTimeout(3000);await p.evaluate(()=>{L.length=0;location.hash='puzzles'})});
 await ve('abrindo direto',p=>p.goto(BASE+'/#puzzles'));
 if(!m)await ve('voltando para a aba',async p=>{await p.goto(BASE+'/#puzzles');await p.waitForTimeout(2500);await p.evaluate(()=>{location.hash='jogar'});await p.waitForTimeout(1200);await p.evaluate(()=>{L.length=0;location.hash='puzzles'})});
 if(m)await ve('trilha para o tabuleiro',async p=>{await p.goto(BASE+'/#puzzles');await p.waitForTimeout(2500);await p.evaluate(()=>{L.length=0;document.querySelector('#pztGo').click()})})}));
await b.close();process.exit(falhas?1:0)})();
