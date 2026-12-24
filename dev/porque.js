/* Por que a solução funciona: frases montadas só com o que o tabuleiro confirma.
   porque(fen, lances, temas) recebe a posição com a pessoa a jogar, a linha em UCI (começa pelo lance dela)
   e os temas do puzzle; devolve {t: título, h: texto com <b> nos lances} ou null.
   Teste: node tests/puzzles/porque.js */
(function(G){
const F='abcdefgh',V={p:1,n:3,b:3,r:5,q:9,k:99};
const N={p:['o peão','peão',0],n:['o cavalo','cavalo',0],b:['o bispo','bispo',0],r:['a torre','torre',1],q:['a dama','dama',1],k:['o rei','rei',0]};
const DG=[[1,1],[1,-1],[-1,1],[-1,-1]],RT=[[1,0],[-1,0],[0,1],[0,-1]],KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const DIR={n:KN,b:DG,r:RT,q:DG.concat(RT),k:DG.concat(RT)};
const TEMA={fork:'Garfo',pin:'Cravada',skewer:'Espeto',discoveredAttack:'Ataque descoberto',doubleCheck:'Xeque duplo',hangingPiece:'Peça sem defesa',trappedPiece:'Peça presa',backRankMate:'Mate de corredor',smotheredMate:'Mate abafado',deflection:'Desvio',attraction:'Atração',intermezzo:'Lance intermediário',quietMove:'Lance silencioso',defensiveMove:'Defesa',promotion:'Promoção',sacrifice:'Sacrifício',zugzwang:'Zugzwang',capturingDefender:'Sem o defensor',interference:'Interferência',clearance:'Caminho aberto'};
const ORD=['smotheredMate','backRankMate','doubleCheck','fork','skewer','discoveredAttack','pin','deflection','attraction','trappedPiece','capturingDefender','hangingPiece','intermezzo','promotion','sacrifice','quietMove','defensiveMove'];
const mapa=fen=>{const P={};fen.split(' ')[0].split('/').forEach((l,i)=>{let f=0;for(const c of l){if(/\d/.test(c))f+=+c;else{P[F[f]+(8-i)]={c:c===c.toUpperCase()?'w':'b',t:c.toLowerCase()};f++}}});return P};
const at=(x,y)=>x>=0&&x<8&&y>0&&y<9?F[x]+y:'';
/* casas atacadas pela peça que está em sq */
function ataca(P,sq){const p=P[sq];if(!p)return[];const f=F.indexOf(sq[0]),r=+sq[1],o=[];
 if(p.t==='p'){const d=p.c==='w'?1:-1;for(const x of[-1,1]){const q=at(f+x,r+d);if(q)o.push(q)}return o}
 const n=p.t==='n'||p.t==='k'?1:7;for(const[dx,dy]of DIR[p.t])for(let k=1;k<=n;k++){const q=at(f+dx*k,r+dy*k);if(!q)break;o.push(q);if(P[q])break}return o}
const defende=(P,sq,c)=>Object.keys(P).some(q=>q!==sq&&P[q].c===c&&ataca(P,q).includes(sq));
/* na mesma linha: primeira e segunda peça que uma peça de longo alcance encontra */
function raios(P,sq){const p=P[sq],o=[];if(!p||!'brq'.includes(p.t))return o;const f=F.indexOf(sq[0]),r=+sq[1];
 for(const[dx,dy]of DIR[p.t]){let a='';for(let k=1;k<8;k++){const q=at(f+dx*k,r+dy*k);if(!q)break;if(P[q]){if(!a)a=q;else{o.push([a,q]);break}}}}return o}
const nome=(P,sq)=>N[P[sq].t][0]+' de '+sq,lista=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0]||'';
const mat=P=>{const o={w:{},b:{}};for(const q in P){const p=P[q];if(p.t!=='k')o[p.c][p.t]=(o[p.c][p.t]||0)+1}return o};
const NUM=['','um','dois','três','quatro','cinco','seis','sete','oito'],NUF=['','uma','duas','três','quatro'];
const conta=d=>lista(['q','r','b','n','p'].filter(t=>d[t]>0).map(t=>{const n=d[t],f=N[t][2];return t==='q'&&n===1?'a dama':(f?NUF:NUM)[n]+' '+(n>1?t==='p'?'peões':N[t][1]+'s':N[t][1])}));
function saldo(P0,P1,s){const a=mat(P0),b=mat(P1),o=s==='w'?'b':'w',g={},l={};let net;for(const t of'pnbrq'){g[t]=Math.max(0,(a[o][t]||0)-(b[o][t]||0));l[t]=Math.max(0,(a[s][t]||0)-(b[s][t]||0));const m=Math.min(g[t],l[t]);g[t]-=m;l[t]-=m}
 /* peão que virou peça não foi perdido; o saldo em pontos vale para os dois lados */
 for(const t of'qrbn')if((b[s][t]||0)>(a[s][t]||0)&&l.p>0)l.p--;const pt=m=>[...'pnbrq'].reduce((x,t)=>x+((m[s][t]||0)-(m[o][t]||0))*V[t],0);net=pt(b)-pt(a);
 return{g,l,net}}
const B=s=>'<b>'+s+'</b>',Mi=s=>s[0].toUpperCase()+s.slice(1);
function porque(fen,ucis,temas){const C=G.Chess||(typeof require!=='undefined'&&require('../chess.min.js').Chess);if(!C)return null;const c=new C(fen),s=fen.split(' ')[1],T=new Set(String(temas||'').split(' ')),L=[];
 for(const u of ucis){const P0=mapa(c.fen()),m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(!m)break;L.push({m,P0,P:mapa(c.fen())})}
 if(!L.length)return null;const mate=c.in_checkmate(),fim=L[L.length-1],meus=L.filter((x,i)=>!(i%2)),riv=s==='w'?'b':'w';const out=[],hit={};
 const set=(k,t)=>{if(!hit[k]){hit[k]=1;out.push([k,t])}};
 meus.forEach((x,j)=>{const i=j*2,{m,P,P0}=x,to=m.to,dep=L.slice(i+1),R=dep[0];
  /* garfo: ataca duas peças que valem a pena, e o tema ou a linha confirma */
  if(!(mate&&x===fim)){const al=ataca(P,to).filter(q=>P[q]&&P[q].c===riv&&P[q].t!=='p'&&(P[q].t==='k'||V[P[q].t]>V[P[to].t]||!defende(P,q,riv)));
   const pega=dep.some((y,k)=>k%2===1&&al.includes(y.m.to)&&y.m.captured&&y.m.from===to);
   if(al.length>1&&pega)set('fork',`${Mi(N[P[to].t][0])} em ${to} ataca ao mesmo tempo ${lista(al.sort((a,b)=>V[P[b].t]-V[P[a].t]).slice(0,3).map(q=>nome(P,q)))}.`)}
  /* espeto e cravada feitos pela peça que acabou de jogar, ou cravada que já existia */
  for(const[a,b]of raios(P,to)){if(P[a].c!==riv||P[b].c!==riv)continue;
   if(T.has('skewer')&&V[P[a].t]>V[P[b].t]&&dep.some((y,k)=>k%2===1&&y.m.to===b&&y.m.from===to))set('skewer',`${Mi(N[P[to].t][0])} ataca ${nome(P,a)}. Quando ${P[a].t==='q'||P[a].t==='r'?'ela':'ele'} sai, cai ${nome(P,b)}, que estava atrás.`)}
  if(T.has('pin'))for(const q in P){if(P[q].c!==s)continue;for(const[a,b]of raios(P,q))if(P[a].c===riv&&P[b].c===riv&&P[b].t==='k'&&P[a].t!=='p')set('pin',`${Mi(nome(P,a))} não pode sair da linha: atrás ${N[P[a].t][2]?'dela':'dele'} está o rei.`)}
  /* ataque descoberto: a peça sai da frente de outra */
  if(T.has('discoveredAttack')||T.has('doubleCheck'))for(const q in P){if(P[q].c!==s||q===to||!P0[q]||!'brq'.includes(P[q].t))continue;const antes=ataca(P0,q),n=ataca(P,q).filter(y=>P[y]&&P[y].c===riv&&P[y].t!=='p'&&!antes.includes(y));
   for(const y of n){const dir=[F.indexOf(m.from[0])-F.indexOf(q[0]),+m.from[1]-+q[1]],d2=[F.indexOf(y[0])-F.indexOf(q[0]),+y[1]-+q[1]];if(Math.sign(dir[0])!==Math.sign(d2[0])||Math.sign(dir[1])!==Math.sign(d2[1]))continue;
    if(P[y].t==='k'&&ataca(P,to).includes(y))set('doubleCheck',`${Mi(N[P[to].t][0])} e ${nome(P,q)} dão xeque ao mesmo tempo. Só resta mover o rei.`);else set('discoveredAttack',`Ao sair de ${m.from}, ${N[m.piece][0]} abre a linha d${nome(P,q)} contra ${nome(P,y)}.`)}}
  /* peça oferecida e aceita */
  const vt=dep[1]&&dep[1].m.to===to&&dep[1].m.captured?V[dep[1].m.captured]:0;
  if(R&&R.m.to===to&&R.m.captured&&R.m.captured!=='p'&&V[R.m.captured]>(m.captured?V[m.captured]:0)+vt){const cp=R.m.piece;
   if(T.has('attraction')&&cp==='k')set('attraction',`${B(m.san)} entrega ${N[R.m.captured][0]} para trazer o rei até ${to}.`);
   else if(T.has('deflection'))set('deflection',`${B(m.san)} entrega ${N[R.m.captured][0]} e tira ${N[cp][0]} de ${R.m.from} do posto que defendia.`);
   else set('sacrifice',`${B(m.san)} entrega ${N[R.m.captured][0]}${m.captured?' por '+(N[m.captured][2]?'uma ':'um ')+N[m.captured][1]:''}. ${dep[1]?`Depois de ${B(R.m.san)}, vem ${B(dep[1].m.san)}.`:''}`)}
  if(T.has('hangingPiece')&&m.captured&&m.captured!=='p'&&!m.flags.includes('e')&&!defende(P0,to,riv))set('hangingPiece',`${Mi(nome(P0,to))} estava sem defesa.`);
  if(m.promotion)set('promotion',`O peão chega a ${to} e vira ${N[m.promotion][1]}.`);
  if(j===0&&T.has('quietMove')&&!m.captured&&!/[+#]/.test(m.san))set('quietMove',`${B(m.san)} não dá xeque nem captura, mas a ameaça não tem resposta boa.`)});
 if(T.has('trappedPiece'))set('trappedPiece','A peça atacada não tem casa segura para onde ir.');
 if(T.has('intermezzo'))set('intermezzo','Antes da captura esperada, um lance com ameaça maior muda a conta.');
 if(T.has('defensiveMove'))set('defensiveMove',`${B(L[0].m.san)} era o único lance que não perdia a vantagem.`);
 const O=out.sort((a,b)=>{const x=ORD.indexOf(a[0]),y=ORD.indexOf(b[0]);return(x<0?99:x)-(y<0?99:y)});
 const mk=T.has('smotheredMate')?'smotheredMate':T.has('backRankMate')?'backRankMate':'';
 let t=mate?(mk?TEMA[mk]:meus.length>1?`Mate em ${meus.length}`:'Mate em 1'):O[0]?TEMA[O[0][0]]:'';const h=O.slice(0,mate?1:2).map(x=>x[1]);
 if(mate){const k=Object.keys(fim.P).find(q=>fim.P[q].c===riv&&fim.P[q].t==='k');
  if(meus.length>2&&!h.length&&meus.every(x=>/[+#]/.test(x.m.san)))h.push('Todo lance é xeque, então não há tempo para se defender.');
  h.push(mk==='smotheredMate'?`${B(fim.m.san)}: o rei em ${k} está cercado pelas próprias peças.`:mk==='backRankMate'?`${B(fim.m.san)}: na última fileira, o rei em ${k} não tem por onde sair.`:`${B(fim.m.san)}: o rei em ${k} está em xeque e não tem casa livre.`)}
 else{const d=saldo(L[0].P0,fim.P,s),g=conta(d.g),l=conta(d.l);
  if(g&&d.net>0){const r=`ganha ${g}${l?' por '+l:''}.`;h.push(t?'Resultado: '+r:`Depois de ${B(L.map(x=>x.m.san).join(' '))}, ${r}`);if(!t)t='Ganho de material'}
  else if(!O.some(x=>x[0]==='defensiveMove')){const u=L.length%2?fim:L[L.length-2],al=ataca(u.P,u.m.to).filter(q=>u.P[q]&&u.P[q].c===riv&&'nbrq'.includes(u.P[q].t)&&(V[u.P[q].t]>V[u.P[u.m.to].t]||!defende(u.P,q,riv))).sort((a,b)=>V[u.P[b].t]-V[u.P[a].t])[0];if(!h.length&&al)h.push(`${B(u.m.san)} ameaça ${nome(u.P,al)}.`);const q=T.has('equality')?'A posição, que estava pior, fica igual.':T.has('crushing')?'A vantagem passa a ser decisiva.':T.has('advantage')?'A vantagem fica clara.':'';if(q)h.push(q);if(!t)t=T.has('equality')?'Igualou o jogo':'Vantagem'}}
 return h.length?{t:t||'Solução',h:h.join(' '),l:L.map(x=>x.m.san)}:null}
G.porque=porque;G.xAtaca=ataca;if(typeof module!=='undefined')module.exports={porque,ataca,mapa,defende};
})(typeof window!=='undefined'?window:globalThis);
