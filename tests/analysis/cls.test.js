/* Testes do classificador puro (Node, sem navegador e sem motor): node tests/analysis/cls.test.js
   As regras (v16 a v18, 30/12/2026) vêm dos selos do Chess.com em partidas revisadas; aqui cada regra tem um caso que a fixa. Números em docs/architecture/MOTOR_DE_CONHECIMENTO.md, D12 a D14.
   Avaliações sintéticas, posições montadas à mão e partidas públicas. */
const {loadCls}=require('./bench/cls.js');const A=loadCls(),Chess=A.Chess,CC=require('./bench/ccbench.js');
const EV=JSON.parse(require('fs').readFileSync(__dirname+'/bench/evals.json','utf8'));
const R=[];const t=(id,name,ok,got)=>{R.push(!!ok);console.log((ok?'PASS ':'FAIL ')+id+' '+name+(got!==undefined?' → '+got:''))};
const f=o=>({u:'a1a2',c:'w',p:'n',book:0,recap:0,mate:0,x:0,n:20,chk:0,off:null,low:0,drop:0,q1:0,...o});
const play=(sans,fen)=>{const c=new Chess(fen),fens=[c.fen()],moves=[];for(const s of sans){const m=c.move(s);if(!m)throw new Error('lance ilegal '+s);moves.push(m);fens.push(c.fen())}return{fens,moves}};
const run=(F,evs,r=1000)=>A.classifyCore(F,evs,{w:r,b:r},'rapid');
const E=(cp,best='a1a2',alt)=>({e:typeof cp==='number'?{cp}:cp,best,lines:[{e:typeof cp==='number'?{cp}:cp,pv:[best]}].concat(alt!=null?[{e:typeof alt==='number'?{cp:alt}:alt,pv:['b1b2']}]:[])});
/* um lance: avaliação antes, depois (brancas) e, se houver, da 2ª opção; o lance é o do motor quando o.u não muda */
const one=(before,after,o={},alt,r)=>{const x=run([f(o)],[E(before,'a1a2',alt),E(after,'h7h6')],r);return x.det[0].forced?'forced':x.cls[0]};
/* idem com o lance anterior do rival, que leva a avaliação de p para before */
const two=(p,before,after,o={},alt,r)=>run([f({c:'b',u:'h7h6'}),f(o)],[E(p,'g7g6'),E(before,'a1a2',alt),E(after,'h7h6')],r).cls[1];
/* avaliação que deixa quem joga com x pontos esperados */
const cpOf=(x,r=1000)=>{let a=-4000,b=4000;for(let i=0;i<60;i++){const m=(a+b)/2;A.epS({cp:m},'w',r)<x?a=m:b=m}return a};

/* ---- pontos esperados ---- */
{const xs=[];for(let c=-4000;c<=4000;c+=10)xs.push(A.epS({cp:c},'w',700));
 t('E1','a curva só cresce, é simétrica e vale meio ponto no zero',xs.every((x,i)=>!i||x>=xs[i-1])&&xs.every((x,i)=>Math.abs(x+xs[xs.length-1-i]-1)<1e-9)&&A.epS({cp:0},'w',2000)===.5);
 t('E2','mate vale 1 ou 0, dos dois lados',A.epS({m:4},'w',900)===1&&A.epS({m:4},'b',900)===0&&A.epS({cp:-10000},'b',900)===1);
 const w=r=>A.epS({cp:60},'w',r)-A.epS({cp:-60},'w',r),v=[400,1000,1300,1800,2200,2500,2600,3300].map(w);
 t('E3','a mesma queda custa mais quanto maior o rating; até 1000 e depois de ~2500 fica parada',v[0]===v[1]&&v[1]<v[2]&&v[2]<v[3]&&v[3]<v[4]&&v[4]<v[5]&&v[6]===v[7]&&v[7]>2*v[0],v.map(x=>x.toFixed(3)).join(' '))}
{const k=(l,r)=>one(cpOf(.6,r),cpOf(.6-l,r),{u:'b1b2',low:-3},null,r),L=[.01,.03,.07,.15,.25],q='excellent good inaccuracy mistake blunder';
 t('E4','faixas públicas do Chess.com: 0,02 · 0,05 · 0,10 · 0,20',[800,1500,2400].every(r=>L.map(l=>k(l,r)).join(' ')===q),L.map(l=>k(l,800)).join(' '));
 t('E5','lance que não perde nada é Melhor mesmo não sendo o do motor',one(50,60,{u:'b1b2'})==='best')}

/* ---- precisão ---- */
{const evs=[...Array(11)].map((_,i)=>E(20,i%2?'h7h6':'a1a2')),F=[...Array(10)].map((_,i)=>f({c:i%2?'b':'w',u:i%2?'h7h6':'a1a2'})),r=run(F,evs);
 t('A1','só lances do motor: 100 para os dois lados',r.acc.w===100&&r.acc.b===100,r.acc.w+' / '+r.acc.b)}
{const a=r=>run([f({u:'b1b2'})],[E(0),E(-100,'h7h6')],r).acc.w;t('A2','a precisão não depende do rating',a(400)===a(2800),a(400)+' / '+a(2800))}
{const p=[0,-30,-60,-120,-250,-500].map(c=>run([f({u:'b1b2'})],[E(0),E(c,'h7h6')]).det[0].pt);t('A3','quanto maior a queda, menos o lance vale',p.every((x,i)=>!i||x<p[i-1])&&p[0]===100,p.map(x=>Math.round(x)).join(' '))}
{const evs=[E(0),E(-200,'h7h6'),E(-200),E(-200,'h7h6')],F=n=>[f({u:'b1b2'}),f({c:'b',u:'h7h6'}),f({n})],a=run(F(1),evs),b=run(F(20),evs);
 t('A4','lance forçado não recebe selo nem entra na média',a.cls[2]===null&&a.det[2].forced===1&&a.det[2].pt===null&&a.acc.w<b.acc.w,a.acc.w+' × '+b.acc.w)}
{const e=EV.opera,P=play(e.san),r=A.classifyCore(A.clsFeats(P.fens,P.moves,e.evs,e.san.map((_,i)=>i<5?1:0)),e.evs,{w:800,b:800},'rapid');
 t('A5','Partida da Ópera: Chess.com deu 98,8 e 70,4; aqui a até 3 pontos',Math.abs(r.acc.w-98.8)<3&&Math.abs(r.acc.b-70.4)<3,r.acc.w+' / '+r.acc.b);
 t('B1','Partida da Ópera: os três brilhantes do Chess.com (10.Cxb5, 13.Txd7, 16.Db8+) e nenhum outro',r.cls.map((k,i)=>k==='brilliant'?e.san[i]:0).filter(Boolean).join()==='Nxb5,Rxd7,Qb8+',r.cls.map((k,i)=>k==='brilliant'?e.san[i]:0).filter(Boolean).join())}

/* ---- mate forçado antes ou depois ---- */
{const w=(a,b)=>one(a,b,{u:'b1b2'});
 t('T1','mate em 3 mantido no ritmo é Melhor; mais lento é Ótimo; bem mais lento é Bom',w({m:3},{m:2})==='best'&&w({m:3},{m:4})==='excellent'&&w({m:3},{m:9})==='good',[w({m:3},{m:2}),w({m:3},{m:4}),w({m:3},{m:9})].join(' '));
 t('T2','perder um mate em até 3 é chance perdida, mesmo ficando ganho',w({m:2},900)==='miss'&&w({m:3},900)==='miss',w({m:3},900));
 t('T3','perder um mate longo ficando ganho segue a faixa de perda, nunca Melhor',['excellent','good'].includes(w({m:9},2500)),w({m:9},2500));
 t('T4','levar mate em até 3 numa posição viva é erro grave',w(0,{m:-2})==='blunder',w(0,{m:-2}));
 t('T5','levar mate já estando perdido não vira erro grave',w(-900,{m:-6})!=='blunder'&&w({m:-3},{m:-3})==='best',w(-900,{m:-6})+' '+w({m:-3},{m:-3}));
 t('T6','xeque-mate no tabuleiro é Melhor',one({m:1},10000,{mate:1})==='best')}

/* ---- brilhante: posições montadas ---- */
const off=(fen,san)=>A.MATL.oferta(fen,new Chess(fen).move(san)),cl=(fen,san,b,a,alt,r)=>{const P=play([san],fen),u=P.moves[0].from+P.moves[0].to,s=P.moves[0].color==='w'?1:-1,x=c=>typeof c==='number'?c*s:{m:c.m*s},ev=[E(x(b),u,alt==null?null:x(alt)),E(x(a),'h7h6')];return A.classifyCore(A.clsFeats(P.fens,P.moves,ev,[0]),ev,{w:r,b:r},'rapid').cls[0]};
{/* a torre vai a e5, onde o peão de d6 a toma; o rival tem três peças */const F='rn1r2k1/5ppp/3p4/8/8/8/5PPP/4R1K1 w - - 0 1';
 t('B2','melhor lance que entrega a torre, abaixo de 1200: brilhante mesmo já ganhando',cl(F,'Re5',900,900,880,700)==='brilliant',cl(F,'Re5',900,900,880,700));
 t('B3','de 1200 para cima também, mesmo que outro lance vença',cl(F,'Re5',900,900,880,1500)==='brilliant',cl(F,'Re5',900,900,880,1500));
 const G='rn4k1/5ppp/3p4/8/8/2N5/5PPP/1N1RR1K1 w - - 0 1';t('B4','quem já vence e segue na frente em material depois de entregar a peça não ganha brilhante; com o jogo em aberto, ganha',[700,1500].every(r=>cl(G,'Re5',900,900,300,r)!=='brilliant'&&cl(G,'Re5',60,60,-90,r)==='brilliant'),'a1 '+off(G,'Re5').a1);
 t('B5','em posição pior não é',cl(F,'Re5',-300,-300,-320,700)!=='brilliant',cl(F,'Re5',-300,-300,-320,700));
 t('B6','lance que não entrega nada não é',cl(F,'Rb1',900,900,880,700)!=='brilliant'&&off(F,'Rb1')===null)}
{/* cavalo atacado pelo peão de a4 e sem casa toma um peão antes de cair */const F='r1bq1rk1/ppp2ppp/3p4/1n2p3/P3P3/2PP4/1P3PPP/RNBQKB1R b KQ - 0 12',o=off(F,'Nxc3');
 t('B7','peça sem fuga que leva um peão antes de cair não é sacrifício',cl(F,'Nxc3',100,100,50,700)!=='brilliant',JSON.stringify(o));
 const G='r1bq1rk1/ppp2ppp/3p4/1n2p3/4P3/2PP4/1P3PPP/RNBQKB1R b KQ - 0 12';t('B8','a mesma captura com o cavalo livre é oferta de verdade',!!off(G,'Nxc3')&&off(G,'Nxc3').min<=0,JSON.stringify(off(G,'Nxc3')))}
{const F='4k3/pp3ppp/2n5/3r4/8/2P5/PP3PPP/3RK3 w - - 0 1';t('B9','troca de peças iguais não é oferta',off(F,'Rxd5')===null||off(F,'Rxd5').net<=0,JSON.stringify(off(F,'Rxd5')))}
{const F='6rk/pp3p1p/2q5/3N4/6Q1/8/PP3PPP/6K1 w - - 0 1';t('B10','dama por torre que volta com garfo de cavalo não é brilhante',cl(F,'Qxg8+',600,600,300,700)!=='brilliant',cl(F,'Qxg8+',600,600,300,700))}
{const F='4k3/P7/8/8/8/8/8/4K3 w - - 0 1',G='r3k3/8/8/8/8/8/8/4K2r w - - 0 1';const H='3r2k1/ppp2ppp/8/8/3N4/8/PPP2PPP/R3K3 w - - 0 1';t('B11','promoção nunca é oferta; o rei só oferece quando deixa outra peça para trás',off(F,'a8=Q+')===null&&off(G,'Kd2')===null&&off(H,'Kf1').k===2,JSON.stringify(off(H,'Kf1')))}
{const r=(F,san,v=150)=>[700,1500].map(x=>cl(F,san,v,v,v-60,x)==='brilliant').join();
 const P='r3q2k/4p3/n7/5N2/8/8/8/4R2K w - - 0 1';t('B13','peça presa: tomar o cavalo abre a coluna e custa a dama. Só conta como sacrifício abaixo de 1200',r(P,'Nd6')==='true,false'&&off(P,'Nd6').pago===1,r(P,'Nd6'));
 const T='1rn3k1/ppp5/4p3/3p3b/8/2N5/PPP5/R3K2R w - - 0 1';t('B14','troca: o bispo de h5 já podia ser tomado antes. Só conta abaixo de 1200',r(T,'Nxd5')==='true,false'&&off(T,'Nxd5').pago===1,r(T,'Nxd5'));
 const D='3qr1k1/5ppp/8/8/5B2/8/5PPP/4R1K1 w - - 0 1';t('B15','defensor desviado: a torre de e8 só cai porque a dama aceitou o bispo. É sacrifício em qualquer rating',r(D,'Bc7')==='true,true'&&off(D,'Bc7').pago===0,r(D,'Bc7'));
 const U='6k1/5ppp/3p4/3n4/8/8/5PPP/4R1K1 w - - 0 1';t('B16','rival com uma peça só no tabuleiro: não é brilhante, a não ser com mate em jogo',r(U,'Re5')==='false,false'&&cl(U,'Re5',{m:4},{m:3},100,1500)==='brilliant',r(U,'Re5'));
 t('B17','com mate forçado, se outro lance também dá mate no mesmo ritmo, não é; se demora mais, é',cl(U,'Re5',{m:4},{m:3},{m:5},1500)!=='brilliant'&&cl(U,'Re5',{m:2},{m:1},{m:4},1500)==='brilliant',cl(U,'Re5',{m:4},{m:3},{m:5},1500))}
{/* o bispo de g5 já estava atacado e o rival jogou outra coisa */const P=play(['a6','b3'],'rn2k3/ppp5/7p/6B1/8/8/PPP5/R3K3 b - - 0 1'),ev=[E(60,'a7a6'),E(60,'b2b3',20),E(60,'h7h6')],q=x=>A.classifyCore(A.clsFeats(P.fens,P.moves,ev,[0,0]),ev,{w:x,b:x},'rapid').cls[1];
 t('B18','de 1200 para cima, manter uma oferta que o rival já recusou não é brilhante de novo',q(700)==='brilliant'&&q(1500)!=='brilliant',q(700)+' '+q(1500))}
{/* 5.Cxe5: se o peão toma o cavalo, a dama ganha o bispo de g4; a oferta de verdade é a dama */const F='rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',o=off(F,'Nxe5');
 t('B19','Mate de Légal: a peça que andou está paga, a dama deixada para trás não. Vale em qualquer rating',o.k===2&&o.v===9&&[700,1500].every(r=>cl(F,'Nxe5',185,192,60,r)==='brilliant'),JSON.stringify(o))}
{const e=EV.century,P=play(e.san),r=A.classifyCore(A.clsFeats(P.fens,P.moves,e.evs,e.book),e.evs,e.elo,e.mode),b=r.cls.map((k,i)=>k==='brilliant'?e.san[i]:0).filter(Boolean);
 t('B12','Partida do Século: 11...Ca4 e 17...Be6 são brilhantes',b.includes('Na4')&&b.includes('Be6'),b.join())}

/* ---- excelente (great) ---- */
t('G1','aproveitar um erro grande do rival é Excelente',two(0,250,250,{},190)==='great',two(0,250,250,{},190));
t('G2','sem erro do rival e com alternativa igual é só Melhor',two(245,250,250,{},235)==='best',two(245,250,250,{},235));
t('G3','único lance que segura a vantagem é Excelente',one(60,60,{},-120)==='great',one(60,60,{},-120));
t('G4','se a alternativa também vence, é só Melhor',one(900,900,{},300)==='best',one(900,900,{},300));
t('G5','recaptura nunca é Excelente',one(60,60,{recap:1},-300)==='best',one(60,60,{recap:1},-300));
t('G6','em posição perdida não há Excelente',one(-400,-400,{},-900)==='best',one(-400,-400,{},-900));
t('G7','sair de xeque com até duas opções não é Excelente',one(60,60,{chk:1,n:2},-300)==='best',one(60,60,{chk:1,n:2},-300));

/* ---- chance perdida, erro e erro grave ---- */
t('M1','rival erra e você devolve: chance perdida',two(0,400,20,{u:'d1d2'})==='miss',two(0,400,20,{u:'d1d2'}));
t('M2','a mesma queda sem erro do rival não é chance perdida',two(400,400,20,{u:'d1d2',low:-3})!=='miss',two(400,400,20,{u:'d1d2',low:-3}));
t('M3','rival erra um pouco e você perde peça e o jogo: erro grave',two(60,200,-500,{u:'d1d2',low:-3})==='blunder',two(60,200,-500,{u:'d1d2',low:-3}));
t('P1','queda grande sem perder material é erro; perdendo, é erro grave',one(0,-240,{u:'b1b2'})==='mistake'&&one(0,-240,{u:'b1b2',low:-3})==='blunder',one(0,-240,{u:'b1b2'})+' '+one(0,-240,{u:'b1b2',low:-3}));
t('P2','jogar a partida fora de uma vez é erro grave mesmo sem perder material',one(0,-1500,{u:'b1b2'})==='blunder',one(0,-1500,{u:'b1b2'}));
t('P3','já perdido, deixar uma peça de graça continua sendo erro',one(-450,-600,{u:'b1b2',drop:1})==='mistake'&&one(-450,-600,{u:'b1b2'})!=='mistake',one(-450,-600,{u:'b1b2',drop:1})+' '+one(-450,-600,{u:'b1b2'}));

/* ---- livro, forçado e falta de avaliação ---- */
t('L1','lance de teoria é teoria em qualquer rating',[500,1500,3000].every(r=>one(30,-20,{book:1,u:'b1b2'},null,r)==='book'));
{const r=run([f({u:'b1b2',low:-3}),f({c:'b',u:'h7h6',book:1})],[E(0),E(-400,'g7g6'),E(-400)]);t('L2','depois de um erro a posição não é mais livro',r.cls[0]==='blunder'&&r.cls[1]!=='book',r.cls.join())}
t('F1','único lance legal é forçado, com ou sem peça oferecida',one(20,20,{n:1,off:{k:1,v:5,x:0,g:5,net:5,qt:-5,min:0,np:5,esc:0,pc:5,thr:0,a1:-5,ja:0,pago:0}},-900)==='forced');
{const r=A.classifyCore([f({}),f({c:'b',u:'h7h6'}),f({u:'b1b2',book:1})],[E(30),null,{e:{cp:30},lines:[],gap:1},E(30)],{w:900,b:900},'rapid');t('N1','sem avaliação antes ou depois: sem selo (nunca Melhor)',r.cls[0]===null&&r.cls[1]===null&&r.cls[2]==='book',JSON.stringify(r.cls))}

/* ---- segunda opção: só se pede onde ela muda o selo ---- */
{const q=(o,b,g,r,e=E(60))=>!!A.altAsk(f(o),{b,gain:g},e,r);
 t('Q1','pede quando pode ser Excelente',q({},.55,0,900));
 t('Q2','não pede em livro, recaptura, mate, posição perdida, lance forçado ou que não é o do motor',!q({book:1},.55,0,900)&&!q({recap:1},.55,0,900)&&!q({mate:1},.55,0,900)&&!q({},.2,0,900)&&!q({n:1},.55,0,900)&&!q({u:'b1b2'},.55,0,900));
 t('Q3','erro do rival já decide; com peça oferecida só pede se há mate em jogo',[900,1500].every(r=>!q({off:{k:1}},.8,.3,r)&&q({off:{k:1}},1,.3,r,E({m:3}))))}

/* ---- contas de material: iguais às do chess.js e coerentes ---- */
{let n=0,bad=0;for(const g of CC.G)g.fens.forEach((fen,i)=>{const c=new Chess(fen),L=c.moves({verbose:true}),k=A.MATL.legais(fen),semRoque=L.filter(m=>!/[kq]/.test(m.flags)&&(!m.promotion||/[qn]/.test(m.promotion))).length;n++;if(k!==semRoque&&k!==L.length||!!A.MATL.xeque(fen)!==c.in_check())bad++});
 t('C1','lances legais (sem roque; promoção conta dama e cavalo) e xeque batem com o chess.js nas partidas públicas',bad===0&&n>1500,n+' posições')}
{const F='4k3/8/3r4/8/8/8/4P3/3QK3 w - - 0 1';t('C2','deixar a dama é perder material; ganhar um peão não é',A.MATL.cai(F,['d1d5','d6d5'])<=-9&&A.MATL.cai('4k3/8/8/3p4/8/8/4P3/3QK3 w - - 0 1',['d1d5','e8e7'])>=0);
 t('C3','larga: peça dada com alternativa que não perdia nada',A.MATL.larga(F,new Chess(F).move('Qd5'))===true&&A.MATL.larga(F,new Chess(F).move('Qxd6'))===false)}

/* ---- material entregue, para o texto do coach ---- */
{const im=play(['e4','e5','f4','exf4','Bc4','Qh4+','Kf1','b5','Bxb5','Nf6','Nf3','Qh6','d3','Nh5','Nh4','Qg5','Nf5','c6','g4','Nf6','Rg1','cxb5','h4','Qg6','h5','Qg5','Qf3','Ng8','Bxf4','Qf6','Nc3','Bc5','Nd5','Qxb2','Bd6','Bxg1']);
 const fe=im.fens[im.fens.length-1],L=['e4e5','b2a1','f1e2','b8a6','f5g7','e8d8','f3f6','g8f6','d6e7'],g=A.sacGiven(fe,L,4),g2=A.sacGiven(fe,L,9);
 t('S1','19.e5 da Imortal entrega a torre de a1, não o peão que andou',g.length&&g[0].p==='r'&&g[0].sq==='a1'&&!g.some(x=>x.p==='p'),JSON.stringify(g));
 t('S2','até o mate: dama e torre entregues',g2[0].p==='q'&&g2[1].p==='r',JSON.stringify(g2));
 const g3=A.sacGiven(play(['e5','Qxa1+','Ke2','Na6','Nxg7+','Kd8'],fe).fens[6],['f3f6','g8f6','d6e7'],3);t('S3','22.Df6+ entrega a dama de f6',g3.length===1&&g3[0].p==='q'&&g3[0].sq==='f6',JSON.stringify(g3));
 t('S4','troca de igual por igual não conta como entrega',A.sacGiven('4k3/8/8/3r4/8/8/3R4/4K3 w - - 0 1',['d2d5','e8e7'],2).length===0)}

/* ---- partidas públicas com os selos do Chess.com: o resultado não pode piorar ---- */
{const r=CC.run(A),S=Object.values(r.S),n=r.S.ajustar.n+r.S.conferir.n,ig=r.S.ajustar.ig+r.S.conferir.ig,b=r.per.brilliant;
 t('Z1','pelo menos 70% dos selos iguais',ig/n>=.70,(100*ig/n).toFixed(1)+'% de '+n);
 t('Z2','brilhantes: 9 dos 10 e no máximo 1 a mais',b[0]>=9&&b[1]<=1,`iguais ${b[0]}, a mais ${b[1]}, faltando ${b[2]}`);
 const s=require('./bench/bribench.js').run(A);t('Z3','sacrifícios públicos de 1200 para cima: pelo menos 48 dos 61 brilhantes e no máximo 9 a mais',s.certos>=48&&s.mais.length<=9,`iguais ${s.certos}, a mais ${s.mais.length}, faltando ${s.faltam.length}, de ${s.n} sacrifícios`)}
{/* partidas famosas revisadas no Chess.com: nosso motor (evals.json) contra os selos e a precisão de lá */const O=require('./bench/famosas_cc.json').partidas,J=require('./bench/games.json').games,b=[0,0,0],e=[];
 for(const id in O){const g=J.find(x=>x.id===id),v=EV[id],c=new Chess();c.load_pgn(g.pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n?(?=\s*1\.)/,']\n\n'));const P=play(c.history()),ev=v.evs.map(x=>x||{e:{cp:0},lines:[]}),r=A.classifyCore(A.clsFeats(P.fens,P.moves,ev,v.book),ev,v.elo,'rapid');
  r.cls.forEach((k,i)=>{const q=O[id].brilliant.includes(i);if(k==='brilliant')b[q?0:1]++;else if(q)b[2]++});e.push(Math.abs(r.acc.w-O[id].prec[0]),Math.abs(r.acc.b-O[id].prec[1]))}
 const m=e.reduce((x,y)=>x+y)/e.length;t('Z4','partidas famosas: pelo menos 15 dos 18 brilhantes, no máximo 2 a mais e precisão com erro médio de até 3 pontos',b[0]>=15&&b[1]<=2&&m<=3,`iguais ${b[0]}, a mais ${b[1]}, faltando ${b[2]}, erro ${m.toFixed(1)}`)}
t('V1','versão do classificador',A.CLSV>=18,A.CLSV);
const pass=R.filter(Boolean).length;console.log(`\n${pass}/${R.length} passaram (classificador puro, Node)`);process.exit(pass===R.length?0:1);
