/* Pré-lance vale para toda casa do desenho da peça, mesmo com peça no caminho; só sai se for legal. python3 -m http.server 8080 na raiz e node tests/variantes/prelance-casas.js */
const {chromium}=require('playwright');let falhas=0;const ok=(n,v,x='')=>{if(!v)falhas++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' → '+x))};
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1100,height:760},serviceWorkers:'block',bypassCSP:true});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(e.message));
 await p.addInitScript(()=>{localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,onb:1,name:'G'})});await p.goto('http://localhost:8080/#jogar');await p.waitForTimeout(1500);const ev=x=>p.evaluate(x=>window.__ev(x),x);
 /* posição com a vez do rival; o bot fica parado e os lances dele entram à mão */
 const monta=async fen=>{await ev(`(()=>{PL.over=true;S.set.premove=true;botMove=()=>{};startGame(false,'${fen}','lia','w');PL.cancelBot=(PL.cancelBot||0)+1})()`);await p.waitForTimeout(900)};
 const casa=async q=>{const r=await p.evaluate(()=>{const r=document.querySelector('#bPlay').getBoundingClientRect();return[r.x,r.y,r.width]});return[r[0]+(q.charCodeAt(0)-97+.5)*r[2]/8,r[1]+(8-q[1]+.5)*r[2]/8]};
 const toca=async q=>{await p.mouse.click(...await casa(q));await p.waitForTimeout(80)};
 const rival=async(f,t)=>{await ev(`playMove({from:'${f}',to:'${t}'},true);preRun()`);await p.waitForTimeout(700)};
 /* torre em a1, peça do rival no meio (a4), alvo na ponta (a8) */
 const T='r3k3/8/8/8/n7/8/8/R3K3 b - - 0 1';
 await monta(T);await toca('a1');await toca('a8');ok('pré-lance através da peça do meio é aceito',await ev('JSON.stringify(PL.preQ)')==='[{"from":"a1","to":"a8","promotion":""}]',await ev('JSON.stringify(PL.preQ)'));
 await rival('a4','c5');ok('a peça do meio saiu: captura sai',await ev("PL.c.get('a8')&&PL.c.get('a8').color==='w'"),await ev('PL.c.fen()'));
 await monta(T);await toca('a1');await toca('a8');await rival('e8','d8');ok('a peça do meio ficou: lance não sai e a fila limpa',await ev("!!PL.c.get('a1')&&!PL.preQ.length&&PL.c.turn()==='w'"),await ev('PL.c.fen()'));
 /* bispo, dama e peão com caminho fechado */
 await monta('4k3/8/8/8/8/8/1P6/2BQK3 b - - 0 1');ok('bispo vê a diagonal toda atrás do próprio peão',await ev("(()=>{bPlay.mode='pre';const d=bPlay.preDests('c1');bPlay.mode=null;return d.includes('a3')&&d.includes('h6')})()"));
 await monta('4k3/8/8/8/8/4n3/4P3/4K3 b - - 0 1');await toca('e2');await toca('e4');await rival('e3','c4');ok('peão: duas casas com peça na frente que sai',await ev("PL.c.get('e4')&&PL.c.get('e4').type==='p'"),await ev('PL.c.fen()'));
 /* recaptura na casa da própria peça continua valendo */
 await monta('4k3/8/8/3r4/8/8/3N4/3RK3 b - - 0 1');await toca('d1');await toca('d2');await rival('d5','d2');ok('recaptura',await ev("PL.c.get('d2')&&PL.c.get('d2').type==='r'&&PL.c.get('d2').color==='w'"),await ev('PL.c.fen()'));
 /* roque com peça ainda no caminho */
 await monta('4k3/8/8/8/8/8/8/4KB1R b K - 0 1');await toca('e1');await toca('g1');ok('roque entra na fila com o bispo no caminho',await ev('PL.preQ.length===1'));
 ok('sem erros',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
