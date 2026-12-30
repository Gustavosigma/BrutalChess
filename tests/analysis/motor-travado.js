/* Um motor que não responde ao ligar não pode segurar a análise: ela começa com os que ligaram e chega ao mesmo resultado.
   Uso: python3 -m http.server 8080 na raiz e: NODE_PATH=$(npm root -g) node tests/analysis/motor-travado.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,x?'→ '+x:'')};
const G=require('./bench/games.json').games,pgn=id=>G.find(g=>g.id===id).pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
(async()=>{const b=await chromium.launch();const R=[];
 for(const trava of [0,2]){const c=await b.newContext({viewport:{width:1366,height:768},serviceWorkers:'block',bypassCSP:true}),p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
  await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  /* o motor de número `trava` recebe mensagens e nunca responde */
  await c.addInitScript(t=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});localStorage.bc_memoria='0';const W=window.Worker;let n=0;window.Worker=function(u,o){const w=new W(u,o);if(/^blob:/.test(String(u))&&++n===t)w.postMessage=()=>{};return w}},trava);
  await p.goto(BASE+'/#analise');await p.waitForTimeout(1500);const ev=x=>p.evaluate(x=>window.__ev(x),x),ate=async(x,s)=>{const t=Date.now();while(Date.now()-t<s*1e3){if(await ev(x))return(Date.now()-t)/1e3;await p.waitForTimeout(150)}return null};
  await p.evaluate(t=>{window.__T=t},[pgn('opera'),pgn('legal_trap')].join('\n\n'));await ev('void(runXray(window.__T,""))');const nome=trava?'com um motor travado':'motores normais';
  const t1=await ate("!document.querySelector('#xP')&&!!document.querySelector('#xOut .xr-h')",80);ok(nome+': as duas partidas ficam prontas',t1!=null,t1+' s');
  if(trava)ok('o motor travado ficou de fora',await ev("APOOL.length>1||[...POOL,...APOOL].filter(e=>e.w).length<nEngA()"));
  R.push(await ev("JSON.stringify(Object.values(XC).map(g=>g.gid+g.cls+g.acc).sort())"));ok(nome+': sem erros de JavaScript',!erros.length,erros.join(' | '));await c.close()}
 ok('mesmo resultado com e sem o motor travado',R[0]===R[1]&&R[0].length>20,R[0]===R[1]?'':R.join(' / ').slice(0,300));
 await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
