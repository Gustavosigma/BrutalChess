/* Caminho dos Puzzles em 2D (direção "Anoitecer"). Carregado só quando a tela abre.
   Uma estrada de casas, em curva regular, sobre camadas chapadas da cor da fase, com mata e marcos em volta. Os objetos vêm em
   folhas prontas (dev/trilha/<fase>.webp, feitas por dev/trilha_cenario.js): nenhum encosta no caminho nem em outro. Quem conduz é a peça, que sobe de posto a cada fase (peão, cavalo, bispo, torre, dama, rei). */
(function(){
/* fase: g chão, b barra, d casas feitas [clara, escura, lado], t casas por vir [clara, escura, lado, número], ar partícula */
const F={
campos:{n:'Campos do Vale',g:'#234A2D',b:'#142E1B',d:['#79B56C','#68A35D','#3C6E3C'],t:['#3B6E46','#31603C','#1A3A23','#CFE6CB'],ar:'folha',f:['#C9B458','#8DB56B']},
bosque:{n:'Bosque do Rio',g:'#3D4220',b:'#262A12',d:['#B3B95C','#9FA54C','#646A2B'],t:['#626A35','#555D2C','#2D3115','#E4E6BE'],ar:'folha',f:['#D09A4C','#A3A85A']},
canion:{n:'Cânion Rubro',g:'#5B261C',b:'#3A160F',d:['#D98A5E','#C6774C','#83432A'],t:['#8A4433','#7A3A2B','#43190F','#F5CFBB'],ar:'po',f:['#E0A67C','#B8704C']},
picos:{n:'Picos Nevados',g:'#103B3E',b:'#0A282B',d:['#63B4B0','#50A19D','#256A68'],t:['#266266','#1D5458','#0B2C2F','#BFE0DC'],ar:'neve',f:['#DCEBEB','#8FB5B7']},
nuvens:{n:'Templo das Nuvens',g:'#4A2440',b:'#2F1528',d:['#CE86AC','#BB7299','#743F5F'],t:['#743F65','#653557','#33152B','#F0CFE1'],ar:'folha',f:['#D9A3BF','#A8708F']},
estrelas:{n:'Mar de Estrelas',g:'#1F2150',b:'#131433',d:['#8F96EA','#7B82D8','#43488F'],t:['#3D4289','#343877','#15173B','#D2D5F7'],ar:'estrela',f:['#E6E6FF','#9FA3DD']}};
const FS=Object.keys(F),N=24,T=6*N,PASSO=55,LG=57,CIMA=376,BAIXO=104,OURO=['#F2B632','#A87412'];
const r1=v=>Math.round(v*10)/10,mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
/* a curva é a de um rio: a direção oscila como um seno, então a curvatura nunca dá tranco e todas as voltas são iguais.
   Duas ondas inteiras por fase: uma fase começa exatamente onde a outra termina. y sobe a partir da base da fase */
const VOLTA=1.2,K=2400,TB=(()=>{const L=[[180,0,VOLTA]],ds=N*PASSO/K;let x=180,y=0;for(let i=1;i<=K;i++){const a=VOLTA*Math.cos(4*Math.PI*(i-.5)/K);x+=Math.sin(a)*ds;y+=Math.cos(a)*ds;L.push([x,y,VOLTA*Math.cos(4*Math.PI*i/K)])}return L})(),H=r1(TB[K][1]);
/* ponto na casa s (fração vale), com a normal; aqui y desce, e a casa 0 fica embaixo */
const P=s=>{const v=Math.floor(s/N),q=(s-v*N)/N*K,i=Math.min(K-1,Math.floor(q)),t=q-i,A=TB[i],B=TB[i+1],a=A[2]+(B[2]-A[2])*t;return{x:A[0]+(B[0]-A[0])*t,y:H-(A[1]+(B[1]-A[1])*t)-v*H,nx:Math.cos(a),ny:Math.sin(a)}};
const linha=(a,b,k=6)=>{let o='';const n=Math.max(1,Math.round((b-a)*k));for(let i=0;i<=n;i++){const p=P(a+(b-a)*i/n);o+=(i?'L':'M')+r1(p.x)+' '+r1(p.y)}return o};
/* centro da casa i no caminho inteiro; a casa T é o disco da chegada */
const GX=i=>i<T?P(i%N+.5).x:P(N+1).x,GY=i=>i<T?(5-Math.floor(i/N))*H+P(i%N+.5).y:P(N+1).y;
/* contorno de uma casa, em volta do próprio centro */
const casa=(i,l=LG)=>{const c=P(i+.5),A=[],B=[];for(let j=0;j<=8;j++){const p=P(i+j/8);A.push([p.x-c.x+p.nx*l/2,p.y-c.y+p.ny*l/2]);B.unshift([p.x-c.x-p.nx*l/2,p.y-c.y-p.ny*l/2])}return'M'+[...A,...B].map(q=>r1(q[0])+' '+r1(q[1])).join('L')+'Z'};
const CASA=Array.from({length:N},(_,i)=>casa(i));
const el=(c,h,s)=>{const e=document.createElement('div');e.className=c;if(h)e.innerHTML=h;if(s)e.style.cssText=s;return e};
const ani=(e,kf,o)=>e&&e.animate?e.animate(kf,o):null,FX=z=>1-(1-z)**3;
/* curva amostrada: o movimento inteiro roda no compositor */
const curva=(ms,n,fn)=>Array.from({length:n+1},(_,j)=>({offset:j/n,transform:fn(j/n*ms/1000)}));
const svg=(h,o='')=>`<svg width="1" height="1" aria-hidden="true"${o}>${h}</svg>`;
/* chão da fase: camadas chapadas em volta do caminho. Quanto mais longe, mais calma a onda; cada camada tem a sua espessura */
const CAM=[[140,84],[198,56],[266,36],[352,22],[462,13],[602,8],[772,5]];
function chao(f,larg){const c=F[FS[f]],n=CAM.length;let o='';
 CAM.map((q,j)=>[...q,j]).filter(q=>q[0]-84<larg/2).reverse().forEach(([l,a,j])=>{const w=4*Math.PI/H,r=Math.min(96,.92/(a*w*w)),X=(y,d)=>180+d*(l-r)+a*Math.sin(w*(H-y)),y0=r+6+j*6,y1=H-r+2-j*6,tom=mix(c.g,c.d[0],.02+.021*(n-1-j)),lado=mix(c.g,c.b,.38);let e='',g='';
  for(let y=y0;y<=y1;y+=9){e+=(e?'L':'M')+r1(X(y,1))+' '+r1(y);g=`L${r1(X(y,-1))} ${r1(y)}`+g}
  const d=e+g+'Z';o+=`<g stroke-width="${r1(2*r)}" stroke-linejoin="round"><path d="${d}" transform="translate(0 6)" fill="${lado}" stroke="${lado}"/><path d="${d}" fill="${tom}" stroke="${tom}"/></g>`});
 if(f<5){const u=F[FS[f+1]],k=Math.ceil(larg/180)+2,d=y=>{let s=`M${180-k*180} -40V${y}`;for(let i=-k;i<k;i++)s+=`Q${270+i*180} ${y+(i%2?-20:20)} ${360+i*180} ${y}`;return s+'V-40Z'};o+=`<path d="${d(30)}" fill="${mix(c.g,c.b,.55)}"/><path d="${d(23)}" fill="${u.g}"/>`}
 return o}
/* folhas de objetos: [x, y, largura, altura, pontos por unidade do desenho] */
const OBJ={campos:{h:346,o:{52:[811,0,67,92,4.6],62:[0,0,344,346,4.6],71:[542,0,89,211,4.6],76:[635,0,63,146,4.6],94:[348,0,190,300,4.6],119:[702,0,105,138,4.6]}},bosque:{h:308,o:{41:[0,0,189,308,4.6],59:[193,0,234,282,4.6],60:[431,0,178,278,4.6],74:[613,0,115,182,4.6],79:[817,0,87,133,4.6],111:[732,0,81,153,4.6]}},canion:{h:232,o:{47:[381,0,132,203,4.6],51:[702,0,76,149,4.6],61:[0,0,184,232,4.6],82:[782,0,92,84,4.6],111:[617,0,81,153,4.6],127:[517,0,96,155,4.6],142:[188,0,189,207,4.6]}},picos:{h:561,o:{36:[0,0,334,424,4.6],60:[338,0,178,278,4.6],67:[520,0,192,243,4.6],73:[716,0,150,188,4.6],74:[870,0,115,182,4.6],79:[0,428,87,133,4.6]}},nuvens:{h:390,o:{67:[223,0,192,243,4.6],71:[419,0,89,211,4.6],76:[723,0,63,146,4.6],109:[512,0,207,210,4.6],121:[0,0,219,390,4.6]}},estrelas:{h:632,o:{13:[733,0,221,219,4.6],45:[594,0,135,258,4.6],73:[0,444,150,188,4.6],77:[154,444,169,166,4.6],83:[327,444,92,84,4.6],92:[0,0,367,440,3.72],121:[371,0,219,390,4.6]}}};
/* marcos da fase: [objeto, x, altura a partir da base, escala]; mato: [objeto, escala], sorteado em grupos no que sobra */
const LUG={
campos:[[62,104,74,1.68],[94,262,292,1.76],[119,100,520,1.95],[94,-92,300,1.5],[62,470,560,1.5],[119,452,150,1.5],[94,-190,760,1.4]],
bosque:[[59,100,84,1.53],[41,262,298,1.76],[111,92,530,1.4],[60,262,742,1.76],[59,480,120,1.6],[60,-110,560,1.6],[41,-150,200,1.45],[59,505,690,1.4]],
canion:[[61,96,78,2.08],[142,268,302,2.08],[111,208,296,1.4],[47,100,512,2.21],[61,264,738,2.08],[61,470,130,2],[142,-120,300,1.8],[47,-60,640,2],[61,-190,700,2.1],[142,490,560,1.8],[47,560,330,2]],
picos:[[36,100,66,1.53],[60,262,290,2.08],[67,98,508,2.08],[36,264,732,1.47],[36,490,150,1.7],[60,-110,330,2],[36,-170,640,1.6],[67,480,560,1.8],[60,590,420,1.9]],
nuvens:[[121,96,72,1.69],[109,266,300,2.21],[67,98,510,2.08],[121,264,726,1.69],[121,470,150,1.45],[67,-100,300,1.8],[109,-130,640,1.9],[67,500,560,1.8]],
estrelas:[[13,102,82,2.21],[45,262,296,2.21],[121,98,506,1.69],[13,266,744,2.08],[45,480,170,2],[13,-110,330,2],[121,-150,650,1.4],[13,500,600,2]]};
const MATO={campos:[[71,1.3],[76,1.35],[52,1.5],[71,1.15]],bosque:[[74,1.4],[79,1.5],[74,1.25]],canion:[[127,1.35],[51,1.35],[82,1.3]],picos:[[74,1.35],[79,1.45],[73,1.1]],nuvens:[[71,1.25],[76,1.4]],estrelas:[[73,1.15],[83,1.35],[77,1.05],[83,1.05]]};
/* rio que passa por baixo da estrada, no meio da fase */
const RIO={bosque:['#2F5A5E','#3B6E70','#6FA5A0'],picos:['#2F7C8C','#4A9AA8','#A9DAE0']},YR=443,rio=x=>YR+13*Math.sin(x/74)+5*Math.sin(x/31+1);
const acaso=(i,f)=>{const v=Math.sin(i*127.1+f*17.3)*43758.5453;return v-Math.floor(v)};
/* pontos do caminho, com as pontas das fases vizinhas, para medir distância */
const EIXO=Array.from({length:121},(_,i)=>P(-2+i*28/120));
function objetos(f,larg){const fim=f===5?P(N+1):0;const id=FS[f],O=OBJ[id].o,feitos=[],e0=180-larg/2,e1=180+larg/2;
 const cx=(k,x,y,z)=>{const a=O[k],w=a[2]/a[4]*z,h=a[3]/a[4]*z;return{k,x,y,w,h,z}},perto=(o,d)=>EIXO.some(p=>{const X=Math.max(o.x-o.w/2,Math.min(p.x,o.x+o.w/2)),Y=Math.max(o.y-o.h,Math.min(p.y,o.y));return Math.hypot(p.x-X,p.y-Y)<d});
 const livre=(o,m,d)=>!perto(o,d)&&!(fim&&Math.abs(o.x-fim.x)<o.w/2+66&&o.y-o.h<fim.y+82)&&!feitos.some(q=>Math.abs(q.x-o.x)<(q.w+o.w)/2+m&&o.y-o.h<q.y+m&&q.y-q.h<o.y+m)&&!(RIO[id]&&[-.5,0,.5].some(t=>{const y=rio(o.x+o.w*t);return o.y>y-24&&o.y-o.h<y+22}));
 /* o marco encolhe ou anda um pouco até caber sem encostar no caminho */
 LUG[id].forEach(([k,x,h,z])=>{for(let i=0;i<30;i++){const o=cx(k,x,H-h+[0,12,24,-12,36,-24][i%6],z*(1-.07*Math.floor(i/6)));if(x+o.w/2>e0-60&&x-o.w/2<e1+60&&livre(o,0,34)){o.m=1;feitos.push(o);break}}});
 let n=0;for(let l=0;l<17;l++)for(let c=-Math.ceil(larg/72)-1;c<=larg/72+1;c++){n++;const R=j=>acaso(n*7+j,f),x=180+c*36+(l%2)*18+(R(0)-.5)*12,y=52+l*50+(R(1)-.5)*14;if(y>H-8)continue;
  /* grupos: a mata fecha em alguns pontos e abre clareiras em outros */
  if(Math.sin(x/61+f*2.1)+Math.sin(y/83+f*1.3+x/170)+(R(2)-.5)*.9<.12)continue;const M=MATO[id],[k,z]=M[Math.floor(R(3)*M.length)],o=cx(k,x,y,z*(.9+R(4)*.2));if(o.y-o.h>26&&livre(o,3,46))feitos.push(o)}
 return feitos.sort((a,b)=>a.y-b.y)}
/* fase 6, em cima de tudo: o castelo onde o rei chega. Com tudo resolvido, a lua acende e as bandeiras sobem */
function castelo(tudo,larg){const c=F.estrelas,t=v=>mix(c.g,'#C9CCFF',v),lx=196,ly=-240,ch=t(.13),ld=mix(c.g,c.b,.5),est=[[-150,-36],[-122,30],[-168,78],[128,-70],[168,-8],[142,64],[-96,-88],[92,-112]];
 let ceu='';for(let i=0;i<larg/22;i++){const x=180+(acaso(i,3)-.5)*larg,y=-34-acaso(i,8)*330;if(Math.hypot(x-lx,y-ly)>124&&Math.hypot((x-lx)/190,(y+100)/70)>1)ceu+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(.9+acaso(i,5)*1.3)}"/>`}
 return`<g fill="${t(.42)}">${ceu}</g><circle cx="${lx}" cy="${ly}" r="104" fill="${t(tudo?.34:.12)}"/>${[[-52,-44,17],[-70,8,10],[48,-60,12],[66,-14,19],[-14,-78,8]].map(q=>`<circle cx="${lx+q[0]}" cy="${ly+q[1]}" r="${q[2]}" fill="${t(tudo?.27:.08)}"/>`).join('')}${est.map(q=>`<path d="M0-6Q1-1 6 0 1 1 0 6-1 1-6 0-1-1 0-6" transform="translate(${lx+q[0]} ${ly+q[1]})" fill="${tudo?OURO[0]:t(.5)}"/>`).join('')}
 <ellipse cx="${lx}" cy="-94" rx="176" ry="50" fill="${ld}"/><ellipse cx="${lx}" cy="-106" rx="176" ry="50" fill="${t(.08)}"/><ellipse cx="${lx}" cy="-114" rx="124" ry="34" fill="${ch}"/>`}
const bandeiras=lx=>[[-1,-294],[-49,-252],[45,-258],[18,-213]].map(([x,y],i)=>`<g transform="translate(${lx+x} ${y})"><path d="M0 0V-24" stroke="#EDE6D8" stroke-width="2.4" stroke-linecap="round"/><path class="q-bd" style="animation-delay:${-i*.4}s" d="M1-24Q9-28 16-23 20-20 24-22L20-15 24-9Q18-7 13-10 7-14 1-11Z" fill="${OURO[0]}"/></g>`).join('');
/* API: Trilha2D(rolagem, {n, pin, w, h, calm, amigos, peca, fase, tocar, amigo}) */
window.Trilha2D=function(sc,o){
 let n=o.n,pin=o.pin,vivo=true;const w=o.w,h=o.h,z=Math.min(w/360,1.25),HZ=H*z,TZ=CIMA*z,FIM=6*HZ+TZ+BAIXO*z,X0=(w-360*z)/2,VW=w/z,am=o.amigos||new Map(),fs=[],calm=o.calm;
 const W=el('t2'+(calm?' q-calm':''),'',`height:${FIM}px`);sc.replaceChildren(W);
 FS.forEach((id,f)=>{const e=el('q-fa','',`top:${f<5?(5-f)*HZ+TZ:0}px;height:${HZ+1+(f<5?0:TZ)+(f?0:BAIXO*z)}px;background:${F[id].g}`);W.appendChild(e);fs.push({c:F[id],e,ok:false})});
 const topo=el('q-in','',`left:${X0}px;top:${TZ}px;transform:scale(${z})`),via=el('q-vi'),frente=el('q-fr');topo.append(via,frente);W.appendChild(topo);
 const nf=i=>Math.min(5,Math.floor(i/N)),fase=i=>fs[nf(i)];if(n>=T)pin=T;
 /* estrada: traços grossos sobre a mesma curva; o tracejado de uma casa faz o xadrez e o de n casas, o que já foi feito */
 const faz=(S,f)=>{const q=Math.max(0,Math.min(N,n-f*N));S.v.querySelectorAll('.q-fe').forEach(p=>p.setAttribute('stroke-dasharray',`${q*PASSO} 9999`));
  S.v.querySelectorAll('.q-fx').forEach(p=>{let d='';for(let i=1;i<q;i+=2)d+=(d?` ${PASSO} `:`0 ${PASSO} `)+PASSO;p.setAttribute('stroke-dasharray',d?d+' 9999':'0 9999')});
  S.t.forEach((t,i)=>{const G=f*N+i,s=G<n?'si':G===pin?'at':'no';if(t.dataset.s!==s)t.dataset.s=s})};
 function monta(f){const S=fs[f];if(S.ok)return;S.ok=true;const c=S.c,pos=`left:${X0}px;top:${f<5?0:TZ}px;transform:scale(${z})`,d=linha(0,N),y=(5-f)*H,tr=(dy,l,cor,x='')=>`<path d="${d}" pathLength="${N*PASSO}" transform="translate(0 ${dy})" stroke-width="${l}" stroke="${cor}" ${x}/>`;
  const id=FS[f],tudo=n>=T,A=OBJ[id],img=(k,x,y,z,x2='',cl='')=>{const a=A.o[k],e=z/a[4];return el('q-ob'+cl,'',`left:${r1(x-a[2]*e/2)}px;top:${r1(y-a[3]*e)}px;width:${r1(a[2]*e)}px;height:${r1(a[3]*e)}px;background:url(dev/trilha/${id}.webp?v=1) ${r1(-a[0]*e)}px ${r1(-a[1]*e)}px/${r1(1024*e)}px ${r1(A.h*e)}px;${x2}`)};
  let agua='';if(RIO[id]){const q=RIO[id],xa=Math.floor(180-VW/2-20),d=dy=>{let s='';for(let x=xa;x<=180+VW/2+30;x+=10)s+=(s?'L':'M')+x+' '+r1(rio(x)+dy);return s};agua=`<g fill="none" stroke-linecap="round"><path d="${d(4)}" stroke-width="50" stroke="${mix(c.g,c.b,.6)}"/><path d="${d(0)}" stroke-width="42" stroke="${q[0]}"/><path d="${d(3)}" stroke-width="27" stroke="${q[1]}"/>${[-7,4,12].map((y,i)=>`<path class="q-ag" style="animation-duration:${9+i*3}s" d="${d(y)}" stroke-width="2.4" stroke="${q[2]}" stroke-opacity=".55" stroke-dasharray="${[26,14,20][i]} ${[134,146,140][i]}"/>`).join('')}</g>`}
  S.e.appendChild(el('q-in',svg(chao(f,VW)+agua+(f<5?'':castelo(tudo,VW))),pos));
  const cen=el('q-in','',pos);objetos(f,VW).forEach((q,i)=>cen.appendChild(img(q.k,q.x,q.y,q.z,q.m?'':`animation-delay:${-(i%7)*.9}s`,q.k===111?' q-fg':!q.m&&i%5===0&&id!=='estrelas'&&q.k!==82?' q-vt':'')));
  if(f===5){cen.appendChild(img(92,196,-102,1.62));if(tudo)cen.appendChild(el('q-bs',svg(bandeiras(196)),'left:0;top:0'))}
  S.e.appendChild(cen);
  const R=i=>{const v=Math.sin(i*127.1+f)*43758.5453;return v-Math.floor(v)},L=calm?0:{neve:9,folha:4,estrela:14,po:7}[c.ar],ar=el('q-in','',pos);
  for(let i=0;i<L;i++){const t=c.ar,D=t==='estrela'?2+R(i+3)*3:t==='neve'?26+R(i)*18:t==='folha'?34+R(i)*20:20+R(i)*14,s=r1(3+R(i+7)*3);
   ar.appendChild(el('q-ar '+t,t==='folha'?`<svg width="14" height="10" viewBox="-8 -6 16 12" aria-hidden="true"><path d="M-6 0C-2-5 3-5 7-1 3 4-2 4-6 0Z" fill="${c.f[i%2]}"/></svg>`:'',`${t==='folha'?'':`width:${s}px;height:${s}px;border-radius:50%;background:${c.f[0]};`}left:${r1(180-VW/2+R(i+50)*VW)}px;top:${t==='estrela'||t==='po'?r1(R(i+99)*H):-14}px;animation-duration:${D.toFixed(1)}s;animation-delay:${(-R(i+99)*D).toFixed(1)}s`))}
  S.e.appendChild(ar);
  /* largada e chegada: um disco em cada ponta do caminho */const ponta=(s,r,cor,lado,x='')=>{const p=P(s);return`<g transform="translate(${r1(p.x)} ${r1(p.y)})"><circle r="${r+3}" cy="17" fill="#000" fill-opacity=".16"/><circle r="${r+3}" cy="10" fill="${lado}"/><circle r="${r+3}" fill="${lado}"/><circle r="${r}" fill="${cor}"/>${x}</g>`};
  S.v=el('q-es',svg(`${f?'':ponta(-.55,37,c.d[0],c.d[2])}<g fill="none">${tr(17,LG+6,'#000','stroke-opacity=".16"')}${tr(10,LG+6,c.t[2])}${tr(10,LG+6,c.d[2],'class="q-fe"')}${tr(0,LG+6,c.t[2])}${tr(0,LG,c.t[0])}${tr(0,LG,c.t[1],`stroke-dasharray="0 ${PASSO} ${PASSO} 0"`)}${tr(0,LG+6,c.d[2],'class="q-fe"')}${tr(0,LG,c.d[0],'class="q-fe"')}${tr(0,LG,c.d[1],'class="q-fx"')}</g>${f<5?'':ponta(N+1,50,tudo?OURO[0]:c.t[0],tudo?OURO[1]:c.t[2],tudo?'':`<path d="M-19 13L-23-11-10.5-2 0-18 10.5-2 23-11 19 13Zm0 4h38v5h-38z" fill="${c.t[3]}"/>`)}`),`top:${y}px;z-index:${6-f}`);S.t=[];
  for(let i=0;i<N;i++){const G=f*N+i,p=P(i+.5),t=el('q-nm',`<b>${i+1}</b><svg width="22" height="18" viewBox="-11 -9 22 18" aria-hidden="true"><path pathLength="1" d="M-7 .5L-2 5.5 7.500-5.5" stroke="${mix(c.d[2],c.b,.45)}"/></svg>`,`left:${r1(p.x)}px;top:${r1(p.y)}px;color:${c.t[3]}`);S.t.push(t);S.v.appendChild(t);
   const a=am.get(G);if(a&&G!==pin){const l=p.x>180?-1:1,b=document.createElement('button');b.type='button';b.className='q-am';b.style.cssText=`left:${r1(p.x+p.nx*l*46)}px;top:${r1(p.y+p.ny*l*46)}px`;b.title=a.n;b.setAttribute('aria-label',a.n+', casa '+(i+1)+' da fase '+(f+1));b.innerHTML=`<span>${a.h}</span>${a.q>1?`<em>+${a.q-1}</em>`:''}`;b.onclick=()=>o.amigo&&o.amigo(a.id);S.v.appendChild(b)}}
  faz(S,f);via.appendChild(S.v)}
 const refaz=f=>{const S=fs[f];if(!S.ok)return;S.ok=false;S.e.replaceChildren();S.v.remove();monta(f)};
 /* casa da vez, convite nas próximas e a peça */
 const vez=el('q-vz'),conv=el('q-cv'),to=el('q-to',`<div class="q-so"></div><div class="q-vo"><div class="q-id"></div></div>`);frente.append(conv,vez,to);
 to.setAttribute('role','button');to.tabIndex=0;to.setAttribute('aria-label','Resolver o próximo puzzle');to.onclick=()=>o.tocar();to.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.tocar()}};
 let posto=-1;const veste=f=>{if(posto===f)return;posto=f;to.querySelector('.q-id').innerHTML=o.peca(f)};
 const poe=()=>{const i=pin%N,x=r1(GX(pin)),y=r1(GY(pin)),c=fase(pin).c;to.style.transform=`translate(${x}px,${y}px)`;veste(nf(pin));if(pin>=T){vez.innerHTML=conv.innerHTML='';return}
  vez.style.cssText=`left:${x}px;top:${y}px`;vez.innerHTML=svg(`<path d="${CASA[i]}" transform="translate(0 10)" fill="${OURO[1]}" stroke="${OURO[1]}" stroke-width="6" stroke-linejoin="round"/><path d="${CASA[i]}" fill="${OURO[0]}" stroke="${OURO[0]}" stroke-width="6" stroke-linejoin="round"/>`);
  conv.innerHTML='';if(!calm)for(let j=1;j<=5&&pin+j<T;j++)conv.appendChild(el('q-cx',svg(`<path d="${CASA[(pin+j)%N]}" fill="${c.t[3]}"/>`),`left:${r1(GX(pin+j))}px;top:${r1(GY(pin+j))}px;animation-delay:${j*.13}s`))};
 const yDe=i=>Math.max(0,Math.min(FIM-h,GY(i)*z+TZ-h*(i>=T?.8:.6)));
 let fv=-1;
 function ve(){const y=sc.scrollTop,m=Math.max(0,Math.min(5,5-Math.floor((y-TZ+h*.6)/HZ)));fs.forEach((S,f)=>{const t=f<5?(5-f)*HZ+TZ:0,b=(6-f)*HZ+TZ+(f?0:BAIXO*z),on=t<y+h&&b>y;if(t<y+h*1.8&&b>y-h*.8)monta(f);if(S.on!==on){S.on=on;S.e.classList.toggle('q-on',on)}});if(m!==fv){fv=m;o.fase&&o.fase(m,F[FS[m]])}}
 function vai(y,ms){const a=sc.scrollTop,t0=performance.now();return new Promise(ok=>{if(calm||ms<20||Math.abs(y-a)<1){sc.scrollTop=y;ve();return ok()}const k=t=>{if(!vivo)return ok();const q=Math.min(1,Math.max(0,(t-t0)/ms)),e=q<.5?4*q**3:1-(2-2*q)**3/2;sc.scrollTop=a+(y-a)*e;q<1?requestAnimationFrame(k):ok()};requestAnimationFrame(k)})}
 const nap=ms=>new Promise(r=>setTimeout(r,ms));
 const onda=(x,y,cor)=>[0,130].forEach(d=>{const e=el('q-on2','',`left:${r1(x)}px;top:${r1(y)}px;border-color:${cor}`);frente.insertBefore(e,vez);const a=ani(e,[{transform:'scale(.5,.36)',opacity:.7},{transform:'scale(2.5,1.8)',opacity:0}],{duration:720,delay:d,easing:'cubic-bezier(.15,.7,.3,1)',fill:'both'});a?a.onfinish=()=>e.remove():e.remove()});
 /* a peça sai da casa i para a i+1 */
 async function passo(i,som){if(!vivo)return;const f=nf(i),g=nf(i+1),fim=i+1>=T,longe=g!==f||fim,x0=GX(i),y0=GY(i),x1=GX(i+1),y1=GY(i+1),d=x1<x0?-1:1,V=longe?.86:.46,AL=longe?96:44;if(longe)monta(g);
  if(calm){n=i+1;pin=i+1;if(fim)refaz(g);faz(fs[f],f);faz(fs[g],g);poe();vai(yDe(pin),0);som&&som();return}
  const vo=to.querySelector('.q-vo'),so=to.querySelector('.q-so');to.classList.add('q-mv');conv.innerHTML='';
  ani(vez,curva(200,6,t=>`translateY(${(7*Math.sin(t/.4*Math.PI)).toFixed(1)}px)`),{duration:200});ani(vo,curva(170,6,t=>{const a=Math.sin(t/.34*Math.PI);return`translateY(${(6*a).toFixed(1)}px) scale(${(1+a*.13).toFixed(3)},${(1-a*.2).toFixed(3)})`}),{duration:170,fill:'forwards'});
  await nap(170);if(!vivo)return;
  /* a casa fica feita e recebe o visto enquanto a peça voa */
  n=i+1;pin=-1;faz(fs[f],f);const t0=fs[f].t[i%N];ani(vez,[{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});ani(t0.querySelector('path'),[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:300,delay:90,fill:'backwards',easing:'ease-out'});
  const ms=V*1000;ani(to,[{transform:`translate(${x0}px,${y0}px)`},{transform:`translate(${x1}px,${y1}px)`}],{duration:ms,easing:longe?'ease-in-out':'linear',fill:'forwards'});
  ani(vo,curva(ms,22,t=>{const q=t/V,s=Math.sin(q*Math.PI);return`translateY(${(-s*AL).toFixed(1)}px) rotate(${(-8*d*Math.cos(q*Math.PI)*(q>0&&q<1?1:0)).toFixed(1)}deg) scale(${(g!==f?Math.abs(Math.cos(q*Math.PI))*.94+.06:1-s*.04).toFixed(3)},${(1+s*.09).toFixed(3)})`}),{duration:ms,fill:'forwards'});
  ani(so,[{transform:'none'},{transform:'scale(.55)'},{transform:'none'}],{duration:ms});if(g!==f)setTimeout(()=>vivo&&veste(g),ms/2);
  vai(yDe(i+1),ms+260);await nap(ms-10);if(!vivo)return;
  pin=i+1;if(fim)refaz(g);faz(fs[g],g);poe();[to,vo,vez].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));som&&som();const y=t=>7*Math.exp(-6*t)*Math.cos(14*t)*Math.max(0,1-t/.56);
  ani(vez,curva(560,18,t=>`translateY(${y(t).toFixed(2)}px)`),{duration:560});
  ani(vo,curva(620,20,t=>{const p=Math.exp(-7*t)*Math.cos(17*t)*(1-t/.62);return`translateY(${y(t).toFixed(2)}px) scale(${(1+p*.15).toFixed(3)},${(1-p*.2).toFixed(3)})`}),{duration:620});
  onda(x1,y1,fs[g].c.t[3]);await nap(420);to.classList.remove('q-mv')}
 /* fase completa: a onda passa pelas 24 casas, de baixo para cima */
 async function festa(f){monta(f);n=Math.max(n,(f+1)*N);faz(fs[f],f);if(calm)return;conv.innerHTML='';const c=fs[f].c;await vai(Math.max(0,Math.min(FIM-h,(5-f)*HZ+TZ+HZ/2-h/2)),700);if(!vivo)return;
  for(let i=0;i<N;i++){const p=P(i+.5),e=el('q-cx q-fs',svg(`<path d="${CASA[i]}" transform="translate(0 9)" fill="${c.d[2]}"/><path d="${CASA[i]}" fill="${mix(c.d[i%2],'#ffffff',.42)}"/>`),`left:${r1(p.x)}px;top:${r1((5-f)*H+p.y)}px`);frente.insertBefore(e,vez);
   const a=ani(e,[{transform:'none',opacity:0},{transform:'translateY(-11px)',opacity:1,offset:.35,easing:'ease-in'},{transform:'translateY(2px)',opacity:1,offset:.72},{transform:'none',opacity:0}],{duration:560,delay:i*44,easing:'ease-out',fill:'both'});a?a.onfinish=()=>e.remove():e.remove()}
  await nap(1500);if(vivo&&f<5)await vai(yDe((f+1)*N-1),500)}
 /* ao abrir, a estrada sobe casa a casa e a peça pousa */
 function abre(){if(calm)return;const y=sc.scrollTop;[...via.querySelectorAll('.q-nm')].map(e=>[e,(parseFloat(e.style.top)+parseFloat(e.parentNode.style.top)+CIMA)*z]).filter(q=>q[1]>y&&q[1]<y+h).sort((a,b)=>b[1]-a[1]).forEach(([e],i)=>ani(e,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:320,delay:60+i*32,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}));
  ani(to.querySelector('.q-vo'),[{transform:'translateY(-54px)',opacity:0},{transform:'translateY(0) scale(1.1,.84)',opacity:1,offset:.6},{transform:'translateY(0) scale(.97,1.04)',offset:.8},{transform:'none'}],{duration:520,delay:120,easing:'cubic-bezier(.5,0,.6,1)',fill:'backwards'});setTimeout(()=>vivo&&pin>=0&&onda(GX(pin),GY(pin),fase(pin).c.t[3]),440)}
 sc.scrollTop=yDe(pin);ve();poe();if(o.abre)abre();sc.addEventListener('scroll',ve,{passive:true});
 return{passo,festa,vai:()=>vai(yDe(pin),650),longe:()=>Math.abs(sc.scrollTop-yDe(pin))>h*.8,y:()=>sc.scrollTop,poeY:y=>{sc.scrollTop=y;ve()},amigos(m){const v=am.size||m.size;am.clear();m.forEach((a,k)=>am.set(k,a));if(v)fs.forEach((S,f)=>refaz(f));ve()},para(){vivo=false;sc.removeEventListener('scroll',ve);W.remove()},F,FS}};
window.Trilha2D.F=F;window.Trilha2D.FS=FS;
})();
