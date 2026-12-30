/* Regras dos modos criativos: contagem de lances (perft) contra números publicados, roque do 960, fins de cada modo e bot.
   Uso: node tests/variantes/regras.js */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
const h=fs.readFileSync(R+'/dev/index.full.html','utf8'),src=process.env.VARJS?fs.readFileSync(process.env.VARJS,'utf8'):h.slice(h.indexOf('/* ===== VAR:BEGIN'),h.indexOf('/* ===== VAR:END'));
const f960=/function fen960\(\)\{.*\n/.exec(h)[0],{VAR,VarChess}=new Function('rnd','Chess',f960+src+';return{VAR,VarChess}')(a=>a[Math.random()*a.length|0],null);
let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++};
const perft=(g,s,d)=>{const L=g._legal(s);if(d===1)return L.length;let n=0;for(const m of L)n+=perft(g,m.n,d-1);return n};
const S=VAR.STD,P=[['colina',S,[20,400,8902,197281]],
 ['960','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],
 ['960','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]],
 ['960','bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w KQkq - 2 9',[21,528,12189]],
 ['960','2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR w KQkq - 1 9',[21,807,18002]],
 ['atomico',S,[20,400,8902,197326]],['atomico','rn2kb1r/1pp1p2p/p2q1pp1/3P4/2P3b1/4PN2/PP3PPP/R2QKB1R b KQkq - 0 1',[40,1238,45237]],
 /* Crazyhouse: números conferidos com o python-chess */['crazy',S,[20,400,8902]],['crazy','2k5/8/8/8/8/8/8/4K3[QRBNPqrbnp] w - - 0 1',[301,75353]],['crazy','2k5/8/8/8/8/8/8/4K3[Qn] w - - 0 1',[67,3083,88634]],['crazy','r1bqk2r/pppp1ppp/2n1p3/4P3/1b1Pn3/2NB1N2/PPP2PPP/R1BQK2R[] b KQkq - 0 1',[42,1347,58057]],['crazy','r3k2r/1Ppq1ppp/2n1b3/3pP3/1b1P2n1/2NB1N2/p1P2PPP/2BQK2R[Pp] w Kkq d6 0 1',[67,4728,255285]],
 /* Torpedo: números conferidos com o Fairy-Stockfish */['torpedo',S,[20, 400, 9194]],['torpedo','4k3/2p3p1/5P2/1P1p4/4P3/2p5/1P4P1/4K3 w - - 0 1',[20, 298, 5048, 73181]],
 /* Horda: números conferidos com o python-chess */['horda',VAR.HORDA,[8, 128, 1274, 23310]],['horda','4k3/pp4q1/3P2p1/8/P3PP2/PPP2r2/PPP5/PPPP4 b - - 0 1',[30, 241, 6633]],
 ['perde',S.replace('KQkq','-'),[20,400,8067,153299]],['corrida',VAR.RACE,[21,421,11264]]];
/* Atirador, Canibal e Damas x Cavalos: números conferidos com um gerador à parte feito sobre o python-chess; Extinção, com o Fairy-Stockfish */
P.push(...require('./novos.json'));
for(const[va,fen,N]of P){const g=new VarChess(va,fen),r=N.map((_,i)=>perft(g,g.st,i+1));ok(r.join()===N.join(),`${va}: ${r.join(' ')}${r.join()===N.join()?'':' (esperado '+N.join(' ')+')'}`)}
const joga=(va,fen,ms)=>{const g=new VarChess(va,fen);for(const m of ms.split(' ').filter(Boolean))if(!g.move(m))throw Error(va+' '+m+' '+g.fen());return g};
let g=joga('colina',S,'e4 e5 Ke2 Ke7 Ke3 Ke6 Kf3 a6 Kg4 a5');ok(!g.game_over(),'colina: segue sem rei no centro');
g=new VarChess('colina','4k3/8/8/8/8/3K4/8/8 w - - 0 1');g.move({from:'d3',to:'d4'});ok(g.result()?.w==='w'&&!g.moves().length&&/#$/.test(g.history()[0]),'colina: rei no centro vence');
g=joga('xeques',S,'e4 e5 Bc4 a6 Bxf7+ Kxf7 Qh5+ g6 Qxg6+');ok(g.result()?.w==='w'&&g.st.x[0]===3,'três xeques: o terceiro vence');g.undo();ok(!g.game_over()&&g.st.x[0]===2,'três xeques: desfazer devolve a conta');
g=joga('atomico',S,'Nf3 a6 Ng5 a5 Nxf7');ok(g.result()?.w==='w'&&!g.get('e8')&&!g.get('f8')&&!g.get('f7')&&g.get('d8')&&g.get('e7'),'atômico: a explosão leva o rei e poupa peões');
g=joga('perde',S.replace('KQkq','-'),'e3 b5');ok(g.moves().join()==='Bxb5','perde-ganha: capturar é obrigatório');
g=new VarChess('perde','8/P7/8/8/8/8/8/7r w - - 0 1');ok(g.moves().includes('a8=K'),'perde-ganha: promove a rei');
g=new VarChess('corrida','8/1k1K4/8/8/8/8/8/8 w - - 0 1');g.move({from:'d7',to:'d8'});ok(!g.game_over(),'corrida: as pretas têm um lance para igualar');g.move({from:'b7',to:'b8'});ok(g.result()?.w==='d','corrida: os dois chegam, empate');
g=new VarChess('corrida','8/k7/3K4/8/8/8/8/8 b - - 0 1');g.move({from:'a7',to:'a8'});ok(g.result()?.w==='b','corrida: pretas chegam sozinhas');
g=new VarChess('960','4k3/8/8/8/8/8/8/RK5R w KQ - 0 1');ok(g.dests('b1').includes('a1')&&g.dests('b1').includes('h1'),'960: tocar na torre faz o roque');const m=g.move({from:'b1',to:'a1'});ok(m.san==='O-O-O'&&g.get('c1').type==='k'&&g.get('d1').type==='r','960: rei em c1, torre em d1');g.undo();ok(g.fen().startsWith('4k3/8/8/8/8/8/8/RK5R w KQ'),'960: desfazer o roque');
let bom=0;for(let i=0;i<400;i++){const s=VAR.start('960'),v=VAR.valid('960',s);if(v&&v.sf===s)bom++}ok(bom===400,'960: 400 sorteios válidos '+bom);
ok(!VAR.valid('960',S.replace(/RNBQKBNR/,'RNBQKBNN'))&&!VAR.valid('x',S)&&!VAR.valid('constructor',S)&&VAR.valid('atomico','lixo').sf===S,'posição recebida é conferida');
g=new VarChess('horda','4k3/8/8/8/8/8/r7/P7 b - - 0 1');g.move({from:'a2',to:'a1'});ok(g.result()?.w==='b','horda: pretas vencem ao capturar tudo');
g=new VarChess('horda','k7/8/8/8/8/8/P7/8 w - - 0 1');ok(!g.in_check()&&g.fen().startsWith('k7')&&g.moves().length===2,'horda: brancas jogam sem rei');
g=joga('crazy',S,'e4 d5 exd5 Qxd5 Nc3 Qxg2 Bxg2');ok(g.st.pk[0].join()==='0,1,0,0,0,1'&&g.st.pk[1].join()==='0,2,0,0,0,0','crazyhouse: a captura entra na reserva');
{const m=g.move({from:'P@',to:'d3'});ok(m&&m.san==='P@d3'&&m.from+m.to==='P@d3'&&g.st.pk[1][1]===1&&!g.dests('P@').includes('a8')&&!g.move({from:'P@',to:'a1'}),'crazyhouse: colocar o peão');g.undo();ok(g.st.pk[1][1]===2&&!g.get('d3'),'crazyhouse: desfazer devolve à reserva')}
g=new VarChess('crazy','1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1');g.move({from:'a7',to:'b8',promotion:'q'});g.move({from:'e8',to:'e7'});g.move({from:'b8',to:'d8'});g.move({from:'e7',to:'d8'});ok(g.st.pk[0].join()==='0,0,0,0,1,0'&&g.st.pk[1].join()==='0,1,0,0,0,0','crazyhouse: dama promovida volta a ser peão');
/* Duck Chess (conferido com o Fairy-Stockfish em 5.517 posições sorteadas: 0 diferença; 640 lances no começo) */
g=new VarChess('pato',S);{const n=g._leg().reduce((a,m)=>a+[...m.n.b].filter(p=>!p).length,0);ok(n===640,'pato: 640 primeiros lances')}
ok(!g.move({from:'e2',to:'e4'})&&!g.move({from:'e2',to:'e4',promotion:'@d2'})&&g.move({from:'e2',to:'e4',promotion:'@e5'}).san==='e4@e5'&&g.pato()==='e5','pato: o lance só vale com a casa do pato');ok(!g.dests('e7').includes('e5')&&g.dests('e7').includes('e6')&&!g.move({from:'e7',to:'e6',promotion:'@e5'}),'pato: bloqueia o caminho e não pode ficar parado');
g=joga('pato',S,'e4@a3 f6@a4 Qh5@a3 a6@a4');ok(!g.in_check()&&g.moves().some(x=>x==='Qxe8#')&&g.move('Qxe8').san==='Qxe8#'&&g.result().w==='w','pato: sem xeque, captura o rei e acaba');
/* Névoa */
g=new VarChess('nevoa',S);{const V=g.ve(0);ok(V.size===32&&!V.has(48)&&V.has(24),'névoa: no começo vejo as fileiras 1 a 4')}
g=joga('nevoa',S,'e4 e5 Qh5 Nc6');g.cego=0;ok(g.history().join()==='e4,?,Qh5,?'&&g.ve(0).has(53)&&!g.ve(0).has(60),'névoa: a lista esconde o lance do rival');{const z=joga('nevoa',S,'e4 e5 Qg4 d6')._cre(1);ok(z.b[30]===5&&z.b[3]===0,'névoa: o bot guarda onde viu a dama')}
g.move('Qxf7');g.move({from:'a7',to:'a6'});g.move('Qxe8');ok(g.result()?.w==='w'&&g.history()[1]==='e5','névoa: capturar o rei acaba e abre a lista');
/* modos de 30/12 */
g=new VarChess('atirador','4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1');{const m=g.move({from:'d1',to:'d5'});ok(m.captured==='p'&&g.get('d1').type==='q'&&!g.get('d5')&&g.turn()==='b','atirador: captura sem sair do lugar')}
g=new VarChess('atirador','3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1');{const m=g.move({from:'c7',to:'d8',promotion:'q'});ok(m&&!m.promotion&&g.get('c7').type==='p'&&!g.get('d8'),'atirador: peão que atira na última fileira não promove')}
g=joga('atirador',S,'e4 a6 e5 d5');{const m=g.move({from:'e5',to:'d6'});ok(m&&g.get('e5')&&!g.get('d5')&&!g.get('d6'),'atirador: en passant')}
g=new VarChess('atirador','4k3/8/8/8/8/8/4r3/4K2R w K - 0 1');ok(g.in_check()&&g.moves().includes('Kxe2'),'atirador: o rei atira em quem dá xeque');g.move('Kxe2');ok(g.get('e1').type==='k'&&/K/.test(g.fen().split(' ')[2]),'atirador: rei que atira não perde o roque');
g=joga('canibal',S,'e4 d5 exd5 Qxd5');ok(g.get('d5').type==='p'&&g.get('d5').color==='b','canibal: dama que come peão vira peão');g.undo();ok(g.get('d8').type==='q','canibal: desfazer');
g=new VarChess('canibal','3qk3/2P5/8/8/8/8/8/4K3 w - - 0 1');{const m=g.move({from:'c7',to:'d8',promotion:'n'});ok(m&&!m.promotion&&g.get('d8').type==='q'&&g.in_check(),'canibal: peão que come a dama vira dama')}
g=new VarChess('canibal','4k3/8/8/8/8/8/4r3/4K3 w - - 0 1');g.move('Kxe2');ok(g.get('e2').type==='k','canibal: rei não muda');
g=new VarChess('peoes','4k3/P7/8/8/8/8/7p/4K3 w - - 0 1');{const m=g.move({from:'a7',to:'a8',promotion:'q'});ok(m&&g.result()?.w==='w'&&!g.moves().length,'guerra de peões: chegar vence')}
g=new VarChess('extincao','4k1n1/pbrq4/8/8/8/8/8/RNBQK1NR w - - 0 1');ok(!g.result()===false&&g.result().w==='b','extinção: sem peões perde');
g=new VarChess('extincao','4k3/pbrq4/8/3n4/4P3/8/8/RNBQK3 w - - 0 1');g.move('exd5');ok(g.result()?.w==='w'&&g.result().y==='Acabaram os cavalos pretos.','extinção: o último cavalo '+JSON.stringify(g.result()));
g=new VarChess('extincao','4k3/pbrq1n2/P7/8/8/8/6P1/RNBQK3 b - - 0 1');g.move('Qd2');ok(!g.in_check()&&g.moves().length>5,'extinção: não existe xeque');g.move('a6xb7'.replace('a6xb7','axb7'));ok(g.result()?.y==='Acabaram os bispos pretos.','extinção: bispo único');
g=new VarChess('extincao','4k3/P1rq1n2/b2p4/8/8/8/8/RNBQK3 w - - 0 1');g.move({from:'a7',to:'a8',promotion:'q'});ok(g.result()?.w==='b','extinção: promover o último peão perde');
{const g=new VarChess('extincao','4k3/pbrq4/8/8/8/8/P7/RNB1K1N1 w - - 0 1');ok(/Acabaram as damas brancas/.test(g.result()?.y),'extinção: texto no feminino')}
/* partidas sorteadas até o fim: refazer do zero a partir dos lances salvos (é o que a reconexão faz) dá a mesma posição */
for(const va of['atirador','canibal','peoes','brigada','extincao']){let bom=1,fim=0;for(let q=0;q<25;q++){const a=new VarChess(va,VAR.start(va));for(let i=0;i<160&&!a.result();i++){const L=a.moves({verbose:true,nosan:true}),m=L[Math.random()*L.length|0];a.move({from:m.from,to:m.to,promotion:m.promotion||'q'})}fim+=!!a.result();const v=VAR.valid(va,a.H[0]&&VAR.start(va)),b=new VarChess(v.va,v.sf);for(const m of a.history({verbose:true})){const u=m.from+m.to+(m.promotion||'');if(!b.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})){bom=0;break}}if(a.fen()!==b.fen()||a._key(a.st)!==b._key(b.st))bom=0;if(!a.st.k.every((k,c)=>k<0||a.st.b[k]===6+c*8))bom=0;const p=a.st;while(a.undo());if(a.fen()!==VAR.start(va))bom=0}ok(bom,va+': 25 partidas refeitas pelos lances, '+fim+' com fim')}
/* Exército Louco: sorteio justo, sempre aceito pelo outro aparelho, e nada além dele */
{let bom=1,V=new Set();for(let i=0;i<3000;i++){const f=VAR.start('exercito'),[t,b]=[f.split('/')[0],f.split('/')[7].split(' ')[0]],v=VAR.valid('exercito',f);V.add(f);if(!v||v.sf!==f||VAR.soma(t)!==VAR.soma(b)||t[4]!=='k'||b[4]!=='K')bom=0;const g=new VarChess('exercito',f);if(g.result()||g.in_check()||g._leg().length<16)bom=0}ok(bom&&V.size>2500,'exército: 3000 sorteios justos, '+V.size+' diferentes')}
ok(!VAR.valid('exercito',S)&&!VAR.valid('exercito','')&&!VAR.valid('exercito','qqqqkqqq/pppppppp/8/8/8/8/PPPPPPPP/NNNNKNNN w - - 0 1')&&!VAR.valid('vira',S),'exército: posição injusta e modo que saiu são recusados');
{const fen='rnqnkqbr/pppppppp/8/8/8/8/PPPPPPPP/QRBNKNRQ w - - 0 1',a=new VarChess('exercito',fen),b=new VarChess('colina',fen);ok([1,2,3].every(d=>perft(a,a.st,d)===perft(b,b.st,d)),'exército: lances do xadrez comum')}
/* Dama Escondida: o peão escolhido tem os lances de uma dama; a contagem tem de ser a de uma dama na mesma casa */
{const a=new VarChess('escondida',S,['d2','e7']),b=new VarChess('colina',S.replace('PPPPPPPP','PPPQPPPP').replace('pppppppp','ppppqppp')),A=[1,2,3].map(d=>perft(a,a.st,d)),B=[1,2,3].map(d=>perft(b,b.st,d));ok(A.join()===B.join(),'escondida: contagem igual à de uma dama '+A+' / '+B)}
{const n=()=>new VarChess('escondida',S,['e2','d7']);let g=new VarChess('escondida',S);ok(!g.pronto()&&!g.dests('e2').length&&!g.move('e4')&&!g.esconde('w','e4')&&!g.esconde('w','e1')&&g.esconde('w','e2')&&!g.esconde('w','d2'),'escondida: só começa depois da escolha, e ela não muda');
 g=n();g.move({from:'e2',to:'e4'});ok(g.secreta('w')==='e4'&&g.get('e4').type==='p','escondida: lance de peão mantém o segredo');
 g=n();let m=g.move({from:'e2',to:'g4'});ok(m.surge==='g4'&&m.san==='Qg4'&&g.get('g4').type==='q'&&!g.secreta('w'),'escondida: lance de dama revela');g.undo();ok(g.secreta('w')==='e2','escondida: desfazer devolve o segredo');
 g=new VarChess('escondida','4k3/8/8/8/8/8/4P3/3K4 w - - 0 1',['e2']);g.sec[1]='x';g.st.b;m=g.move({from:'d1',to:'d2'});ok(m.surge==='e2'&&g.in_check(),'escondida: xeque dela revela');
}
{const g=new VarChess('escondida','3k4/8/8/8/8/8/4P3/2K5 b - - 0 1',['e2']);g.sec[1]='x';ok(g.dests('d8').includes('e8')&&!g.move({from:'d8',to:'e8'})&&g.cilada({from:'d8',to:'e8'})==='e2'&&!g.cilada({from:'d8',to:'c8'}),'escondida: a cilada é avisada e o lance volta');g.seen[0]=1;ok(!g.dests('d8').includes('e8')&&g.fen().includes('/4Q3/'),'escondida: depois de vista, aparece como dama')}
(async()=>{for(const va of Object.keys(VAR.M)){const g=new VarChess(va,VAR.start(va),va==='escondida'?['c2','f7']:null);let n=0,mx=0;while(!g.game_over()&&n<160){const t=performance.now(),u=await g.best(n%2?1400:900,60);mx=Math.max(mx,performance.now()-t);if(!u||!g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u.slice(4)}))break;n++;const f0=g.fen(),k=g.history().length;if(k>3){const v=g.undo();g.move({from:v.from,to:v.to,promotion:v.promotion});if(g.fen()!==f0){n=-1;break}}}
  const r=g.result();ok(n>0&&(r||n===160),`${va}: bot joga até o fim (${n} lances, ${r?r.w+' '+r.y:'segue'}, até ${mx|0} ms)`);const c=new VarChess(va,g.H[0].s?(()=>{const z=new VarChess(va);z.st=g.H[0].s;return z.fen()})():0,g.sec);ok(g.history().every(s=>c.move(s))&&c.fen()===g.fen(),va+': a notação refaz a partida')}
 g=new VarChess('colina','4k3/8/8/8/8/3K4/8/7r w - - 0 1');ok(/^d3[de]4$/.test(await g.best(2000,200)),'bot acha a vitória no centro');process.exit(f?1:0)})();
