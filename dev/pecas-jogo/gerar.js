/* Conjuntos de peças próprios do BrutalChess, em SVG. Uso: node dev/pecas-jogo/gerar.js [nome...]
   Escreve pieces/<nome>.json no formato do app: {wK:'data:image/svg+xml;base64,...', ...}.
   Torneados (buxo, metal, ebano, cristal, porcelana): perfil de torno cortado em faixas; cada faixa recebe o mesmo
   degradê horizontal, esticado na própria largura, e um tom conforme a inclinação. Fichas: disco com o desenho do chessnut. */
const fs=require('fs'),path=require('path');
const n1=v=>+v.toFixed(1),svg=(vb,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${s}</svg>`;

/* ---------- perfis [raio, y], de baixo para cima ---------- */
const BASE=[[31,93],[32,90.5],[31.5,86.5],[27.5,84],[26.5,82],[27.5,80],[25.5,77.5]];
const bola=(r,cy,de=.95)=>{const o=[];for(let a=-de;a<=1.001;a+=.13)o.push([r*Math.cos(Math.asin(Math.max(-1,Math.min(1,a)))),cy-r*a]);o.push([.1,cy-r]);return o};
const PERFIL={
K:[...BASE,[18,71],[13.5,61],[12,51],[12.5,47.5],[19,46],[19,43.5],[14,42],[15.5,40],[13,38.5],[14,34],[19,22.5],[18.5,20.5],[11,17.5],[5.5,15.5],[4,14]],
Q:[...BASE,[18,71],[13,61],[11.5,52],[12,48.5],[18.5,47],[18.5,44.5],[13.5,43],[15,41],[12.5,39.5],[13.5,35],[17,28.5],[16.5,27]],
B:[...BASE,[17,71],[12,61],[10,53],[10.5,50],[17,48.5],[17,46],[11.5,44.5],[12.5,43],[10.5,41.5],[14.5,36],[15,31],[12,24.5],[6.5,18.6],...bola(4,14.8,.75)],
R:[...BASE,[19,72],[16.5,62],[16,50],[17.5,46],[22.5,42.5],[22.5,40],[20.5,38.8],[22,37],[22.5,23]],
P:[[27,93],[28,90.5],[27.5,87],[24,84.5],[23,82.7],[23.5,81],[21,78.5],[14,71.5],[10,62],[9.5,57.5],[16,56],[16,53.5],[10,52],...bola(13,40.5,.86)],
N:[...BASE,[25,76]]};
function amostra(p){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/1.6));
 for(let k=0;k<n;k++){const t=k/n,f=j=>{const m1=(c[j]-a[j])*.32,m2=(d[j]-b[j])*.32,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m1+(3*t2-2*t3)*c[j]+(t3-t2)*m2};o.push([f(0),f(1)])}}
 o.push(p[p.length-1]);const r=[o[0]];for(const q of o)if(r[r.length-1][1]-q[1]>.55)r.push(q);return r}
const contorno=S=>{const e=S.map(([r,y])=>`${n1(50-r)} ${n1(y)}`),d=S.map(([r,y])=>`${n1(50+r)} ${n1(y)}`).reverse(),b=S[0][0],y=S[0][1];return`M${e.join('L')}L${d.join('L')}Q50 ${n1(y+b*.16)} ${n1(50-b)} ${n1(y)}Z`};
const grad=(id,st)=>`<linearGradient id="${id}">${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;

const CRUZ='M47.700 3.500h4.600v3.800h4.200v4.300h-4.200v5h-4.600v-5h-4.200V7.300h4.200Z';
const COROA='M34.500 32 29.500 13.500 41.500 23 50 9 58.500 23 70.500 13.500 65.500 32Q50 36.800 34.500 32Z',PONTAS=[[29.500,12.500],[50,7.500],[70.500,12.500]];
/* cavalo: cabeça, crina, queixo */
const CAV={h:'M71 78C74 64 74 49 68 37 63.500 28 57 22 50.500 19.500L46.500 10.500 41 18.500C36 21 32 26 29 33.500L20.500 47.500C18 52 19 57 23.500 59L27 60.500C30.500 62 34 61 36.500 58 39.500 54.500 43 53 47.500 52 46 60 34 66 30.500 78Z',
 crina:'M50.500 19.500C57 22 63.500 28 68 37 74 49 74 64 71 78H60C64 64 64 50 59 40 56 33 52 27 45 22.500L46.500 10.500Z',
 queixo:'M47.500 52C52 50 55.500 46 56 40.500',olho:'M37.500 32.500C39.500 30.300 42.500 30.200 44.500 31.500 43 34.300 39.500 35 37.500 32.500Z',nariz:'M24.300 50.200a1.700 1.500 0 1 0 3.300.4a1.700 1.500 0 1 0-3.300-.4Z',boca:'M23.500 56.500 30.500 53.500'};

function torneada(k,M){const S=amostra(PERFIL[k]),C=contorno(S),t=M.tons;let g=[[],[],[]];
 for(let i=0;i<S.length-1;i++){const[r0,y0]=S[i],[r1,y1]=S[i+1],inc=(r0-r1)/(y0-y1),q=inc>.75?2:inc<-.35?0:1,R=Math.max(r0,r1);
  g[q].push(`<path d="M${n1(50-r0)} ${n1(y0+.9)}h${n1(2*r0)}L${n1(50+r1)} ${n1(y1)}h${n1(-2*r1)}Z"/>`)}
 let x=`<defs>${grad('a',t[0])}${grad('b',t[1])}${grad('c',t[2])}<clipPath id="s"><path d="${C}"/></clipPath></defs>`;
 const cav=k==='N',cz=k==='K';
 const st=`stroke="${M.linha}" stroke-width="${M.esp||3}" stroke-linejoin="round"`;
 x+=`<path d="${C}" fill="${M.linha}" ${st}/>`;if(cz)x+=`<path d="${CRUZ}" fill="${M.linha}" ${st}/>`;if(cav)x+=`<path d="${CAV.h}" fill="${M.linha}" ${st}/>`;if(k==='Q')x+=`<g fill="${M.linha}" ${st}><path d="${COROA}"/>${PONTAS.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.900"/>`).join('')}</g>`;
 x+=`<g clip-path="url(#s)"><path d="${C}" fill="${M.tons[1][Math.floor(M.tons[1].length/2)][1]}"/>${['a','b','c'].map((id,i)=>g[i].length?`<g fill="url(#${id})">${g[i].join('')}</g>`:'').join('')}${M.anel?M.anel(k):''}</g>`;
 if(cz)x+=`<path d="${CRUZ}" fill="${M.cruz||`url(#c)`}"/>`;
 if(k==='R')x+=`<path d="M27.500 22h45v2.500a22.500 3.600 0 0 1-45 0Z" fill="url(#c)"/><path d="M37.500 21v8.600h5.500V21ZM57 21v8.600h5.500V21Z" fill="${M.linha}"/>`;
 if(k==='Q')x+=`<path d="${COROA}" fill="url(#b)"/><path d="M50 9 58.500 23 70.500 13.500 65.500 32Q50 36 50 36Z" fill="${M.crina}" opacity=".5"/><path d="M34.500 30.500q15.500 4.600 31 0" fill="none" stroke="${M.linha}" stroke-width="1.500"/>${PONTAS.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.900" fill="${M.cruz||'url(#c)'}"/>`).join('')}`;
 if(k==='B')x+=`<path d="M52.500 34.500 58.300 25" stroke="${M.linha}" stroke-width="2.600" stroke-linecap="round"/>`;
 if(cav)x+=`<clipPath id="h"><path d="${CAV.h}"/></clipPath><path d="${CAV.h}" fill="url(#b)"/><g clip-path="url(#h)"><path d="${CAV.crina}" fill="${M.crina}"/><path d="M66 31 57 37M70.500 41 61 44.500M73 52 63 53.500M74 63.500 63 63" stroke="${M.linha}" stroke-width="1.700" stroke-linecap="round"/><path d="${CAV.h}" fill="none" stroke="${M.brilho}" stroke-width="3" stroke-dasharray="0 178 62 300"/></g><path d="${CAV.queixo}" fill="none" stroke="${M.linha}" stroke-width="1.900" stroke-linecap="round"/><path d="${CAV.olho}${CAV.nariz}" fill="${M.linha}"/><path d="${CAV.boca}" stroke="${M.linha}" stroke-width="1.600" stroke-linecap="round"/>${M.anel?M.anel('N2'):''}`;
 return svg('0 0 100 100',x)}

const anel=(c,...L)=>L.map(([y,h,r])=>`<path d="M${50-r} ${y}q${r} ${n1(r*.12)} ${2*r} 0v${h}q${-r} ${n1(r*.12)} ${-2*r} 0Z" fill="${c}"/>`).join('');
const COLAR={K:43.4,Q:44.400,B:45.900,P:53.400,R:39.800};
const liso=(esc,som,meio,luz,som2)=>[[0,som],[.16,meio],[.34,luz],[.55,meio],[.86,som],[1,som2||esc]];
const MAT={
buxo:{w:{linha:'#4a2c12',crina:'#c98f4c',brilho:'#ffe9bd',tons:[liso('#7d4e20','#a26a30','#c48a48','#e0b272','#8a5826'),liso('#a06a30','#c89250','#e9bd7e','#fbe0ae','#a87238'),liso('#c08a48','#e0b06c','#f8d9a2','#fff0cd','#cf9c5c')]},
 b:{linha:'#1c0906',crina:'#4d1d12',brilho:'#c57a58',tons:[liso('#250c07','#35120b','#4c1c11','#73331f','#2a0e08'),liso('#35120b','#4f1d12','#74301d','#a85a3a','#3d150d'),liso('#4f1d12','#76321e','#9a4a30','#cf8562','#5d2416')]}},
metal:{w:{linha:'#3a434d',crina:'#9aa7b3',brilho:'#fff',tons:[[[0,'#66727e'],[.2,'#aab5bf'],[.33,'#e6ecf0'],[.42,'#7f8b96'],[.75,'#94a0ab'],[1,'#525d68']],[[0,'#7c8894'],[.14,'#c3ccd4'],[.3,'#fff'],[.42,'#aab5bf'],[.6,'#c6cfd7'],[.84,'#eef2f5'],[1,'#74808c']],[[0,'#b4bec7'],[.3,'#fff'],[.55,'#dde3e8'],[1,'#98a4af']]]},
 b:{linha:'#0b0e12',crina:'#2a3139',brilho:'#9fb0c0',tons:[[[0,'#0e1216'],[.2,'#29313a'],[.33,'#53606d'],[.42,'#1a2026'],[.75,'#232a32'],[1,'#0b0e12']],[[0,'#171c22'],[.14,'#36404a'],[.3,'#8393a3'],[.42,'#2a323a'],[.6,'#363f49'],[.84,'#5a6876'],[1,'#151a1f']],[[0,'#333d47'],[.3,'#a4b3c1'],[.55,'#55626f'],[1,'#262e36']]]}},
ebano:{w:{linha:'#57482f',crina:'#ddd0b2',brilho:'#fff',cruz:'#d9a53a',tons:[liso('#a3926d','#bfae89','#d8cab0','#efe5d0','#ab9a76'),liso('#c9b993','#dfd2b4','#f4ecdb','#fffdf6','#cdbd98'),liso('#dccfb0','#efe6d2','#fdf9ef','#fff','#ddd0b2')]},
 b:{linha:'#0a0908',crina:'#1d1a18',brilho:'#8d857d',cruz:'#d9a53a',tons:[liso('#0b0a09','#141210','#211e1b','#3b3632','#0d0c0b'),liso('#121010','#1f1c1a','#312d2a','#655d56','#161413'),liso('#221f1c','#38332f','#4f4943','#8f867d','#2a2623')]}},
porcelana:{w:{linha:'#23407a',crina:'#4a74bd',brilho:'#fff',tons:[liso('#9fb2cf','#bccbe0','#d8e2ef','#eef3f9','#a9bbd5'),liso('#c5d2e4','#dde6f1','#f5f8fc','#fff','#cbd7e7'),liso('#d6e0ed','#ecf1f8','#fff','#fff','#dbe4f0')]},
 b:{linha:'#0a1530',crina:'#0f2150',brilho:'#9db9ee',tons:[liso('#0a1634','#0f2048','#173064','#284a8c','#0b1838'),liso('#0f2048','#1a3570','#27499a','#5a81cf','#122654'),liso('#1a3570','#2c509f','#446bbb','#86a7e6','#1f3d7e')]}}};
const pinta=(k,c)=>{const y=COLAR[k];let o='';if(k!=='N2')o+=anel(c,[86.300,1.200,33],[88.800,1.200,33]);if(y)o+=anel(c,[y,1.700,22]);
 if(k!=='N2'&&k!=='N'&&k!=='P')for(let i=-2;i<=2;i++){const x=50+i*5.200*(1-Math.abs(i)*.06),q=66-Math.abs(i)*.6;o+=`<path d="M${n1(x)} ${n1(q-3.4)}q2.200 3.400 0 6.800q-2.200-3.400 0-6.800Z" fill="${c}"/>`}
 if(k==='P')o+=anel(c,[39.500,1.600,13.500]);return o};
const ouro=k=>{const y=COLAR[k];if(k==='N2')return'';return anel('#8a5f16',[85.400,3.400,33])+anel('#e9bb55',[85.800,2.200,33])+`<path d="M34 86.500h9v1.700h-9Z" fill="#fff0c0" opacity=".85"/>`+(y?anel('#8a5f16',[y-1,3.300,22])+anel('#e9bb55',[y-.6,2.200,22]):'')};
MAT.ebano.w.anel=MAT.ebano.b.anel=ouro;MAT.porcelana.w.anel=k=>pinta(k,'#2f5bb0');MAT.porcelana.b.anel=k=>pinta(k,'#dbe7fb');
/* cristal: degradê com cortes secos vira faceta */
const face=(L)=>{const o=[];L.forEach((c,i)=>{o.push([+(i/L.length).toFixed(3),c],[+((i+1)/L.length).toFixed(3),c])});return o};
MAT.cristal={w:{linha:'#3f7f98',esp:2.4,crina:'#8fcbdc',brilho:'#fff',tons:[face(['#8cc7da','#d2eef5','#a9d9e6','#79b8cd','#9fd2e1']),face(['#b4e0eb','#f4fdff','#d3f0f6','#9fd3e2','#c6e9f1']),face(['#d9f3f8','#fff','#eefbfd','#bfe5ee','#e2f6fa'])]},
 b:{linha:'#1a0d33',esp:2.4,crina:'#3b2169',brilho:'#d3bcff',tons:[face(['#2a164f','#57379a','#3a2070','#221141','#331c61']),face(['#3d2377','#8a63d6','#5a38a0','#321b62','#4b2d8b']),face(['#5a38a0','#b797f2','#7d57c8','#4a2c88','#6a45b4'])]}};

/* ---------- fichas: disco com o desenho do chessnut (Alexis Luengas, Apache 2.0) ---------- */
const CN=JSON.parse(fs.readFileSync(path.join(__dirname,'../../pieces/chessnut.json')));
const fichas=(k,c)=>{const w=c==='w',[a,b,d]=w?['#fffdf8','#e8413c','#8f1d1f']:['#f7b92b','#23307f','#0a0f38'],m=w?'#fff':'#f7b92b';let r='';
 for(let i=0;i<8;i++)r+=`<path d="M41.500 7.600A42 42 0 0 1 58.500 7.600L56.600 17A32 32 0 0 0 43.400 17Z" transform="rotate(${i*45} 50 48)"/>`;
 const g=Buffer.from(CN[c+k].split(',')[1],'base64').toString().replace('<svg ','<svg x="22" y="19" width="56" height="56" ');
 return svg('0 0 100 100',`<circle cx="50" cy="52.500" r="43.500" fill="${d}"/><circle cx="50" cy="48" r="43.500" fill="${d}"/><circle cx="50" cy="48" r="42" fill="${b}"/><g fill="${m}">${r}</g><circle cx="50" cy="48" r="32.500" fill="${d}"/><circle cx="50" cy="48" r="31" fill="${a}"/>${g}`)};

const S={fichas};for(const m in MAT)S[m]=(k,c)=>torneada(k,MAT[m][c]);
const quais=process.argv.slice(2);
for(const s of quais.length?quais:Object.keys(S)){const o={};for(const c of'wb')for(const k of'KQRBNP')o[c+k]='data:image/svg+xml;base64,'+Buffer.from(S[s](k,c).replace(/(\.\d*?)0+(?=[^\d.])/g,(m,a)=>a==='.'?'':a)).toString('base64');
 fs.writeFileSync(path.join(__dirname,'../../pieces',s+'.json'),JSON.stringify(o));console.log(s,Math.round(JSON.stringify(o).length/1024)+' KB')}
