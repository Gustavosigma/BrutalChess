/* Bateria de testes da Revisão V2 (Stockfish 18 NNUE + Pontos Esperados).
   Uso: servidor local na raiz do projeto (python3 -m http.server 8080) e depois
   node tests/analysis/run.js            → gera tests/analysis/REPORT.md e results.json
   BASE=http://localhost:8080 DEPTH=20 podem ser trocados por variável de ambiente. */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const BASE=process.env.BASE||'http://localhost:8080/',DEPTH=+process.env.DEPTH||20;

const G={
 opera:`[Event "Paris"][White "Paul Morphy"][Black "Duke Karl / Count Isouard"][WhiteElo "2400"][BlackElo "1500"]
1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
 fool:`[White "A"][Black "B"][WhiteElo "1200"][BlackElo "1200"]
1. f3 e5 2. g4 Qh4# 0-1`,
 scholar:`[White "A"][Black "B"][WhiteElo "1200"][BlackElo "1200"]
1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`,
 legal:`[White "Legal"][Black "Saint Brie"][WhiteElo "1500"][BlackElo "1500"]
1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0`,
 fischer:`[Event "Rosenwald Memorial"][White "Donald Byrne"][Black "Robert James Fischer"][WhiteElo "2400"][BlackElo "2000"]
1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
 unsound:`[White "A"][Black "B"][WhiteElo "1500"][BlackElo "1500"]
1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Bxf7+ Kxf7 *`,
 unsound800:`[White "A"][Black "B"][WhiteElo "800"][BlackElo "800"]
1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Bxf7+ Kxf7 *`,
 unsound2400:`[White "A"][Black "B"][WhiteElo "2400"][BlackElo "2400"]
1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Bxf7+ Kxf7 *`,
 ruy:`[White "A"][Black "B"]
1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 *`,
 transp:`[White "A"][Black "B"]
1. Nf3 d5 2. d4 Nf6 3. c4 e6 *`,
 ruyOut:`[White "A"][Black "B"]
1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. h4 *`,
 great:`[FEN "5r2/8/p2k4/3n1B1R/5P2/3K3P/PP6/8 w - - 7 40"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
40. Ke4 Nf6+ *`,
 miss:`[FEN "5r2/8/p2k4/3n1B1R/5P2/3K3P/PP6/8 w - - 7 40"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
40. Ke4 a5 *`,
 stale:`[FEN "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
1. Qf7 1/2-1/2`,
 kpkBad:`[FEN "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
1. Kd5 *`,
 kpkGood:`[FEN "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
1. Kd6 *`,
 twoMates:`[FEN "k7/8/1K6/8/8/8/8/6RR w - - 0 1"][SetUp "1"][WhiteElo "1500"][BlackElo "1500"]
1. Rg8# 1-0`,
 shilling:`[White "A"][Black "B"][WhiteElo "1200"][BlackElo "1200"]
1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1`,
 /* partida do relatório RELATORIO_CHESSCOM.md (chess.com, blitz 180+2, 279 × 296), PGN exatamente como veio da API pública */
 karol:"[Event \"Live Chess\"]\n[Site \"Chess.com\"]\n[Date \"2026.12.10\"]\n[Round \"-\"]\n[White \"karol2150\"]\n[Black \"Felix2447\"]\n[Result \"0-1\"]\n[CurrentPosition \"r4rk1/ppp3pp/3pp3/7Q/3pP3/8/PPq3PP/n1K1R3 w - - 2 19\"]\n[Timezone \"UTC\"]\n[ECO \"C24\"]\n[ECOUrl \"https://www.chess.com/openings/Bishops-Opening-Berlin-Defense-3.d3-Bc5\"]\n[UTCDate \"2026.12.10\"]\n[UTCTime \"11:46:42\"]\n[WhiteElo \"279\"]\n[BlackElo \"296\"]\n[TimeControl \"180+2\"]\n[Termination \"Felix2447 won by checkmate\"]\n[StartTime \"11:46:42\"]\n[EndDate \"2026.12.10\"]\n[EndTime \"11:51:08\"]\n[Link \"https://www.chess.com/game/live/5e954eac-f48f-11f1-8fb8-9f671601000f\"]\n\n1. e4 {[%clk 0:03:01.4]} 1... e5 {[%clk 0:02:59.6]} 2. Bc4 {[%clk 0:03:00.6]} 2... Nf6 {[%clk 0:02:58.3]} 3. d3 {[%clk 0:02:57]} 3... Bc5 {[%clk 0:02:57.8]} 4. Bg5 {[%clk 0:02:56.2]} 4... Nc6 {[%clk 0:02:54.3]} 5. Bxf6 {[%clk 0:02:54.4]} 5... Qxf6 {[%clk 0:02:54.8]} 6. Qe2 {[%clk 0:02:44.3]} 6... d6 {[%clk 0:02:49.2]} 7. Nf3 {[%clk 0:02:41]} 7... Bd4 {[%clk 0:02:47.5]} 8. Nc3 {[%clk 0:02:37.5]} 8... O-O {[%clk 0:02:35.3]} 9. Nxd4 {[%clk 0:02:34.5]} 9... Nxd4 {[%clk 0:02:36.9]} 10. Qh5 {[%clk 0:02:22]} 10... Nxc2+ {[%clk 0:02:35.5]} 11. Kd1 {[%clk 0:02:20.4]} 11... Nxa1 {[%clk 0:02:37.4]} 12. Ne2 {[%clk 0:02:18.8]} 12... Be6 {[%clk 0:02:29.9]} 13. Bxe6 {[%clk 0:02:07.9]} 13... fxe6 {[%clk 0:02:30.8]} 14. Nd4 {[%clk 0:01:58.2]} 14... exd4 {[%clk 0:02:05.2]} 15. Re1 {[%clk 0:01:57.9]} 15... Qxf2 {[%clk 0:01:14.9]} 16. Re2 {[%clk 0:01:54.3]} 16... Qf1+ {[%clk 0:01:14.7]} 17. Re1 {[%clk 0:01:54.4]} 17... Qxd3+ {[%clk 0:01:12.7]} 18. Kc1 {[%clk 0:01:42.2]} 18... Qc2# {[%clk 0:01:13.6]} 0-1"};
const ONLY=process.env.ONLY||'';

const SEV={book:0,brilliant:0,great:0,best:0,excellent:1,good:2,tricky:2,inaccuracy:3,miss:4,mistake:4,blunder:5};
const R=[];const add=(id,name,expected,obtained,pass,extra={})=>{R.push({id,name,expected,obtained,pass:!!pass,...extra});console.log((pass?'PASS':'FAIL')+' '+id+' '+name+' → '+obtained)};
const ev=e=>!e?'–':e.m!=null?'#'+e.m:(e.cp>0?'+':'')+(e.cp/100).toFixed(2);
const mv=(r,i)=>r.san[i]+' = '+r.cls[i]+(r.det[i]?` (perda PE ${r.det[i].l.toFixed(3)}, antes ${r.det[i].b.toFixed(3)} → depois ${r.det[i].a.toFixed(3)}${r.det[i].cf!=null?', confiança '+r.det[i].cf:''})`:'');
const sideOf=(r,i,fenW)=>((fenW?0:0)+i)%2===0?'brancas':'pretas';

(async()=>{const b=await chromium.launch();const p=await b.newPage({bypassCSP:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('brutalchess2',JSON.stringify({acct:Date.now(),tour:1,name:'Teste'})));
 await p.goto(BASE,{waitUntil:'load'});await p.waitForTimeout(1500);

 /* ---------- regressão: PGN colado analisava outra partida (16/12) ---------- */
 const PG=await p.evaluate(([a,b])=>{const LG=__ev('loadGame'),SP=__ev('typeof pgnSplit==="function"?pgnSplit:(t=>[t])');const who=c=>c?c.header().White+'|'+c.history().slice(0,3).join(' ')+'|'+c.history().length:'null';
  return{one:who(LG(a)),ab:who(LG(a+'\n\n'+b)),ba:who(LG(b+'\n'+a)),glued:who(LG(b+a)),
   n:[SP(a).length,SP(b).length,SP(a+'\n'+b).length,SP(b+a+'\n'+b).length,SP('1. e4 e5 2. Nf3 Nc6 1-0\n\n1. d4 d5 2. c4 0-1').length,SP('[FEN "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1"][SetUp "1"]\n1. Kd6 *').length,SP('1. e4 {[%clk 0:03:00]} 1... e5 {[%clk 0:02:59]} 2. Nf3 *').length]}},[G.karol,G.opera]);
 add('P1','PGN: dois textos juntos nunca misturam cabeçalho de uma partida com lances de outra','sempre a 1ª partida inteira (cabeçalho e lances da mesma)',`só karol: ${PG.one} · karol+ópera: ${PG.ab} · ópera+karol: ${PG.ba} · colados: ${PG.glued}`,PG.one==='karol2150|e4 e5 Bc4|36'&&PG.ab===PG.one&&PG.ba==='Paul Morphy|e4 e5 Nf3|33'&&PG.glued===PG.ba);
 add('P2','PGN: contagem de partidas no texto','1,1,2,3,2,1,1',PG.n.join(','),PG.n.join(',')==='1,1,2,3,2,1,1');
 const ui=await p.evaluate(async([k,o])=>{const $=q=>document.querySelector(q),AN=__ev('AN'),who=()=>{const D=AN.data;return D?D.H.White+'|'+D.moves.slice(0,3).map(m=>m.san).join(' ')+'|'+D.moves.length:'nada'};const out={};
  const paste=(txt,at)=>{const t=$('#pgnIn');t.focus();t.setSelectionRange(at,at);const dt=new DataTransfer();dt.setData('text/plain',txt);const ok=t.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));if(ok)t.setRangeText(txt,at,at,'end')};
  const stop=()=>{AN.token++;__ev('APOOL').forEach(e=>e.cancel());__ev('POOL').forEach(e=>e.cancel())};
  location.hash='analise';await new Promise(r=>setTimeout(r,300));$('#anAdv').open=true;
  $('#pgnIn').value=o;$('#anGo').click();out.first=who();stop();$('#anNew').click();$('#anAdv').open=true;
  paste(k,0);out.field1=$('#pgnIn').value.slice(0,20);$('#anGo').click();out.second=who();stop();$('#anNew').click();$('#anAdv').open=true;
  paste(o,25);$('#anGo').click();out.third=who();stop();$('#anNew').click();$('#anAdv').open=true;
  $('#pgnIn').value=k+'\n\n'+o;$('#pgnIn').dispatchEvent(new Event('input',{bubbles:true}));const before=AN.token;$('#anGo').click();out.multi=[AN.token===before,$('#anErr').textContent,!$('#anMulti').hidden];
  const XC=__ev('XC'),c=__ev('loadGame')(o),gid=__ev('gidOf')(c.history({verbose:true}),c.header());XC[gid]={gid,cls:'d'.repeat(c.history().length),you:'w',pgn:o,cnt:{},best:[]};
  AN.pending={pgn:o,you:'w',noRec:true,xg:gid};__ev('VIEWS').analise.enter();await new Promise(r=>setTimeout(r,50));stop();$('#anNew').click();out.xg=AN.xg;delete XC[gid];
  $('#pgnIn').value='';return out},[G.karol,G.opera]);
 add('P3','Revisão: colar PGN no início do campo com a partida antiga → analisa a colada','karol2150 (36 lances), campo só com a colada',`antes ${ui.first} → depois ${ui.second} (campo: ${JSON.stringify(ui.field1)}) → colado no meio ${ui.third}`,ui.first==='Paul Morphy|e4 e5 Nf3|33'&&ui.second==='karol2150|e4 e5 Bc4|36'&&ui.field1.startsWith('[Event "Live Chess"]')&&ui.third==='Paul Morphy|e4 e5 Nf3|33');
 add('P4','Revisão: duas partidas no campo → avisa e não analisa nenhuma ao acaso','não inicia; mensagem; botão do Raio-X',`não iniciou=${ui.multi[0]} · "${ui.multi[1]}" · Raio-X visível=${ui.multi[2]}`,ui.multi[0]&&/2 partidas/.test(ui.multi[1])&&ui.multi[2]);
 add('P5','Revisão: partida do Raio-X cancelada não deixa AN.xg velho para a próxima','AN.xg = null',String(ui.xg),ui.xg===null);

 /* ---------- unidade: Pontos Esperados ---------- */
 const U=await p.evaluate(()=>{const EP=__ev('calculateExpectedPoints'),epS=__ev('epS'),clsLoss=__ev('clsLoss'),gm=__ev('gameMode'),WPL=__ev('WPL');const out={};
  let mono=true,bound=true;for(const r of [400,800,1200,1500,2000,2400,2800,3200])for(const m of ['bullet','blitz','rapid','classical','daily',undefined]){let prev=-1;for(let cp=-3000;cp<=3000;cp+=5){const v=EP({cp},r,m);if(!(v>=0&&v<=1))bound=false;if(v<prev-1e-12)mono=false;prev=v}}
  out.mono=mono;out.bound=bound;out.mid=EP({cp:0},1500,'rapid');
  out.mate=[EP({m:3},1500),EP({m:-2},1500),EP({cp:10000},800),EP({cp:-10000},800),EP({m:1},400,'bullet')];
  out.persp=[[-350,1500],[0,800],[120,2400],[999,1200]].map(([c,r])=>epS({cp:c},'w',r)+epS({cp:c},'b',r));out.perspM=epS({m:2},'w')+epS({m:2},'b');
  const B=[[0,1,'best'],[0.0001,0,'excellent'],[0.02,0,'excellent'],[0.02000001,0,'good'],[0.05,0,'good'],[0.05000001,0,'inaccuracy'],[0.10,0,'inaccuracy'],[0.10000001,0,'mistake'],[0.20,0,'mistake'],[0.20000001,0,'blunder'],[1,0,'blunder']];
  out.bounds=B.map(([l,bst,e])=>[l,e,clsLoss(l,!!bst)]);let ov=0;for(let k=0;k<20000;k++){const l=Math.random();const c=[l<=.02,l>.02&&l<=.05,l>.05&&l<=.10,l>.10&&l<=.20,l>.20].filter(Boolean).length;if(c!==1)ov++}out.overlap=ov;
  out.rating=[EP({cp:200},800),EP({cp:200},1500),EP({cp:200},2400),EP({cp:0},800)-EP({cp:-300},800),EP({cp:0},2400)-EP({cp:-300},2400)];
  out.modes=['60+0','180+2','600','1800+30','1/86400','',undefined,'300+3','900+10'].map(t=>[t,gm({TimeControl:t})]);
  out.mode5=[EP({cp:200},1500,'bullet'),EP({cp:200},1500,'blitz'),EP({cp:200},1500,'rapid'),EP({cp:200},1500,'classical'),EP({cp:200},1500,'daily')];
  out.neutral=[-60,-30,0,30,60].map(c=>Math.abs(EP({cp:c},900+900*2/7,'rapid')*100-WPL({cp:c})));/* fator 1 fica entre 900 (0,80) e 1800 (1,50) */out.piece=[EP({cp:320},900+900*2/7,'rapid')*100,WPL({cp:320})];
  out.junk=[EP(null,NaN),EP({cp:'x'},-5),EP({},1e9)];
  return out});
 add('U1','PE monotônico e limitado a [0,1] (8 ratings × 6 ritmos, −3000..+3000 cp)','monotônico e 0≤PE≤1',`monotônico=${U.mono}, limitado=${U.bound}, PE(0)=${U.mid}`,U.mono&&U.bound&&U.mid===.5,{cls:'–',ev:'−30,00..+30,00',persp:'quem joga'});
 add('U2','Mate e mate convertido','mate a favor=1, contra=0',U.mate.join(' / '),U.mate.join()==='1,0,1,0,1',{ev:'#3, #−2, ±100,00',persp:'quem joga'});
 add('U3','Perspectiva: PE(brancas)+PE(pretas)=1','1 para toda avaliação',U.persp.map(x=>x.toFixed(12)).join(' / ')+' / mate '+U.perspM,U.persp.every(x=>Math.abs(x-1)<1e-12)&&U.perspM===1,{persp:'brancas e pretas'});
 add('U4','Faixas da Classificação V2 nos limites e sem sobreposição','limite superior incluso; 1 faixa por perda',U.bounds.map(x=>x[0]+'→'+x[2]).join(', ')+`; sobreposições=${U.overlap}`,U.bounds.every(x=>x[1]===x[2])&&U.overlap===0,{cls:'todas'});
 add('U5','Rating: curva mais plana para rating menor','PE(+2)800<1500<2400 e perda 0→−3 menor no 800',U.rating.map(x=>x.toFixed(4)).join(' / '),U.rating[0]<U.rating[1]&&U.rating[1]<U.rating[2]&&U.rating[3]<U.rating[4]);
 add('U6','Ritmo pela tag TimeControl','60+0 bullet, 180+2 blitz, 600 rápida, 1800+30 clássica, 1/86400 diária, vazio rápida',U.modes.map(x=>`${x[0]}→${x[1]}`).join(', '),JSON.stringify(U.modes.map(x=>x[1]))===JSON.stringify(['bullet','blitz','rapid','classical','daily','rapid','rapid','blitz','rapid']));
 add('U7','Ritmo não muda a curva; com fator 1 e perto da igualdade ela é a do Lichess, e uma peça a mais pesa mais','5 ritmos iguais; até ±0,60 diferença <1e-9; +3,20 acima do Lichess',U.mode5.map(x=>x.toFixed(4)).join(' / ')+' · dif. máx '+Math.max(...U.neutral).toExponential(1)+' · +3,20: '+U.piece.map(x=>x.toFixed(1)).join(' contra '),U.mode5.every(x=>x===U.mode5[0])&&Math.max(...U.neutral)<1e-9&&U.piece[0]>U.piece[1]+5);
 add('U8','Entradas inválidas não quebram','número entre 0 e 1',U.junk.join(' / '),U.junk.every(x=>x>=0&&x<=1));

 /* ---------- unidade: detectores (avaliações sintéticas, regras exatas) ---------- */
 const S=await p.evaluate(()=>{const CC=__ev('classifyCore');
  const f=(o)=>({u:'a1a2',c:'w',book:0,recap:0,mate:0,sac:0,sk:1,thr:0,fc:0,n:20,...o}); /* sk/thr: atributos da v5 (sacrifício mantido após a melhor resposta; ameaça p/ Complicado) */
  const one=(F,evs,elo)=>CC(F,evs,elo||{w:1500,b:1500},'rapid');
  const out={};
  out.winSac=one([f({sac:5})],[{e:{cp:1500},best:'a1a2',lines:[{e:{cp:1500},pv:['a1a2']},{e:{cp:1400},pv:['b1b2']}]},{e:{cp:1500},lines:[]}]).cls[0];
  out.mateSac=one([f({sac:9})],[{e:{m:3},best:'a1a2',lines:[{e:{m:3},pv:['a1a2']},{e:{cp:40},pv:['b1b2']}]},{e:{m:2},lines:[]}]);
  out.pawnSac=one([f({sac:1})],[{e:{cp:30},best:'a1a2',lines:[{e:{cp:30},pv:['a1a2']},{e:{cp:-20},pv:['b1b2']}]},{e:{cp:30},lines:[]}]).cls[0];
  const rs=elo=>one([f({sac:3,give:3})],[{e:{cp:900},best:'a1a2',lines:[{e:{cp:900},pv:['a1a2']},{e:{cp:880},pv:['b1b2']}]},{e:{cp:900},lines:[]}],{w:elo,b:elo});
  out.r800=rs(800);out.r2400=rs(2400);
  const missEv=[{e:{cp:0},best:'a7a6',lines:[{e:{cp:0},pv:['a7a6']}]},{e:{cp:500},best:'c1c2',lines:[{e:{cp:500},pv:['c1c2']},{e:{cp:20},pv:['d1d2']}]},{e:{cp:20},lines:[]}];
  out.miss=one([f({c:'b',u:'h7h6'}),f({u:'d1d2'})],missEv).cls;
  const missEv2=[missEv[0],{e:{cp:500},best:'c1c2',lines:[{e:{cp:500},pv:['c1c2']},{e:{cp:20},pv:['d1d2']}]},{e:{cp:-300},lines:[]}];
  out.noMiss=one([f({c:'b',u:'h7h6'}),f({u:'e1e2'})],missEv2).cls;
  out.great=one([f({})],[{e:{cp:100},best:'a1a2',lines:[{e:{cp:100},pv:['a1a2']},{e:{cp:-200},pv:['b1b2']}]},{e:{cp:100},lines:[]}]).cls[0];
  out.notGreat=one([f({})],[{e:{cp:100},best:'a1a2',lines:[{e:{cp:100},pv:['a1a2']},{e:{cp:60},pv:['b1b2']}]},{e:{cp:100},lines:[]}]).cls[0];
  out.equiv=one([f({u:'b1b2'})],[{e:{cp:40},best:'a1a2',lines:[{e:{cp:40},pv:['a1a2']},{e:{cp:40},pv:['b1b2']}]},{e:{cp:40},lines:[]}]).cls[0];
  out.bookBad=one([f({book:1,u:'b1b2'})],[{e:{cp:0},best:'a1a2',lines:[{e:{cp:0},pv:['a1a2']}]},{e:{cp:-600},lines:[]}]).cls[0];
  out.bookOk=one([f({book:1})],[{e:{cp:20},best:'a1a2',lines:[{e:{cp:20},pv:['a1a2']}]},{e:{cp:20},lines:[]}]).cls[0];
  out.recap=one([f({sac:5,recap:1})],[{e:{cp:50},best:'a1a2',lines:[{e:{cp:50},pv:['a1a2']},{e:{cp:-300},pv:['b1b2']}]},{e:{cp:50},lines:[]}]).cls[0];
  /* S13: a linha do lance no MultiPV dizia +0,30, mas depois da melhor resposta a posição vale −0,50 → a perda é a de −0,50 (sem viés a favor de quem jogou) */
  const nb=one([f({u:'b1b2'})],[{e:{cp:30},best:'a1a2',lines:[{e:{cp:30},pv:['a1a2']},{e:{cp:30},pv:['b1b2']}]},{e:{cp:-50},lines:[]}]);
  const nb2=one([f({u:'b1b2'})],[{e:{cp:30},best:'a1a2',lines:[{e:{cp:30},pv:['a1a2']},{e:{cp:10},pv:['b1b2']}]},{e:{cp:-50},lines:[]}]);
  out.noBias={l:nb2.det[0].l,cls:nb2.cls[0],tie:nb.cls[0]};
  /* S14: lance fora do MultiPV, mas a posição seguinte vale o mesmo que a anterior → perda zero = melhor */
  out.zero=one([f({u:'c1c2'})],[{e:{cp:40},best:'a1a2',lines:[{e:{cp:40},pv:['a1a2']},{e:{cp:20},pv:['b1b2']}]},{e:{cp:40},lines:[]}]).cls[0];
  /* S15: lances de teoria não entram na precisão: mesma partida, com e sem a marca de livro no 1º lance */
  const evB=[{e:{cp:20},best:'a1a2',lines:[{e:{cp:20},pv:['a1a2']}]},{e:{cp:20},best:'h7h6',lines:[{e:{cp:20},pv:['h7h6']}]},{e:{cp:-200},lines:[]}];
  const FB2=b=>[f({book:b}),f({c:'b',u:'h7h6'}),f({u:'e1e2'})];
  const evB2=evB.slice(0,2).concat([{e:{cp:20},best:'d1d2',lines:[{e:{cp:20},pv:['d1d2']}]},{e:{cp:-200},lines:[]}]);
  const a0=one(FB2(0),evB2),a1=one(FB2(1),evB2);out.bookAcc={com:a0.acc.w,sem:a1.acc.w,cls:a1.cls[0],nW:a1.acc.w!=null};
  /* S16: lance de rei nunca é brilhante, mesmo com "sacrifício" e posição boa (o mesmo cenário dá brilhante com outra peça, ver S4) */
  const rk=p=>one([f({sac:3,u:'b1b2',p})],[{e:{cp:200},best:'a1a2',lines:[{e:{cp:200},pv:['a1a2']},{e:{cp:190},pv:['b1b2']}]},{e:{cp:190},lines:[]}],{w:1500,b:1500}).cls[0];
  out.king={k:rk('k'),n:rk('n')};
  return out});
 /* S17: em xeque, material que cai depois (garfo/espeto que já existia) não é sacrifício — posições reais */
 const SK=await p.evaluate(([pk])=>{const Chess=__ev('Chess'),AF=__ev('anFeats');const feat=(fen,sans)=>{const c=new Chess(fen),fens=[c.fen()],moves=[];for(const x of sans){const m=c.move(x);moves.push(m);fens.push(c.fen())}return AF({fens,moves,evs:[]})[0].sac};
  const g=__ev('loadGame')(pk),h=g.history({verbose:true}),c=new Chess(),fens=[c.fen()],moves=[];for(const m of h){c.move(m);moves.push(m);fens.push(c.fen())}const F=AF({fens,moves,evs:[]});
  return{kd1:F[20].sac,kd1san:moves[20].san,kg3:feat('8/pp3k2/8/5P2/1P3Rp1/7p/PB1r1K1P/8 w - - 2 36',['Kg3','Rxb2','Kxg4','Rxa2']),
   be6:feat('rn3r2/ppp2kp1/5q2/2bQpbp1/8/8/PPP2PPP/R3R1K1 b - - 0 14',['Be6','Qxc5','Na6','Qe3'])}},[G.karol]);
 add('S1','Sacrifício já ganhando totalmente não é brilhante','não brilhante (melhor)',S.winSac,S.winSac==='best',{fpfn:'evita FP de brilhante',ev:'+15,00',persp:'brancas'});
 add('S2','Sacrifício que dá mate forçado numa posição que sem ele seria igual é brilhante','brilhante',S.mateSac.cls[0]+' (confiança '+S.mateSac.det[0].cf+')',S.mateSac.cls[0]==='brilliant',{ev:'#3',persp:'brancas'});
 add('S3','Sacrifício de peão não é brilhante','não brilhante',S.pawnSac,S.pawnSac!=='brilliant',{fpfn:'evita FP',ev:'+0,30'});
 add('S4','Brilhante mais generoso para rating menor (v12): peça oferecida em posição já ganha','800: brilhante; 2400: não',`800 ${S.r800.cls[0]}, 2400 ${S.r2400.cls[0]}`,S.r800.cls[0]==='brilliant'&&S.r2400.cls[0]!=='brilliant',{ev:'+9,00 → +9,00'});
 add('S5','Chance perdida: rival erra e você volta ao nível anterior','pretas: capivarada; brancas: chance perdida',S.miss.join(', '),S.miss[0]==='blunder'&&S.miss[1]==='miss',{ev:'0,00 → +5,00 → +0,20',persp:'pretas erram, brancas perdem a chance'});
 add('S6','Não é chance perdida se você fica abaixo do nível anterior','brancas: erro/capivarada (não chance perdida)',S.noMiss.join(', '),S.noMiss[1]!=='miss'&&SEVX(S.noMiss[1])>=4,{fpfn:'evita FP de chance perdida',ev:'+5,00 → −3,00'});
 add('S7','Ótimo: lance único (2º melhor perde ≥0,15 PE)','ótimo',S.great,S.great==='great',{ev:'+1,00 vs 2º −2,00'});
 add('S8','Não é ótimo quando a alternativa é quase igual','melhor',S.notGreat,S.notGreat==='best',{fpfn:'evita FP de ótimo',ev:'+1,00 vs 2º +0,60'});
 add('S9','Lances equivalentes (mesma avaliação, mesma busca)','melhor',S.equiv,S.equiv==='best',{ev:'+0,40 = +0,40'});
 add('S10','Teoria com erro grave não vira "teoria"','capivarada',S.bookBad,S.bookBad==='blunder',{fpfn:'evita FP de teoria'});
 add('S11','Teoria correta','teoria',S.bookOk,S.bookOk==='book');
 add('S12','Recaptura não é brilhante','não brilhante',S.recap,S.recap!=='brilliant',{fpfn:'evita FP'});
 add('S13','Perda medida depois da melhor resposta (sem viés a favor de quem jogou)','perda = PE(+0,30) − PE(−0,50) ≈ 0,06 (antes: ≈ 0,015 pela linha +0,10 do MultiPV); empate na busca = melhor',`perda ${S.noBias.l.toFixed(4)} (${S.noBias.cls}); empatado: ${S.noBias.tie}`,S.noBias.l>0.04&&S.noBias.cls!=='best'&&S.noBias.tie==='best',{ev:'+0,30 → −0,50'});
 add('S14','Perda zero conta como melhor (0,00 PE)','melhor',S.zero,S.zero==='best',{ev:'+0,40 → +0,40'});
 add('S16','Lance de rei nunca é brilhante','rei: não brilhante; cavalo no mesmo cenário: brilhante',`rei ${S.king.k} · cavalo ${S.king.n}`,S.king.k!=='brilliant'&&S.king.n==='brilliant',{fpfn:'evita FP de brilhante'});
 add('S17','Em xeque, peça que cai por garfo/espeto não conta como sacrifício','11.Kd1 (karol), 36.Kg3 e 14…Be6: sacrifício <2',`${SK.kd1san} ${SK.kd1} · Kg3 ${SK.kg3} · Be6 ${SK.be6}`,SK.kd1san==='Kd1'&&SK.kd1<2&&SK.kg3<2&&SK.be6<2,{fpfn:'evita FP de brilhante'});
 add('S15','Lance de teoria fica fora da precisão','precisão das brancas muda quando o 1º lance é teoria',`com o lance: ${S.bookAcc.com} · sem (teoria): ${S.bookAcc.sem} · classe ${S.bookAcc.cls}`,S.bookAcc.cls==='book'&&S.bookAcc.sem<S.bookAcc.com,{ev:'1º lance 0 perda, 2º perde muito'});
 function SEVX(k){return SEV[k]??-1}
 /* ---------- nomes, códigos e ícones (v5) ---------- */
 const L=await p.evaluate(async()=>{const CN=__ev('CN'),CL=__ev('CL'),CLORD=__ev('CLORD'),CI=__ev('CLSICONS'),ic=__ev('ic');
  const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i.width>0);i.onerror=()=>r(false);i.src=CI.tricky});
  const d=document.createElement('div');d.innerHTML=ic('tricky');const t=d.firstChild.getAttribute('title')||'';
  return{names:['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder','tricky'].map(k=>CN[k]).join('|'),
   codes:CL.map((k,i)=>String.fromCharCode(97+i)+'='+k).join(' '),ord:CLORD.length===CL.length&&CL.every(k=>CLORD.includes(k)&&CI[k]),img,t,ver:__ev('CLSV')}});
 add('L1','Nomes do Chess.com em português (Gafe, Perdeu chance, Teórico, Complicado)','Brilhante|Ótimo|Melhor|Excelente|Bom|Teórico|Imprecisão|Erro|Perdeu chance|Gafe|Complicado',L.names,L.names==='Brilhante|Ótimo|Melhor|Excelente|Bom|Teórico|Imprecisão|Erro|Perdeu chance|Gafe|Complicado');
 add('L2','Códigos de 1 letra do Raio-X estáveis (classes antigas decodificam igual; tricky = k)','a=brilliant … j=blunder, k=tricky',L.codes,L.codes.startsWith('a=brilliant b=great c=best d=excellent e=good f=book g=inaccuracy h=mistake i=miss j=blunder')&&/k=tricky$/.test(L.codes)&&L.ord&&L.ver>=5);
 add('L3','Ícone do Complicado carrega e a dica diz que é aproximação','imagem ok + title com "aproximação"',`img=${L.img} · "${L.t.slice(0,60)}…"`,L.img&&/aproximação/.test(L.t));

 /* ---------- motor real ---------- */
 if(ONLY==='fast'){const pass=R.filter(x=>x.pass).length;console.log(`\n${pass}/${R.length} passaram (sem motor)`);if(errs.length)console.log('ERROS',errs);await b.close();process.exit(pass===R.length?0:1)}
 const id=await p.evaluate(async()=>{await __ev('SF18.load()');return await new Promise(res=>{const w=new Worker(__ev('SF18.url'));const L=[];w.onmessage=e=>{const s=String(e.data);L.push(s);if(s.startsWith('bestmove')){w.terminate();res(L.filter(x=>/^id name|NNUE evaluation|^bestmove/.test(x)))}};w.postMessage({js:__ev('SF18.js'),mod:__ev('SF18.mod')});w.postMessage('uci');w.postMessage('isready');w.postMessage('position startpos');w.postMessage('go depth 12')})});
 add('E1','Motor da revisão é o Stockfish 18 com a rede NNUE completa','id name Stockfish 18 + nn-c288c895ea92 (rede grande)',id.join(' | '),id.some(x=>/^id name Stockfish 18/.test(x))&&id.some(x=>/nn-c288c895ea92/.test(x)));
 const A={};const run=async(k,o={})=>{const t=Date.now();const r=await p.evaluate(([pg,d,o])=>__ev('anHeadless')(pg,{depth:d,...o}),[G[k],DEPTH,o]);if(!r||r.err)throw new Error(k+' '+JSON.stringify(r));console.log(`  ${k}: ${r.kind} ${r.secs}s (${((Date.now()-t)/1000).toFixed(1)}s)`);return r};
 for(const k of Object.keys(G))A[k]=await run(k);
 const ix=(r,i)=>mv(r,i),C=(r,i)=>r.cls[i];
 let r=A.opera;add('E2','Ópera (Morphy 1858): 16.Db8+ brilhante (Wikipedia: "queen sacrifice"); 13.Txd7 não (a melhor resposta 13...Cxd7 deixa 14.Bxe7 recuperar: troca, não sacrifício)','16.Qb8+ = brilhante; 13.Rxd7 ≠ brilhante',ix(r,24)+' · '+ix(r,30),C(r,24)!=='brilliant'&&C(r,30)==='brilliant',{ev:ev(r.ev[24])+' / '+ev(r.ev[30]),persp:'brancas',secs:r.secs});
 add('E3','Ópera: precisão (brancas ≥85 e acima das pretas) e erro só das pretas','brancas ≥85 > pretas; brancas sem erro/capivarada; pretas com ≥1',`brancas ${r.acc.w} · pretas ${r.acc.b} · erros brancas ${r.cls.filter((c,i)=>i%2===0&&SEV[c]>=4).length} · erros pretas ${r.cls.filter((c,i)=>i%2===1&&SEV[c]>=4).length}`,r.acc.w>=85&&r.acc.w>r.acc.b&&!r.cls.some((c,i)=>i%2===0&&SEV[c]>=4)&&r.cls.some((c,i)=>i%2===1&&SEV[c]>=4));
 add('E4','Ópera: mate e resposta forçada','16...Cxb8 (único lance) e 17.Td8# = melhor',ix(r,31)+' · '+ix(r,32),C(r,31)==='best'&&C(r,32)==='best',{persp:'pretas / brancas'});
 r=A.fool;add('E5','Mate do Louco: 2.g4?? capivarada mesmo estando na base de aberturas','2.g4 = capivarada; 2...Dh4# = melhor',ix(r,2)+' · '+ix(r,3),C(r,2)==='blunder'&&C(r,3)==='best',{ev:ev(r.ev[2])+' → '+ev(r.ev[3]),persp:'brancas erram'});
 r=A.scholar;add('E6','Mate do Pastor: 3...Cf6?? capivarada; 4.Dxf7# não é brilhante','3...Nf6 = capivarada; 4.Qxf7# = melhor',ix(r,5)+' · '+ix(r,6),C(r,5)==='blunder'&&C(r,6)==='best',{ev:ev(r.ev[5])+' → '+ev(r.ev[6]),persp:'pretas erram',fpfn:'mate com captura de peão não é brilhante'});
 r=A.legal;add('E7','Mate de Légal: 5.Cxe5!! brilhante, 5...Bxd1?? capivarada, 7.Cd5# melhor','brilhante / capivarada / melhor',ix(r,8)+' · '+ix(r,9)+' · '+ix(r,12),C(r,8)==='brilliant'&&C(r,9)==='blunder'&&C(r,12)==='best',{ev:ev(r.ev[8])+' / '+ev(r.ev[9])});
 r=A.fischer;add('E8','Byrne × Fischer 1956: 17...Be6!! brilhante','17...Be6 = brilhante',ix(r,33),C(r,33)==='brilliant',{ev:ev(r.ev[33]),persp:'pretas',secs:r.secs});
 add('E9','Byrne × Fischer: Fischer (pretas) mais preciso','precisão pretas > brancas',`brancas ${r.acc.w} · pretas ${r.acc.b}`,r.acc.b>r.acc.w);
 r=A.unsound;add('E10','Sacrifício incorreto 4.Bxf7+? não é brilhante','imprecisão/erro/capivarada',ix(r,6),SEV[C(r,6)]>=3&&C(r,6)!=='brilliant',{ev:ev(r.ev[6])+' → '+ev(r.ev[7]),fpfn:'evita FP de brilhante'});
 const l8=A.unsound800.det[6].l,l24=A.unsound2400.det[6].l;
 add('E11','Mesmo lance, rating 800 × 2400','perda menor e classificação igual ou mais branda no 800',`800: ${C(A.unsound800,6)} (${l8.toFixed(3)}) · 2400: ${C(A.unsound2400,6)} (${l24.toFixed(3)})`,l8<l24&&SEV[C(A.unsound800,6)]<=SEV[C(A.unsound2400,6)]);
 r=A.ruy;add('E12','Ruy Lopez (14 lances de teoria) = teoria','todos "teoria"',r.cls.join(' '),r.cls.every(c=>c==='book'));
 r=A.transp;add('E13','Transposição 1.Cf3 d5 2.d4 Cf6 3.c4 e6 (posição de Gambito da Dama) = teoria','todos "teoria"',r.cls.join(' '),r.cls.every(c=>c==='book'));
 r=A.ruyOut;add('E14','Saída da teoria: 6.h4 não é teoria','10 primeiros = teoria; 6.h4 ≠ teoria',r.cls.join(' '),r.cls.slice(0,10).every(c=>c==='book')&&r.cls[10]!=='book',{fpfn:'evita "qualquer lance inicial é teoria"'});
 r=A.great;add('E15','Ótimo: 40...Cf6+ (lance único após 40.Re4??) — puzzle Lichess','40.Ke4 = erro/capivarada; 40...Nf6+ = ótimo',ix(r,0)+' · '+ix(r,1),SEV[C(r,0)]>=4&&C(r,1)==='great',{ev:ev(r.ev[1])+' → '+ev(r.ev[2]),persp:'brancas erram, pretas punem'});
 r=A.miss;const pre=A.miss.det[1];add('E16','Chance perdida: 40...a5 depois de 40.Re4??','40...a5 = chance perdida',ix(r,1),C(r,1)==='miss',{ev:ev(r.ev[0])+' → '+ev(r.ev[1])+' → '+ev(r.ev[2]),persp:'pretas'});
 r=A.stale;add('E17','Afogamento: 1.Df7?? (mate em 1 disponível)','chance perdida (vitória jogada fora, sem ficar perdida) ou capivarada',ix(r,0),['miss','blunder'].includes(C(r,0)),{ev:ev(r.ev[0])+' → empate'});
 add('E18','Final de rei e peão (confirmado no tablebase): 1.Rd5?? empata; 1.Rd6 ganha','Kd5 = chance perdida ou capivarada; Kd6 = melhor',ix(A.kpkBad,0)+' · '+ix(A.kpkGood,0),['miss','blunder'].includes(C(A.kpkBad,0))&&C(A.kpkGood,0)==='best',{ev:ev(A.kpkBad.ev[0])+' → '+ev(A.kpkBad.ev[1])});
 r=A.twoMates;add('E19','Dois mates em 1 equivalentes: 1.Tg8# = melhor','melhor',ix(r,0),C(r,0)==='best');
 r=A.shilling;add('E20','Armadilha Blackburne-Shilling: erros dos dois lados','3...Cd4 imprecisão+, 4.Cxe5 imprecisão+, 5.Cxf7 capivarada, 7...Cf3# melhor',[5,6,8,13].map(i=>ix(r,i)).join(' · '),SEV[C(r,5)]>=3&&SEV[C(r,6)]>=3&&C(r,8)==='blunder'&&C(r,13)==='best',{persp:'pretas e brancas'});
 /* determinismo e cache */
 const det=await p.evaluate(async([pg,d])=>{__ev('EVC.clear()');const db=await __ev('EVDB.open()');if(db)await new Promise(r=>{const t=db.transaction('e','readwrite');t.objectStore('e').clear();t.oncomplete=r;t.onerror=r});const a=await __ev('anHeadless')(pg,{depth:d});__ev('EVC.clear()');if(db)await new Promise(r=>{const t=db.transaction('e','readwrite');t.objectStore('e').clear();t.oncomplete=r;t.onerror=r});const b=await __ev('anHeadless')(pg,{depth:d});const c=await __ev('anHeadless')(pg,{depth:d});return{same:JSON.stringify([a.cls,a.ev])===JSON.stringify([b.cls,b.ev]),cached:JSON.stringify([a.cls,a.ev])===JSON.stringify([c.cls,c.ev]),t:[a.secs,b.secs,c.secs]}},[G.legal,DEPTH]);
 add('E21','Determinismo: mesma partida 2× com cache limpo','classificações e avaliações idênticas',`idênticas=${det.same} (${det.t[0]}s / ${det.t[1]}s)`,det.same);
 add('E22','Cache persistente: 3ª rodada usa o cache','idêntica e ≥5× mais rápida',`idêntica=${det.cached}, ${det.t[1]}s → ${det.t[2]}s`,det.cached&&det.t[2]*5<=det.t[1]);

 const pass=R.filter(x=>x.pass).length;
 const md=[`# Bateria de testes — Revisão V2`,``,`Gerado por \`tests/analysis/run.js\` em ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC · motor ${A.opera.kind==='sf18'?'Stockfish 18 NNUE completo':'LITE (falha)'} · profundidade ${DEPTH} · ${pass}/${R.length} passaram.`,``,
  `Tempo por partida (3 workers, este contêiner): Ópera ${A.opera.secs}s · Byrne×Fischer ${A.fischer.secs}s.`,``,
  `| # | Teste | Esperado | Obtido | Aval. | Perspectiva | FP/FN | Resultado |`,`|---|---|---|---|---|---|---|---|`,
  ...R.map(x=>`| ${x.id} | ${x.name} | ${x.expected} | ${String(x.obtained).replace(/\|/g,'/')} | ${x.ev||'–'} | ${x.persp||'–'} | ${x.fpfn||'–'} | ${x.pass?'✅ passou':'❌ falhou'} |`),``,
  errs.length?`Erros de JS na página: ${errs.slice(0,5).join(' / ')}`:'Nenhum erro de JS na página.'];
 fs.writeFileSync(path.join(__dirname,'REPORT.md'),md.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({R,A},null,1));
 console.log(`\n${pass}/${R.length} passaram`);await b.close();process.exit(pass===R.length?0:1)})().catch(e=>{console.error(e);process.exit(2)});
