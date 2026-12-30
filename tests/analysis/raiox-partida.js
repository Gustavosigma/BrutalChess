/* Raio-X com o motor de verdade: usa vários motores no PC, espera enquanto há partida contra bot (o bot responde normalmente), volta sozinho quando ela acaba e
   chega ao mesmo resultado de uma análise sem interrupção. Também confere os lances testados e o lance forçado na Análise, que usam o mesmo classificador.
   Uso: python3 -m http.server 8080 na raiz e: NODE_PATH=$(npm root -g) node tests/analysis/raiox-partida.js [url]   (SO=revisao pula o Raio-X; SO=celular roda só a parte do celular) */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?(x?'→ '+x:''):'→ '+x)};
const G=require('./bench/games.json').games,pgn=id=>G.find(g=>g.id===id).pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
const TXT=['opera','legal_trap','century','evergreen'].map(pgn).join('\n\n');
(async()=>{const b=await chromium.launch();
 const abre=async mob=>{const c=await b.newContext({viewport:mob?{width:360,height:711}:{width:1366,height:768},isMobile:!!mob,hasTouch:!!mob,serviceWorkers:'block',...(mob?{userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'}:{})}),p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});localStorage.bc_memoria='0'});
  await p.goto(BASE+'/#analise');await p.waitForTimeout(1800);const ev=x=>p.evaluate(x=>window.__ev(x),x),ate=async(x,s)=>{const t=Date.now();while(Date.now()-t<s*1e3){if(await ev(x))return(Date.now()-t)/1e3;await p.waitForTimeout(150)}return null};
  return{c,p,ev,ate,erros}};
 /* no fim a tela troca o andamento pelo resultado */
 const pronto="!document.querySelector('#xP')&&!!document.querySelector('#xOut .xr-h')",feitas="+(document.querySelector('#xP')?.textContent.match(/^\\d+/)||[0])[0]",todas="JSON.stringify(Object.values(XC).map(g=>g.gid+g.cls+JSON.stringify(g.cnt)+g.acc).sort())";
 /* 1. sem interrupção */
 const so=process.env.SO;if(so!=='celular'){
 const A=await abre();if(so!=='revisao'){await A.p.evaluate(t=>{window.__T=t},TXT);let t0=Date.now();await A.ev('void(window.__rx=runXray(window.__T,""))');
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
 ok('sem erros de JavaScript na revisão',!A.erros.length,A.erros.join(' | '));await A.c.close()}
 /* 4. celular: o motor leve mede numa escala menor; a avaliação dele vem marcada e é convertida só para dar o selo */
 if(so!=='revisao'){const M=await abre(1),{p,ev,ate}=M,sem=pgn('opera').replace(/\[(White|Black)Elo[^\]]*\]\n?/g,'');await p.evaluate(t=>{window.__T=t},sem);
 ok('celular usa o motor leve',await ev('IS_MOB')===true);
 ok('conversão: 2,00 do leve vale 2,24 do completo; sem marca não muda',await ev("[ltEv({lt:1,e:{cp:200},lines:[{e:{cp:-200},pv:[]}]}),ltEv({e:{cp:200},lines:[]}),ltEv({lt:1,e:{m:3},lines:[]})].map(v=>JSON.stringify([v.e,v.lines.map(l=>l.e.cp)])).join()")==='[{"cp":224},[-224]],[{"cp":200},[]],[{"m":3},[]]');
 await ev('void(startAnalysis(window.__T,"n"))');const t=await ate('!!(AN.data&&AN.data.done)',200);ok('revisão no celular pronta',t!=null,t+' s');
 ok('avaliações marcadas como do motor leve',await ev('AN.data.evs.every(v=>!v.lines.length||v.lt===1)'),await ev('AN.data.evs.filter(v=>v.lt).length+" de "+AN.data.evs.length'));
 const br="AN.data.moves.map((m,i)=>AN.data.cls[i]==='brilliant'?m.san:0).filter(Boolean).join()";ok('brilhantes da Ópera no celular: só os três do Chess.com',await ev(br)==='Nxb5,Rxd7,Qb8+',await ev(br));
 ok('análise do PC completada no celular: só a linha nova leva a marca do motor leve',await ev("evAlternatives(POOL[0],posKey(new Chess().fen()),{e:{cp:50},best:'e2e4',dp:12,lines:[{e:{cp:50},pv:['e2e4']}]},2e4,()=>false,2).then(w=>{const c=ltEv(w);return JSON.stringify([w.lt||0,w.lines.map(l=>l.lt||0),c.e.cp,c.lines[0].e.cp,c.lines[1].e.cp===ltE(w.lines[1].e).cp])})")==='[0,[0,1],50,50,true]');
 /* 5. conta grande no celular: quando a regra muda, os selos são refeitos sozinhos com as avaliações salvas, sem ligar o motor */
 await ev(`(async()=>{const D=AN.data,p={H:D.H,hist:D.moves,fens:D.fens,pgn:window.__T},ids=[];XS.depth=15;for(let i=0;i<80;i++){const g=await xGrava(p,D,'w','zz'+i);g.cv=1;g.cnt={brilliant:9};ids.push('zz'+i)}xcSave();
  const N={...xResumo(ids.map(i=>XC[i]),{u:'zz',site:'chesscom',per:'all'}),cv:1,user:'zz',mine:false,next:null};S.xs={'chesscom:zz':{...N,at:1}};S.xray=N;[...POOL,...APOOL].forEach(e=>e.dispose());$('#anGame').hidden=true;$('#anProf').hidden=false;renderXray(N)})()`);
 ok('conta de 80 partidas avisa que está atualizando, sem botão',await ev("(document.querySelector('p#xNova')||{}).textContent||''").then(t=>/atualizando/.test(t)),await ev("(document.querySelector('#xNova')||{}).outerHTML||'sem aviso'"));
 const t2=await ate("S.xs['chesscom:zz'].cv===CLSV&&!document.querySelector('#xNova')",60);ok('e termina sozinha',t2!=null,t2+' s');
 ok('com os selos de agora em todas',await ev("S.xs['chesscom:zz'].gids.every(g=>XC[g].cv===CLSV&&XC[g].cnt.brilliant===3)&&S.xs['chesscom:zz'].cnt.brilliant===240"),await ev("JSON.stringify(S.xs['chesscom:zz'].cnt)"));
 ok('sem ligar o motor',await ev('[...POOL,...APOOL].filter(e=>e.w).length')===0);
 /* 6. as mesmas partidas vindas da nuvem (no celular as avaliações ficam lá): sem conexão não analisa de novo; com ela, atualiza e não guarda cópia */
 const velhas=`(async()=>{const N=S.xs['chesscom:zz'];for(const id of N.gids){const g=XC[id];g.nv=1;g.cv=1;g.cnt={brilliant:9};window.__E=window.__E||JSON.parse(await XDB.get('e:'+id));await NUV.tira('e:'+id)}N.cv=1;S.xray=N;renderXray(N)})()`;
 await ev(`(async()=>{NUV.volta=async()=>null;await ${velhas}})()`);
 ok('sem a nuvem: avisa e não analisa tudo de novo',await ate("/sem conexão com a nuvem/.test((document.querySelector('p#xNova')||{}).textContent||'')",20)!=null&&await ev('[...POOL,...APOOL].filter(e=>e.w).length')===0,await ev("(document.querySelector('#xNova')||{}).textContent||''"));
 await ev(`(async()=>{NUV.volta=async()=>structuredClone(window.__E);await ${velhas}})()`);
 const t3=await ate("S.xs['chesscom:zz'].cv===CLSV&&!document.querySelector('#xNova')",60);ok('com a nuvem: selos novos em todas, sem motor',t3!=null&&await ev("S.xs['chesscom:zz'].cnt.brilliant===240&&S.xs['chesscom:zz'].gids.every(g=>XC[g].nv===1)&&[...POOL,...APOOL].filter(e=>e.w).length===0"),t3+' s');
 ok('e as avaliações continuam só na nuvem',await ev("XDB.get('e:zz0')")==null);
 ok('sem erros de JavaScript no celular',!M.erros.length,M.erros.join(' | '))}
 await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
