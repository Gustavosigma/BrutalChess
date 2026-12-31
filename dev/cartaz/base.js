// Peças de montagem das cenas do cartaz: tudo em vetor, palco de 720x200
const fs=require('fs'),path=require('path');
const SUAVE=JSON.parse(fs.readFileSync(path.join(__dirname,'../../pieces/suave.json'),'utf8'));
let sem=7,uid=0;const semente=n=>{sem=n},R=(a=1,b=0)=>{sem=(sem*16807)%2147483647;return b+(a-b)*(sem/2147483647)},id=()=>'u'+(++uid),f=n=>+n.toFixed(2);
const mix=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(Math.max(0,Math.min(255,v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
const lin=(i,x1,y1,x2,y2,...p)=>`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${p.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad=(i,cx,cy,r,...p)=>`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${p.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const F=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`,T=(d,c,w=1,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const tela=(i,x='')=>`<rect x="-20" y="-20" width="760" height="240" fill="url(#${i})" ${x}/>`;
// luz em área: soma (tela) ou sombra (multiplica)
const luz=(cx,cy,r,c,a=1,sy=1)=>{const i=id();return`<g style="mix-blend-mode:screen" transform="translate(${cx} ${cy}) scale(1 ${sy})"><defs>${rad(i,0,0,r,[0,c,a],[.35,c,a*.45],[.7,c,a*.12],[1,c,0])}</defs><circle r="${r}" fill="url(#${i})"/></g>`};
const sombra=(cx,cy,rx,ry,a=.6,b=3)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#050308" opacity="${a}" style="filter:blur(${b}px)"/>`;
const desf=(s,b)=>`<g style="filter:blur(${b}px)">${s}</g>`;
// parede de pedra: blocos com cor, luz em cima e sombra embaixo
function pedra(x0,y0,x1,y1,w,h,c1,c2,jt='#0b0708',o={}){let s=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${jt}"/>`,l=0;for(let y=y0;y<y1;y+=h,l++)for(let x=x0-(l%2?w*.5:0);x<x1;){const W=w*R(1.25,.8),c=mix(c1,c2,R());const a=f(x+.7),b=f(y+.7),W2=f(W-1.4),H2=f(h-1.4);
  s+=`<rect x="${a}" y="${b}" width="${W2}" height="${H2}" rx="${o.r||1.6}" fill="${c}"/>`+T(`M${f(a+1.5)} ${f(b+.5)}h${f(W2-3)}`,mix(c,'#ffffff',.16),.7)+T(`M${f(a+1.5)} ${f(b+H2-.4)}h${f(W2-3)}`,mix(c,'#000000',.45),.9);
  if(R()<.5)s+=F(`M${f(a+W2*R(.7,.15))} ${f(b+H2*R(.6,.3))}l${f(R(5,2))} ${f(R(1.5,-1))}l${f(-R(3,1))} ${f(R(2.4,1))}z`,mix(c,'#000000',.3));
  if(R()<.16)s+=T(`M${f(a+W2*.3)} ${b}l${f(R(3,-2))} ${f(H2*.45)}l${f(R(4,-1))} ${f(H2*.4)}`,mix(c,'#000000',.55),.6);x+=W}return s}
// piso em perspectiva com ponto de fuga (vx,vy)
function piso(y0,y1,vx,vy,n,c1,c2,jt,o={}){let s=`<rect x="-20" y="${y0}" width="760" height="${y1-y0+20}" fill="${jt}"/>`;const L=o.linhas||6,X=(k,y)=>vx+(k*(o.passo||60))*((y-vy)/(y1-vy)),Y=i=>y0+(y1-y0)*Math.pow(i/L,o.p||1.7);
  for(let i=0;i<L;i++)for(let k=-n;k<n;k++){const a=Y(i),b=Y(i+1),g=.5,of=o.junta&&i%2?.5:0,q=[[X(k+of,a)+g,a+g*.6],[X(k+1+of,a)-g,a+g*.6],[X(k+1+of,b)-g,b-g*.6],[X(k+of,b)+g,b-g*.6]];if(q[1][0]<-40&&q[2][0]<-40||q[0][0]>760&&q[3][0]>760)continue;
    const c=o.xadrez?((i+k)&1?c1:c2):mix(c1,c2,R()),d=mix(c,'#000000',R(.14));s+=F('M'+q.map(p=>p.map(f).join(' ')).join('L')+'z',d)+T(`M${f(q[0][0])} ${f(q[0][1])}L${f(q[1][0])} ${f(q[1][1])}`,mix(d,'#ffffff',.18),.5)}return s}
// peça do Suave com luz da cena. o: {luz:[dx,dy,cor], amb:cor de sombra, f:força, vira, gira}
function peca(k,cx,base,h,o={}){const u=SUAVE[k],L=h/86,w=100*L,x=cx-50*L,y=base-88.5*L,m=id(),g=id(),r=id(),l=o.luz||[1,-1,'#ffd9a0'],amb=o.amb||'#2a2338',a=o.f==null?.62:o.f;
  const im=`<image href="${u}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}"/>`,cor=(o.cor?`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" fill="${o.cor}" style="mix-blend-mode:multiply"/>`:'');
  const X1=cx+l[0]*w*.42,X2=cx-l[0]*w*.42,Y1=base-h*.5+l[1]*h*.42,Y2=base-h*.5-l[1]*h*.42;
  return`<g transform="${o.gira?`rotate(${o.gira} ${cx} ${base})`:''}${o.vira?` translate(${2*cx} 0) scale(-1 1)`:''}"><defs><mask id="${m}" style="mask-type:alpha">${im}</mask>${lin(g,f(X1),f(Y1),f(X2),f(Y2),[0,amb,0],[.38,amb,a*.25],[1,amb,a])}<filter id="${r}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="erode" radius="${f(L*1.1)}" result="e"/><feOffset in="e" dx="${f(-l[0]*2.2*L)}" dy="${f(-l[1]*2.2*L)}" result="o"/><feComposite in="e" in2="o" operator="out" result="b"/><feGaussianBlur in="b" stdDeviation="${f(L*.55)}"/><feComponentTransfer result="b2"><feFuncA type="linear" slope="1.5"/></feComponentTransfer><feFlood flood-color="${l[2]}"/><feComposite in2="b2" operator="in"/></filter></defs>
  <g style="isolation:isolate">${im.replace('/>',' style="filter:brightness('+(o.br||.98)+')"/>')}<g mask="url(#${m})" style="mix-blend-mode:multiply"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" fill="url(#${g})"/>${cor}</g></g><g style="mix-blend-mode:screen" opacity="${o.rim==null?.95:o.rim}">${im.replace('/>',` filter="url(#${r})"/>`)}</g></g>`}
// grão fino por cima de tudo, para o degradê não ficar liso demais
const grao=(a=.1)=>{const i=id();return`<filter id="${i}"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.4"/></filter><rect width="720" height="200" filter="url(#${i})" opacity="${a}" style="mix-blend-mode:overlay"/>`};
module.exports={semente,R,id,f,mix,lin,rad,F,T,tela,luz,sombra,desf,pedra,piso,peca,grao,SUAVE};
