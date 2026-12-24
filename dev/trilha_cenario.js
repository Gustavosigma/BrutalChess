/* Monta as folhas de objetos do Caminho dos Puzzles (dev/trilha/<fase>.webp) e imprime as medidas para o OBJ de dev/trilha2d.js.
   Desenhos: Hexagon Pack, Kenney Vleugels (kenney.nl), CC0, em dev/art/trilha/kenney.js. Só entram os que ficam em pé: casa em ângulo parecia torta.
   A cor de cada um é escurecida e puxada para a fase aqui; na tela não há filtro. Uso: NODE_PATH=$(npm root -g) node dev/trilha_cenario.js */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
/* l: quanto de cada canal fica; r: contorno (some no chão da fase) */
const FASES={
campos:{l:[.76,.82,.6],r:'#1D3F27',k:[71,76,52,62,94,119]},
bosque:{l:[.74,.8,.5],r:'#2C3116',k:[74,79,60,59,41,111]},
canion:{l:[.95,.7,.6],r:'#45190F',k:[127,51,47,61,142,82,111]},
picos:{l:[.62,.84,.86],r:'#0C2F32',k:[74,79,36,60,73,67]},
nuvens:{l:[.88,.68,.82],r:'#371830',k:[71,76,121,109,67]},
estrelas:{l:[.74,.76,1],r:'#171840',k:[73,77,13,45,83,92,121]}};
const ESC=4.6,MAX=440;
(async()=>{const arte=fs.readFileSync(path.join(__dirname,'art/trilha/kenney.js'),'utf8'),b=await chromium.launch(),p=await b.newPage();await p.addScriptTag({content:arte+';window.K=K;window.KD=KD'});const out={};
for(const [f,c] of Object.entries(FASES)){const r=await p.evaluate(async({c,ESC,MAX})=>{
  const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const cor=(h,fogo)=>h.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi,m=>{let x=m.slice(1);if(x.length===3)x=[...x].map(q=>q+q).join('');const v=[0,2,4].map(i=>parseInt(x.substr(i,2),16)),y=.3*v[0]+.59*v[1]+.11*v[2];return fogo?m:hex(...v.map((q,i)=>(q*.74+y*.26)*c.l[i]*.92))});
  const it=[];for(const k of c.k){const o=K[k],fogo=k===111,e=Math.min(ESC,MAX/Math.max(o.b[2],o.b[3])),w=Math.ceil(o.b[2]*e),h=Math.ceil(o.b[3]*e);
   /* o contorno do desenho original é o traçado de caixa maior (no empate, o mais escuro) */
   const T=document.createElementNS('http://www.w3.org/2000/svg','svg');T.innerHTML=o.h;document.body.appendChild(T);const luz=q=>{const x=(q.getAttribute('fill')||'').slice(1);return/^[0-9a-f]{6}$/i.test(x)?[0,2,4].reduce((s,i)=>s+parseInt(x.substr(i,2),16),0):999};
   const cont=[...T.querySelectorAll('path')].filter(q=>luz(q)<999&&!q.hasAttribute('fill-opacity')).map(q=>{const z=q.getBBox();return{q,a:Math.round(z.width*z.height/(o.b[2]*o.b[3])*20),l:luz(q)}}).sort((m,n)=>n.a-m.a||m.l-n.l)[0].q.getAttribute('fill');T.remove();
   let cru=o.h.replace(/fill="#000000" fill-opacity="0?\.10?"/g,'fill="none"');if(!fogo)cru=cru.split(`fill="${cont}"`).join('fill="@"');
   if(k===13)cru=cru.replace(/#(F|E|D|C)[0-9A-F]([A-F0-9]{2})00/g,'#8E93E6'); /* amarelo é só da casa da vez */
   const s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${o.b.join(' ')}"><defs>${cor(KD)}</defs>${cor(cru,fogo).split('@').join(c.r)}</svg>`,i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent(s);await i.decode();it.push({k,w,h,i,e})}
  /* prateleiras */
  const L=1024;let x=0,y=0,l=0;it.sort((a,b)=>b.h-a.h).forEach(o=>{if(x+o.w>L){x=0;y+=l+4;l=0}o.x=x;o.y=y;x+=o.w+4;l=Math.max(l,o.h)});const C=document.createElement('canvas');C.width=L;C.height=y+l;const g=C.getContext('2d');it.forEach(o=>g.drawImage(o.i,o.x,o.y));
  return{u:C.toDataURL('image/webp',.9),w:L,h:C.height,o:Object.fromEntries(it.map(o=>[o.k,[o.x,o.y,o.w,o.h,+o.e.toFixed(2)]]))}},{c,ESC,MAX});
 fs.writeFileSync(path.join(__dirname,'trilha',f+'.webp'),Buffer.from(r.u.split(',')[1],'base64'));out[f]={h:r.h,o:r.o}}
console.log(JSON.stringify(out));await b.close()})();
