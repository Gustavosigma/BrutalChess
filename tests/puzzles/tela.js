/* Tela de resolver puzzles: explicação do erro e da solução, corrida, dificuldade, erros guardados e nada cortado.
   Uso: NODE_PATH=$(npm root -g) node tests/puzzles/tela.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
(async()=>{const b=await chromium.launch();
await Promise.all([[1366,640],[1920,950],[360,711],[320,568]].map(async([w,h])=>{const m=w<900,n=w+'x'+h+' ',erros=[];const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,serviceWorkers:'block'});
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',cr:1000,ps:30,trLast:30,pr:1300,prh:[1200,1300]})});
 const p=await c.newPage();p.on('pageerror',e=>erros.push(e.message));const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&(r.nodeType||r.then)?null:r},x),T=x=>p.waitForTimeout(x);
 const ate=async(x,ms=12000)=>{for(const t=Date.now();Date.now()-t<ms;await T(60))if(await ev(x).catch(()=>0))return true;return false};
 const corta=s=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent.trim()),s);
 const joga=()=>ev("(()=>{const u=PS.sol[PS.step];if(!PS.busy&&!PS.done&&u)pzMove(u.slice(0,2),u.slice(2,4),u[4]||'q')})()"),resolve=async()=>{for(let i=0;i<60&&!await ev('PS.done');i++){await joga();await T(120)}};
 await p.goto(BASE+'/#puzzles');await ate("!!document.querySelector('#pcAct button')&&PS.c&&!PS.busy");await T(600);await ev("$('#pztGo')&&$('#pztGo').click()");
 /* cavalo dá garfo em c7; Nxf6 não é a solução */
 await ev("pzLoad(['r3k2r/ppp2ppp/5n2/1N6/8/8/PPP2PPP/R3K2R b KQkq - 0 1','a7a6 b5c7 e8d8 c7a8',1200,'fork short'],null)");await ate('!PS.busy');
 await ev("pzMove('b5','d6','q')");ok(n+'lance errado mostra a resposta',await ate("/leva o cavalo/.test($('#pcMs').textContent)&&bPz.arrows.length===1"),await ev("$('#pcMs').textContent"));
 ok(n+'posição volta e a seta some',await ate("!PS.busy&&!bPz.arrows.length",4000));ok(n+'perde rating uma vez, sem número solto no canto',await ev("S.prh.length")===3&&!await ev("[...document.querySelectorAll('.float')].some(e=>e.getBoundingClientRect().top<=0)"));
 await resolve();await T(300);const t=await ev("$('#pcHd').textContent+'|'+$('#pcMs').textContent");ok(n+'explica a solução',/^Você achou\|/.test(t)&&/Garfo|cavalo|torre/i.test(t),t);
 ok(n+'fala cabe na caixa',await p.evaluate(m=>{const e=document.querySelector('#pcMs');return e.offsetHeight<=parseFloat(getComputedStyle(e).lineHeight)*(m?2.4:5.4)},m),t);
 ok(n+'puzzle errado vai para Meus erros',await ev("S.mypz.filter(x=>x.g==='pz').length")===1);
 let x=await corta('#pcAct button,#pcAct button span');ok(n+'botões do fim sem corte',!x.length,x.join());
 await ev("pzLoad(['6k1/5ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1','h7h6 e1e8 g8h7',1200,'x'],null)");
 /* dificuldade */
 await ev("clearTimeout(PS.autoT);$('[data-dif=\"1\"]').click()");ok(n+'difícil traz puzzle mais alto',await ate("!PS.busy&&PS.p[2]>S.pr+100"),await ev('PS.p[2]'));await ev("$('[data-dif=\"0\"]').click()");await T(700);
 /* corrida */
 await ev("$('#pzModes [data-m=rush]').click()");await T(300);x=await corta('.rsh-m button,.rsh-m b');ok(n+'tipos da corrida sem corte',!x.length,x.join());
 for(const k of['s','5']){await ev(`$('#pzOver .rsh-o')&&$('#pzOver .rsh-o').click();$('[data-rsh="${k}"]').click();startRush()`);await ate('PS.rush&&PS.rush.t0&&!PS.busy');await ev('$("#pzHint").onclick()');ok(n+k+' sem dica na corrida',!await ev('PS.hint'));
  for(let i=0;i<60&&await ev('PS.rush.score')<2;i++){await joga();await T(120)}ok(n+k+' relógio',await ev(k==='s'?'PS.rush.end===Infinity':'PS.rush.end-PS.rush.t0===3e5'));await ate('!PS.busy&&!PS.done&&PS.c.turn()===PS.side');
  for(let e=1;e<=(k==='s'?3:1);e++){await ate('!PS.rush||!PS.busy&&!PS.done&&!PS.failed&&PS.c.turn()===PS.side');await ev("(()=>{const m=PS.c.moves({verbose:true}).find(m=>m.from+m.to!==PS.sol[PS.step].slice(0,4)&&!/#/.test(m.san));pzMove(m.from,m.to,'q')})()");await T(500)}
  if(k==='5')await ev("$('#pcAct [data-pc=fim]').click()");ok(n+k+' termina e guarda o recorde próprio',await ate(`!PS.rush&&S.rushR['${k}']===2&&!S.rush`),await ev('JSON.stringify([S.rush,S.rushR])'));await T(200);x=await corta('#pzOver button');ok(n+k+' fim sem corte',!x.length,x.join())}
 ok(n+'erros da corrida guardados',await ev("S.mypz.filter(x=>x.g==='pz').length")>=4);
 await ev("$('#pzModes [data-m=mine]').click()");ok(n+'Meus erros abre um puzzle guardado',await ate("PS.p&&PS.p[4]==='mine'&&/errou este puzzle/.test($('#pcMs').textContent)"));
 ok(n+'sem erros de JavaScript',!erros.length,erros.join(' | ').slice(0,400));await c.close()}).map(q=>q.catch(e=>ok('sem travar',0,e.message.slice(0,300)))));
await b.close();process.exit(falhas?1:0)})();
