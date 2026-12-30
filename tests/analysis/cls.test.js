/* Testes de regressão do classificador puro (Node, sem navegador e sem motor): node tests/analysis/cls.test.js
   Cada teste cita o bug/regra (v5, 16/12/2026). Avaliações sintéticas + posições reais (chess.js). */
const {loadCls}=require('./bench/cls.js');const A=loadCls(),Chess=A.Chess;
const R=[];const t=(id,name,ok,got)=>{R.push(!!ok);console.log((ok?'PASS ':'FAIL ')+id+' '+name+(got!==undefined?' → '+got:''))};
const f=o=>({u:'a1a2',c:'w',p:'n',book:0,recap:0,mate:0,sac:0,sk:1,thr:0,fc:0,n:20,...o});
const one=(F,evs,elo,mode)=>A.classifyCore(F,evs,elo||{w:1500,b:1500},mode||'rapid');
const play=(sans,fen)=>{const c=new Chess(fen),fens=[c.fen()],moves=[];for(const s of sans){const m=c.move(s);if(!m)throw new Error('lance ilegal '+s);moves.push(m);fens.push(c.fen())}return{fens,moves}};
const mv=(fen,san)=>new Chess(fen).move(san);
/* Lichess (página pública lichess.org/page/accuracy): win% = 50+50·(2/(1+e^(−0,00368208·cp))−1), cp limitado a ±1000; acc = 103,1668·e^(−0,04354·Δ)−3,1669 (+1) */
const wl=cp=>{cp=Math.max(-1000,Math.min(1000,cp));return 50+50*(2/(1+Math.exp(-0.00368208*cp))-1)},al=d=>Math.max(0,Math.min(100,103.1668100711649*Math.exp(-0.04354415386753951*d)-3.166924740191411+1));

/* fórmula atual (v9): 103,1668·e^(−ACCK·perda)−3,1668, calibrada com a precisão oficial do Chess.com em 14 partidas (BENCH.md) */
const av=d=>Math.max(0,Math.min(100,103.1668*Math.exp(-A.ACCK*d)-3.1668));

/* ---- precisão ---- */
{const ev=[{e:{cp:0},best:'a1a2',lines:[{e:{cp:0},pv:['a1a2']}]},{e:{cp:-100},lines:[]}];const exp=av(wl(0)-wl(-100));
 const r1=one([f({u:'b1b2'})],ev,{w:400,b:400}),r2=one([f({u:'b1b2'})],ev,{w:2800,b:2800});
 t('A1','perda de um lance em win% sem rating (bug v4: usava a curva de PE com rating padrão, k×0,8, e inflava a precisão)',Math.abs(r1.acc.w-exp)<0.06,`${r1.acc.w} vs ${exp.toFixed(2)}`);
 t('A2','precisão não depende do rating de quem joga',r1.acc.w===r2.acc.w,`${r1.acc.w} / ${r2.acc.w}`)}
{const ev=[{e:{m:3},best:'a1a2',lines:[{e:{m:3},pv:['a1a2']}]},{e:{cp:900},lines:[]}];const r=one([f({u:'b1b2'})],ev);const exp=av(wl(1000)-wl(900));
 t('A3','perder mate em 3 mas ficar +9: perda pequena (bug v4: mate valia PE 1 e a perda virava ~6 pontos de win%)',Math.abs(r.acc.w-exp)<0.06&&r.acc.w>85,`${r.acc.w} (esperado ${exp.toFixed(1)})`)}
{const ev=[];for(let k=0;k<11;k++)ev.push({e:{cp:20},best:k%2?'h7h6':'a1a2',lines:[{e:{cp:20},pv:[k%2?'h7h6':'a1a2']}]});const F=[];for(let k=0;k<10;k++)F.push(f({c:k%2?'b':'w',u:k%2?'h7h6':'a1a2'}));
 const r=one(F,ev);t('A4','partida só com lances do motor = 100% para os dois lados',r.acc.w===100&&r.acc.b===100,`${r.acc.w} / ${r.acc.b}`)}

/* ---- Brilhante ---- */
const op=play(['e4','e5','Nf3','d6','d4','Bg4','dxe5','Bxf3','Qxf3','dxe5','Bc4','Nf6','Qb3','Qe7','Nc3','c6','Bg5','b5','Nxb5','cxb5','Bxb5+','Nbd7','O-O-O','Rd8','Rxd7','Rxd7']);
{const i=24,ev=op.fens.map(()=>({e:{cp:300},lines:[]}));ev[i+1]={e:{cp:510},lines:[{e:{cp:510},pv:['f6d7','g5e7','f8e7']}]};
 const F=A.clsFeats(op.fens,op.moves,ev,[]);
 t('B1','13.Txd7 (Ópera): a melhor resposta (13...Cxd7) deixa 14.Bxe7 recuperar na hora → não é sacrifício (bug v4: contava a resposta da partida, 13...Txd7)',F[i].sac<2||!F[i].sk,`sac ${F[i].sac}, sk ${F[i].sk}`);
 t('B2','sacKeep: toma e recupera no lance seguinte = 0',A.sacKeep(op.fens[i],op.moves[i],['f6d7','g5e7','f8e7'])===0)}
const gc=play(['Nf3','Nf6','c4','g6','Nc3','Bg7','d4','O-O','Bf4','d5','Qb3','dxc4','Qxc4','c6','e4','Nbd7','Rd1','Nb6','Qc5','Bg4','Bg5','Na4','Qa3','Nxc3','bxc3','Nxe4','Bxe7','Qb6','Bc4','Nxc3','Bc5','Rfe8+','Kf1','Be6']);
{const i=33;t('B3','17...Be6!! (Fischer): dama já atacada, podia fugir e foi deixada en prise → leftHang ≥2 (bug v4: só via a resposta ruim da partida)',A.leftHang(gc.fens[i],gc.moves[i])>=2,A.leftHang(gc.fens[i],gc.moves[i]));
 t('B4','17...Be6: melhor resposta 18.Dxc3 recusa a dama, que segue en prise → sacrifício mantido',A.sacKeep(gc.fens[i],gc.moves[i],['a3c3','b6c5','d4c5'])===1)}
{const fen='4k3/8/8/8/8/8/3q4/R3K3 w - - 0 1';t('B5','em xeque nada conta como peça deixada (resposta forçada)',A.leftHang(fen,mv(fen,'Kf1'))===0||new Chess(fen).in_check()&&A.leftHang(fen,mv(fen,'Kxd2'))<=0)}
{const base=[{e:{cp:200},best:'a1a2',lines:[{e:{cp:200},pv:['a1a2']},{e:{cp:190},pv:['b1b2']}]},{e:{cp:190},lines:[]}];
 const yes=one([f({sac:3,u:'b1b2'})],base,{w:1500,b:1500}).cls[0],no=one([f({sac:3,sk:0,u:'b1b2'})],base,{w:1500,b:1500}).cls[0];
 t('B6','mesmo cenário: brilhante só se o sacrifício continua depois da melhor resposta (sk)',yes==='brilliant'&&no!=='brilliant',`sk=1 ${yes} · sk=0 ${no}`)}
{const r=one([f({sac:5,u:'a1a2'})],[{e:{cp:-900},best:'a1a2',lines:[{e:{cp:-900},pv:['a1a2']},{e:{cp:-1200},pv:['b1b2']}]},{e:{cp:-900},lines:[]}]).cls[0];
 t('B7','sacrifício em posição perdida não é brilhante',r!=='brilliant',r)}

{const ev=[{e:{cp:996},best:'a1a2',lines:[{e:{cp:996},pv:['a1a2']},{e:{cp:579},pv:['b1b2']}]},{e:{cp:982},lines:[]}];const r=one([f({sac:2})],ev,{w:493,b:493}).cls[0];
 t('B8','rating 493, +9,96: sacrifício com a partida já ganha não é brilhante (bug v4: a curva plana do rating baixo dava PE 0,90 < 0,95 e não via "já ganha")',r!=='brilliant',r)}
/* ---- Material entregue no texto do coach (bug do dono: 19.e5!! da Imortal dizia "Entrega o peão", mas cai a torre de a1) ---- */
{const im=play(['e4','e5','f4','exf4','Bc4','Qh4+','Kf1','b5','Bxb5','Nf6','Nf3','Qh6','d3','Nh5','Nh4','Qg5','Nf5','c6','g4','Nf6','Rg1','cxb5','h4','Qg6','h5','Qg5','Qf3','Ng8','Bxf4','Qf6','Nc3','Bc5','Nd5','Qxb2','Bd6','Bxg1']);
 const fe=im.fens[im.fens.length-1],g=A.sacGiven(fe,['e4e5','b2a1','f1e2','b8a6','f5g7','e8d8','f3f6','g8f6','d6e7'],4);
 t('S1','19.e5!! (Imortal): entrega a torre de a1 (Dxa1+), não o peão que andou',g.length&&g[0].p==='r'&&g[0].sq==='a1'&&!g.some(x=>x.p==='p'),JSON.stringify(g));
 const g2=A.sacGiven(fe,['e4e5','b2a1','f1e2','b8a6','f5g7','e8d8','f3f6','g8f6','d6e7'],9);
 t('S2','Imortal 19.e5 até o mate: torre e dama entregues (22.Df6+ Cxf6)',g2[0].p==='q'&&g2[1].p==='r',JSON.stringify(g2));
 const f22=play(['e5','Qxa1+','Ke2','Na6','Nxg7+','Kd8'],fe).fens[6],g3=A.sacGiven(f22,['f3f6','g8f6','d6e7'],3);
 t('S3','22.Df6+!! (Imortal): entrega a dama de f6',g3.length===1&&g3[0].p==='q'&&g3[0].sq==='f6',JSON.stringify(g3))}
{const o=play(['e4','e5','Nf3','d6','d4','Bg4','dxe5','Bxf3','Qxf3','dxe5','Bc4','Nf6','Qb3','Qe7','Nc3','c6','Bg5','b5']);
 const fo=o.fens[o.fens.length-1],g=A.sacGiven(fo,['c3b5','c6b5','c4b5'],3);
 t('S4','10.Cxb5 (Ópera): entrega o cavalo de b5 (o peão recuperado não apaga o cavalo)',g.length===1&&g[0].p==='n'&&g[0].sq==='b5',JSON.stringify(g));
 const f16=play(['Nxb5','cxb5','Bxb5+','Nbd7','O-O-O','Rd8','Rxd7','Rxd7','Rd1','Qe6','Bxd7+','Nxd7'],fo).fens[12],g2=A.sacGiven(f16,['b3b8','d7b8','d1d8'],3);
 t('S5','16.Db8+!! (Ópera): entrega a dama de b8',g2.length===1&&g2[0].p==='q'&&g2[0].sq==='b8',JSON.stringify(g2));
 t('S6','troca de igual por igual não conta como entrega',A.sacGiven('4k3/8/8/3r4/8/8/3R4/4K3 w - - 0 1',['d2d5','e8e7'],2).length===0)}
/* ---- v10 (24/12/2026): sacrifício medido até a posição aquietar, "já ganho" pela melhor alternativa, sem avaliação = sem selo ---- */
{const fen='6rk/pp3p1p/2q5/3N4/6Q1/8/PP3PPP/6K1 w - - 0 1',m=mv(fen,'Qxg8+');
 t('V1','dama por torre que volta com garfo de cavalo (Dxg8+, Ce7+, Cxc6) não é sacrifício',A.sacInfo(fen,m)<2&&A.sacKeep(fen,m,['h8g8','d5e7','g8f8','e7c6','b7c6'])===0,`${A.sacInfo(fen,m)}`)}
{const fen='4k3/pp3ppp/8/8/5b2/8/PP3PPP/4K3 w - - 0 1',m=mv(fen,'g3');t('V2','peão g3 protegido por f2 ataca o bispo em f4: nada foi entregue',A.sacInfo(fen,m)<2&&A.leftHang(fen,m)<2,`${A.sacInfo(fen,m)}/${A.leftHang(fen,m)}`)}
{const fen='4k3/pp3ppp/4p3/3n4/8/2P5/PP3PPP/3RK3 w - - 0 1',m=mv(fen,'Rxd5');t('V3','torre por cavalo (qualidade) conta como sacrifício de 2',A.sacInfo(fen,m)===2,`${A.sacInfo(fen,m)}`)}
{const alt=(c2,o={})=>one([f({sac:5,u:'a1a2',...o})],[{e:{cp:900},best:'a1a2',lines:[{e:{cp:900},pv:['a1a2']}].concat(c2!=null?[{e:{cp:c2},pv:['b1b2']}]:[])},{e:{cp:900},lines:[]}]).cls[0];
 t('V4','sem o sacrifício a posição seria igual: brilhante, mesmo ficando ganha',alt(20)==='brilliant',alt(20));
 t('V5','sem o sacrifício já estava ganho: não é brilhante',alt(850)!=='brilliant',alt(850));
 t('V6','posição ganha e sem 2ª opção medida: na dúvida, não é brilhante',alt(null)!=='brilliant',alt(null));
 t('V7','único lance legal nunca é brilhante',alt(20,{n:1})!=='brilliant',alt(20,{n:1}))}
{const r=one([f({sac:3,u:'a1a2'})],[{e:{cp:-40},best:'a1a2',lines:[{e:{cp:-40},pv:['a1a2']},{e:{cp:-700},pv:['b1b2']}]},{e:{cp:-40},lines:[]}]).cls[0];t('V8','entrega única só para sobreviver é defesa, não brilhante',r!=='brilliant',r)}
{const E0={e:{cp:30},best:'a1a2',lines:[{e:{cp:30},pv:['a1a2']}]},r=one([f({u:'a1a2'}),f({c:'b',u:'h7h6'}),f({u:'b1b2',book:1})],[E0,null,{e:{cp:30},lines:[],gap:1},E0]);
 t('N1','sem avaliação antes ou depois: sem classe (nunca "Melhor")',r.cls[0]===null&&r.cls[1]===null&&r.cls[2]==='book',JSON.stringify(r.cls))}
{const w=(b,a,p)=>one([f({c:'b',u:'h7h6'}),f({u:'b1b2'})],[{e:{cp:p},lines:[]},{e:{cp:b},best:'a1a2',lines:[{e:{cp:b},pv:['a1a2']}]},{e:{cp:a},lines:[]}]).cls[1];
 t('M3','vitória oferecida que volta ao equilíbrio: Perdeu chance',w(420,20,10)==='miss',w(420,20,10));
 t('M4','posição ganha que continua ganha: não é chance perdida',w(700,420,20)!=='miss',w(700,420,20));
 t('M5','vantagem pequena que vira posição perdida: capivarada, não chance perdida',w(150,-600,20)==='blunder',w(150,-600,20));
 t('M6','ganha que vira perdida: capivarada',w(420,-600,20)==='blunder',w(420,-600,20))}
/* ---- Complicado (Tricky, aproximação) ---- */
{const fen='r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1';t('T1','ameaça: Cc7+ garfa rei e torre → fork',A.trkThreat(fen,mv(fen,'Nc7+'))==='fork',A.trkThreat(fen,mv(fen,'Nc7+')))}
{const p=play(['e4','e5','Bc4','Nc6']);const fen=p.fens[4];t('T2','ameaça: Dh5 ameaça Dxf7# → mate',A.trkThreat(fen,mv(fen,'Qh5'))==='mate',A.trkThreat(fen,mv(fen,'Qh5')))}
{const p=play(['e4','e5','Bc4','Nc6','Nf3','Nf6']);const fen=p.fens[6];t('T3','recuo (Bf1) nunca é ameaça',A.trkThreat(fen,mv(fen,'Bf1'))===0)}
{const fen='4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1';t('T4','isca: dama entregue (Dxd5? não; Dd4 atacada por nada) — lance quieto sem alvo não é ameaça',A.trkThreat(fen,mv(fen,'Qd2'))===0)}
const TE=(l2,l3)=>[{e:{cp:50},best:'a1a2',lines:[{e:{cp:50},pv:['a1a2']},{e:{cp:10},pv:['b1b2']}]},{e:{cp:20},lines:[{e:{cp:20},pv:['h7h6']},{e:{cp:l2},pv:['g7g6']}].concat(l3!=null?[{e:{cp:l3},pv:['f7f6']}]:[])}];
{const r=one([f({u:'b1b2',thr:'fork'})],TE(400,450));t('T5','Bom + garfo + 2ª e 3ª respostas do rival perdem muito → Complicado',r.cls[0]==='tricky',`${r.cls[0]} (perda ${r.det[0].l.toFixed(3)})`)}
{const r=one([f({u:'b1b2',thr:'fork'})],TE(40,60));t('T6','mesma ameaça, mas o rival tem várias defesas → continua Bom',r.cls[0]==='good',r.cls[0])}
{const r=one([f({u:'b1b2',thr:'fork'})],TE(400,30));t('T7','3ª resposta também segura → não é Complicado',r.cls[0]!=='tricky',r.cls[0])}
{const r=one([f({u:'b1b2',thr:0})],TE(400,450));t('T8','sem ameaça (thr=0) → não é Complicado',r.cls[0]==='good',r.cls[0])}
{const r=one([f({u:'b1b2',thr:'fork',recap:1})],TE(400,450));t('T9','recaptura nunca é Complicado',r.cls[0]!=='tricky',r.cls[0])}
{const r=one([f({u:'b1b2',thr:'fork',p:'k'})],TE(400,450));t('T10','lance de rei nunca é Complicado',r.cls[0]!=='tricky',r.cls[0])}
{const E=TE(400,450);E[0].best='b1b2';const r=one([f({u:'b1b2',thr:'fork'})],E);t('T11','o melhor lance continua Melhor (Complicado só sobre Bom/Imprecisão)',r.cls[0]==='best',r.cls[0])}
{const E=TE(400,450);E[0].e={cp:1500};E[0].lines[0].e={cp:1500};E[1].e={cp:1400};const r=one([f({u:'b1b2',thr:'fork'})],E);t('T12','posição já decidida (PE ≥0,95) → não é Complicado',r.cls[0]!=='tricky',r.cls[0])}

{const r=one([f({u:'b1b2',thr:'fork',p:'r',x:5})],TE(400,450));t('T13','troca (torre toma torre) nunca é Complicado',r.cls[0]!=='tricky',r.cls[0])}
/* ---- Rating baixo: o erro não vira imprecisão (v11) ---- */
{const w=(a,b,r,md)=>A.epS({cp:a},'w',r,md)-A.epS({cp:b},'w',r,md);
 t('R1','rating 700, blitz: +0,33 → −1,43 é erro',w(33,-143,700,'blitz')>.10,w(33,-143,700,'blitz').toFixed(3));
 t('R2','rating 400, bullet: 0 → −3,5 é capivarada',w(-13,-360,400,'bullet')>.20,w(-13,-360,400,'bullet').toFixed(3));
 t('R3','rating maior continua mais exigente',w(33,-143,2200,'rapid')>w(33,-143,700,'rapid'))}
/* ---- Perdeu chance / versão ---- */
{const ev=[{e:{cp:0},best:'a7a6',lines:[{e:{cp:0},pv:['a7a6']}]},{e:{cp:500},best:'c1c2',lines:[{e:{cp:500},pv:['c1c2']},{e:{cp:20},pv:['d1d2']}]},{e:{cp:20},lines:[]}];
 const r=one([f({c:'b',u:'h7h6'}),f({u:'d1d2'})],ev);t('M1','Perdeu chance: rival erra (0→+5) e você devolve (+0,2)',r.cls[1]==='miss',r.cls.join(','))}
/* ---- v12: escala da avaliação, brilhante para rating baixo, Ótimo depois de erro ---- */
{const xs=[];for(let c=-4000;c<=4000;c+=10)xs.push(A.epS({cp:c},'w',700,'rapid'));
 t('E1','a conversão da avaliação só cresce e é simétrica',xs.every((x,i)=>!i||x>=xs[i-1])&&xs.every((x,i)=>Math.abs(x+xs[xs.length-1-i]-1)<1e-9));
 t('E2','uma peça a mais vale mais que na escala crua',A.epS({cp:320},'w',2400,'rapid')>.9,A.epS({cp:320},'w',2400,'rapid').toFixed(3))}
{/* torre em e1 vai a e5, onde o peão de d6 a toma */const fen='r5k1/5ppp/3p4/8/8/8/5PPP/4R1K1 w - - 0 1',P=play(['Re5'],fen),ln=c=>[{e:{cp:c},best:'e1e5',lines:[{e:{cp:c},pv:['e1e5']},{e:{cp:c-20},pv:['g1f1']}]},{e:{cp:c},lines:[]}];
 const w=(c,r)=>{const ev=ln(c);return A.classifyCore(A.feats(P.fens,P.moves,ev,[0]),ev,{w:r,b:r},'rapid').cls[0]};
 t('B21','rating 700: melhor lance que entrega a torre é brilhante, mesmo já ganhando',w(900,700)==='brilliant',w(900,700));
 t('B22','rating 2000: em posição ganha continua não sendo',w(900,2000)!=='brilliant',w(900,2000));
 t('B23','rating 700: em posição pior não é brilhante',w(-300,700)!=='brilliant',w(-300,700))}
{const fen='r5k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',P=play(['Re5'],fen),ev=[{e:{cp:300},best:'e1e5',lines:[{e:{cp:300},pv:['e1e5']},{e:{cp:280},pv:['g1f1']}]},{e:{cp:300},lines:[]}];
 const c=A.classifyCore(A.feats(P.fens,P.moves,ev,[0]),ev,{w:700,b:700},'rapid').cls[0];t('B24','rating 700: sem peça oferecida não há brilhante',c!=='brilliant',c)}
{const w=p=>one([f({c:'b',u:'h7h6'}),f({u:'a1a2'})],[{e:{cp:p},lines:[]},{e:{cp:250},best:'a1a2',lines:[{e:{cp:250},pv:['a1a2']},{e:{cp:190},pv:['b1b2']}]},{e:{cp:250},lines:[]}],{w:700,b:700}).cls[1];
 t('G1','depois de erro grande do rival, o melhor lance é Ótimo',w(0)==='great',w(0));
 t('G2','sem erro do rival, a mesma diferença é só Melhor',w(245)==='best',w(245))}
/* ---- v13: cobrança por rating, teoria e perda sem material ---- */
{const w=r=>A.epS({cp:60},'w',r)-A.epS({cp:-60},'w',r),v=[400,900,1300,1800,2200,3000,3500].map(w);
 t('P1','a mesma queda custa mais quanto maior o rating',v.every((x,i)=>!i||x>=v[i-1])&&v[6]>2*v[0],v.map(x=>x.toFixed(3)).join(' '))}
{const w=r=>one([f({book:1,u:'b1b2'})],[{e:{cp:30},best:'a1a2',lines:[{e:{cp:30},pv:['a1a2']}]},{e:{cp:-20},lines:[]}],{w:r,b:r}).cls[0];
 t('P2','lance de teoria é teoria em qualquer rating',w(500)==='book'&&w(3000)==='book',w(500)+' '+w(3000))}
{const w=(lm,a)=>one([f({u:'b1b2',lm})],[{e:{cp:0},best:'a1a2',lines:[{e:{cp:0},pv:['a1a2']}]},{e:{cp:a},lines:[]}],{w:1500,b:1500}).cls[0];
 t('P3','perda grande sem perder material é erro; perdendo, é capivarada',w(0,-240)==='mistake'&&w(1,-240)==='blunder',w(0,-240)+' '+w(1,-240));
 t('P4','partida jogada fora de uma vez é capivarada mesmo sem perder material',w(0,-900)==='blunder',w(0,-900))}
{const fen='4k3/8/8/3p4/8/8/4P3/3QK3 w - - 0 1',P=play(['Qxd5'],fen);
 const F=A.feats(P.fens,P.moves,[{},{lines:[{pv:['e8e7']}]}],[0])[0];
 t('P5','ganhar um peão não é perder material',F.lm===0,F.lm);
 const r='4k3/8/3r4/8/8/8/4P3/3QK3 w - - 0 1',Q=play(['Qd5'],r),H=A.feats(Q.fens,Q.moves,[{},{lines:[{pv:['d6d5']}]}],[0])[0];t('P6','deixar a dama é perder material',H.lm===1,H.lm)}
{const w=(p,x)=>one([f({sac:5,p,x})],[{e:{cp:60},best:'a1a2',lines:[{e:{cp:60},pv:['a1a2']},{e:{cp:-60},pv:['b1b2']}]},{e:{cp:60},lines:[]}],{w:2000,b:2000}).cls[0];
 t('P7','peão que captura deixando outra peça atacada é troca de golpes, não brilhante',w('n',0)==='brilliant'&&w('p',3)!=='brilliant',w('n',0)+' '+w('p',3))}
/* 30/12: cavalo de b5 atacado por a4 e sem fuga toma um peão antes de cair: não é sacrifício (partida do gustavo) */
{const d=(fen,san)=>{const P=play([san],fen);return A.feats(P.fens,P.moves,[{},{}],[0])[0].dm};
 t('S1','peça já perdida não é sacrifício',d('r1b2rk1/ppp1qppp/3p1n2/1n2p3/P3P3/2PP4/1P3PP1/RNQ1KB1R b KQ - 0 12','Nxc3')===1);
 t('S2','peça com casa segura que mesmo assim se entrega continua valendo',d('r1b2rk1/ppp1qppp/3p1n2/1n2p3/4P3/2PP4/1P3PP1/RNQ1KB1R b KQ - 0 12','Nxc3')===0)}
t('V1','CLS_VERSION subiu (≥5): classes antigas do Raio-X são recalculadas',A.CLSV>=5,A.CLSV);
const pass=R.filter(Boolean).length;console.log(`\n${pass}/${R.length} passaram (classificador puro, Node)`);process.exit(pass===R.length?0:1);
