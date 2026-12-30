/* Recarregar no meio da partida (contra bot): modo, posição e névoa têm de voltar iguais. python3 -m http.server 8080 na raiz e node tests/variantes/recarregar.js */
const {chromium}=require('playwright');let falhas=0;
(async()=>{const b=await chromium.launch();
 const F=(process.env.MODOS||',canibal,atirador,exercito,peoes,brigada,extincao,960,crazy,colina,xeques,horda,torpedo,atomico,perde,corrida,escondida,pato,nevoa').split(',');await Promise.all([0,1,2,3].map(async()=>{while(F.length){const va=F.shift();const c=await b.newContext({viewport:{width:1100,height:760},serviceWorkers:'block',bypassCSP:true});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());const p=await c.newPage(),erros=[],ev=x=>p.evaluate(x=>window.__ev(x),x),ate=async(x,ms=30000)=>{for(const t=Date.now();Date.now()-t<ms;await p.waitForTimeout(100))if(await ev(x))return 1;return 0};p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,onb:1,name:'G'})});await p.goto('http://localhost:8080/#jogar');await p.waitForTimeout(1500);
  await ev(`PL.color='w';PL.bot='lia';'${va}'?VAR.bot('${va}'):startGame(false,null,'lia','w')`);
  if(va==='escondida'){await p.waitForTimeout(400);await ev("VAR.pega('c2')")}
  const vez="PL.over||(!PL.c.pronto||PL.c.pronto())&&!PL.thinking&&PL.c.turn()===PL.you";
  for(let i=0;i<3;i++){await ate(vez);await ev("(()=>{if(PL.over)return;const m=PL.c.moves({verbose:true})[0];playMove({from:m.from,to:m.to,promotion:m.promotion})})()");await p.waitForTimeout(500)}
  await ate(vez);await p.waitForTimeout(900);
  const est=()=>ev("[PL.va||'',PL.c.fen(),PL.c.history().length,[...document.querySelectorAll('#bPlay .pcs .pc:not(.pout):not(.gh2)')].map(e=>e.dataset.p+e.style.transform).sort().join(),document.querySelectorAll('#bPlay .vaNv b.on').length].join('|')");
  const a=await est();await p.reload();await p.waitForTimeout(4000);const d=await est().catch(e=>'sem partida '+e.message);
  const ok=a===d&&!erros.length;falhas+=!ok;console.log((ok?'PASS ':'FAIL ')+(va||'comum')+(ok?'':'\n  antes  '+a.slice(0,200)+'\n  depois '+d.slice(0,200)+' '+erros[0]));await c.close()}}));
 await b.close();process.exit(falhas?1:0)})();
