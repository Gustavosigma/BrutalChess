/* Raio-X com o motor de verdade: usa vários motores no PC, espera enquanto há partida contra bot (o bot responde normalmente), volta sozinho quando ela acaba e
   chega ao mesmo resultado de uma análise sem interrupção. Também confere os lances testados e o lance forçado na Análise, que usam o mesmo classificador.
   Uso: python3 -m http.server 8080 na raiz e: NODE_PATH=$(npm root -g) node tests/analysis/raiox-partida.js [url]   (SO=revisao pula o Raio-X) */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?(x?'→ '+x:''):'→ '+x)};
const G=require('./bench/games.json').games,pgn=id=>G.find(g=>g.id===id).pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
const TXT=['opera','legal_trap','century','evergreen'].map(pgn).join('\n\n');
(async()=>{const b=await chromium.launch();
 const abre=async()=>{const c=await b.newContext({viewport:{width:1366,height:768},serviceWorkers:'block'}),p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});localStorage.bc_memoria='0'});
  await p.goto(BASE+'/#analise');await p.waitForTimeout(1800);const ev=x=>p.evaluate(x=>window.__ev(x),x),ate=async(x,s)=>{const t=Date.now();while(Date.now()-t<s*1e3){if(await ev(x))return(Date.now()-t)/1e3;await p.waitForTimeout(150)}return null};
  return{c,p,ev,ate,erros}};
 /* no fim a tela troca o andamento pelo resultado */
 const pronto="!document.querySelector('#xP')&&!!document.querySelector('#xOut .xr-h')",feitas="+(document.querySelector('#xP')?.textContent.match(/^\\d+/)||[0])[0]",todas="JSON.stringify(Object.values(XC).map(g=>g.gid+g.cls+JSON.stringify(g.cnt)+g.acc).sort())";
 /* 1. sem interrupção */
 const A=await abre();if(process.env.SO!=='revisao'){await A.p.evaluate(t=>{window.__T=t},TXT);let t0=Date.now();await A.ev('void(window.__rx=runXray(window.__T,""))');
 const m=await A.ate('new Set(APOOL.filter(e=>e.w)).size>=2',40);ok('PC usa mais de um motor',m!=null,await A.ev('APOOL.filter(e=>e.w).length'));
 const f=await A.ate(pronto,150);ok('quatro partidas prontas',f!=null,((Date.now()-t0)/1e3).toFixed(1)+' s');await A.p.waitForTimeout(500);const R=await A.ev(todas);
 ok('motores extras são devolvidos no fim',await A.ev('APOOL.filter(e=>e.w).length')<=1,await A.ev('APOOL.filter(e=>e.w).length'));
 /* 2. com uma partida contra bot no meio */
 const B=await abre();await B.p.evaluate(t=>{window.__T=t},TXT);await B.ev('void(window.__rx=runXray(window.__T,""))');await B.ate(feitas+'>=1',90);
 await B.ev("location.hash='jogar'");await B.p.waitForTimeout(400);await B.ev("PL.tc=0;startGame(false,null,'lia','w');playMove({from:'e2',to:'e4'})");t0=Date.now();
 const r1=await B.ate("PL.c.history().length>=2",25);ok('o bot responde com o Raio-X aberto',r1!=null,r1+' s');const n1=await B.ev(feitas);
 await B.ev("playMove({from:'d2',to:'d4'})");const r2=await B.ate("PL.c.history().length>=4",25);ok('e continua respondendo',r2!=null,r2+' s');await B.p.waitForTimeout(5000);
 const n2=await B.ev(feitas);ok('o Raio-X espera durante a partida',n1>0&&n2>=n1&&n2-n1<=1&&n2<4,n1+' → '+n2);ok('sem mensagem de erro',!/motor/i.test(await B.ev("document.querySelector('#xMsg')?.textContent||''")));
 await B.ev("gameOver('resign')");const fim=await B.ate(pronto,150);ok('continua sozinho depois da partida',fim!=null,fim+' s');await B.p.waitForTimeout(500);
 ok('mesmo resultado da análise sem interrupção',await B.ev(todas)===R,(await B.ev(todas)).slice(0,200)+' / '+R.slice(0,200));
 ok('sem erros de JavaScript',!A.erros.length&&!B.erros.length,A.erros.concat(B.erros).join(' | '));await B.c.close()}
 /* 3. lances testados e lance forçado na revisão: partida da Ópera */
 const {p,ev,ate}=A;/* sem rating, como na revisão do Chess.com que serve de referência */await p.evaluate(t=>{window.__T=t},pgn('opera').replace(/\[(White|Black)Elo[^\]]*\]\n?/g,''));await ev('startAnalysis(window.__T,"n")');ok('revisão da Ópera pronta',await ate('!!(AN.data&&AN.data.done)',150)!=null);
 ok('os três sacrifícios da Ópera são brilhantes',await ev("AN.data.moves.map((m,i)=>AN.data.cls[i]==='brilliant'?m.san:0).filter(Boolean).join()")==='Nxb5,Rxd7,Qb8+',await ev("AN.data.moves.map((m,i)=>AN.data.cls[i]==='brilliant'?m.san:0).filter(Boolean).join()"));
 ok('16...Cxb8 é forçado, sem selo',await ev('AN.data.cls[31]===null&&AN.data.det[31].forced===1'));
 /* 10.Bxf6 gxf6 no lugar de 10.Cxb5: cada lance testado ganha selo; voltar um e jogar outro troca só o último */
 await ev("RV.started=true;AN.ply=18;anShow();anVarMove('g5','f6')");ok('lance testado recebe selo',await ate("!!(AN.var&&AN.var.cl[0])",20)!=null,await ev("AN.var&&JSON.stringify(AN.var.cl)"));
 await ev("anVarMove('g7','f6')");ok('a retomada também, na mesma linha',await ate("!!(AN.var&&AN.var.cl[1])",20)!=null&&await ev("AN.var.cl.length===2&&AN.var.fens.length===3"),await ev("JSON.stringify([AN.var.line,AN.var.cl])"));
 await ev("AN.var=null;rvStart(32)");await p.waitForTimeout(1200);{const t=await p.evaluate(()=>document.querySelector('#anRun').innerText.replace(/\s+/g,' ')),i=t.search(/forçado/i);ok('lance forçado: explica em vez de dar selo',i>=0,i>=0?t.slice(Math.max(0,i-60),i+120):t.slice(0,300))}
 ok('sem erros de JavaScript na revisão',!A.erros.length,A.erros.join(' | '));
 await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
