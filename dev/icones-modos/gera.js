/* Ícone de cada modo: uma peça do conjunto Fofo com adereço do Noto Emoji (Google, Apache 2.0) e paraquedas do Twemoji (CC BY 4.0). Rosto em F(). Sem IA e sem cenário.
   npm i @iconify-json/noto @iconify-json/twemoji em algum lugar; node dev/icones-modos/gera.js <pasta com node_modules>. Gera modos/<modo>.webp (camadas lado a lado) e mostra o VAR.CAM para colar no dev/index.full.html */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const R=path.join(__dirname,'../..'),D=process.argv[2]+'/node_modules/@iconify-json/';
const S=JSON.parse(fs.readFileSync(R+'/pieces/fofo.json')),L={};let u=0;
const lib=p=>L[p]||(L[p]=JSON.parse(fs.readFileSync(`${D}${p}/icons.json`)));
/* so/sem=índices das formas que ficam/saem (redesenha sem grupos); tira=só apaga essas formas (na ordem do desenho) */
const E=(p,n,x,y,s,r=0,o={})=>{const d=lib(p),i=d.icons[n],w=i.width||d.width||16,t='u'+(++u);let b=i.body;if(o.tira){let k=-1;b=b.replace(/<(?:path|circle|ellipse)[^>]*?\/>/g,m=>o.tira.includes(++k)?'':m)}if(o.so||o.sem){let k=-1;const defs=[...b.matchAll(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g)].map(m=>m[0]).join('');b='<defs>'+defs+'</defs>'+b.replace(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g,'').replace(/<\/?(defs|g)[^>]*>/g,'').replace(/<(path|circle|ellipse)[^>]*?\/>/g,m=>{k++;return(o.so?o.so.includes(k):!o.sem.includes(k))?m.replace(/<path (?!fill|[^>]*fill)/,'<path fill="'+(o.cor||'#000')+'" '):''})}
 b=b.replace(/id="([^"]+)"/g,`id="${t}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${t}$1)`).replace(/href="#([^"]+)"/g,`href="#${t}$1"`);
 return`<svg class="${o.liso?'':'e'}" viewBox="${o.vb||`0 0 ${w} ${w}`}" style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:rotate(${r}deg) scaleX(${o.fx?-1:1})">${b}</svg>`},
N=(...a)=>E('noto',...a),
P=(k,x=50,y=50,s=96,r=0,fx=0)=>`<img src='${S[k]}' style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:rotate(${r}deg) scaleX(${fx?-1:1})">`;
const T=(...a)=>E('twemoji',...a);
/* rosto: olho n|meio|feliz|susto|mira|aperta|tonto|roxo; sob bravo|medo; boca; olha=[dx,dy] da pupila; so1 = um olho (perfil do cavalo); pup = só pupilas */
const F=(x,y,s,{olho='n',olha=[0,0],sob,boca,gota,so1,pup}={})=>{const k='#33241a',ln=(d,w=2.6)=>`<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,[a,b]=olha;
 const O=(cx,l)=>{const p=(r=4.6)=>`<circle cx="${cx+a}" cy="${b}" r="${r}" fill="${k}"/><circle cx="${cx+a-1.5}" cy="${b-1.7}" r="1.5" fill="#fff"/>`,br=(rx=8,ry=9)=>`<ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}" fill="#fff" stroke="${k}" stroke-width="1.8"/>`;
  if(pup)return`<circle cx="${cx*1.95+a}" cy="0" r="6" fill="${k}"/><circle cx="${cx*1.95+a-2}" cy="-2" r="2" fill="#fff"/>`;
  if(olho==='feliz')return ln(`M${cx-7} 2q7 -10 14 0`,3);
  if(olho==='aperta'||olho==='mira'&&l<0)return ln(l<0?`M${cx-6} -5l11 5l-11 5`:`M${cx+6} -5l-11 5l11 5`,3);
  if(olho==='tonto')return br(8.5,8.5)+ln(`M${cx} 0m0 0a1.5 1.5 0 0 1 3 0a3.2 3.2 0 0 1 -6.2 0a4.8 4.8 0 0 1 9 -2.4`,1.7);
  if(olho==='susto')return br(9,10.5)+p(3);
  if(olho==='roxo'&&l>0)return`<ellipse cx="${cx}" cy="0" rx="11" ry="11.5" fill="#a78bc4"/>`+br()+p()+`<path d="M${cx-8} 0a8 9 0 0 1 16 0z" fill="#8a6bab" stroke="${k}" stroke-width="1.8"/>`;
  if(olho==='meio')return br()+p()+`<path d="M${cx-8.2} -1a8.2 9.4 0 0 1 16.4 0z" fill="#e3d3b4" stroke="${k}" stroke-width="1.8"/>`;
  return br()+p()},
 S=(cx,l)=>sob==='bravo'?ln(`M${cx-l*8} -7L${cx+l*8} -14`,3.4):sob==='medo'?ln(so1?`M${cx-6} -13q7 -7 14 -2`:`M${cx-l*7} -16L${cx+l*8} -11`,2.8):sob==='n'?ln(`M${cx-6} -14q6 -4 12 0`,2.8):'';
 const B={sorriso:ln('M-8 15q8 8 16 0'),reta:ln('M-6 18h12'),lado:ln('M-7 18q8 3 14 -4'),onda:ln('M-9 18q3 -5 6 0t6 0t6 0'),
  grito:`<path d="M-8 14h16q1 13 -8 13t-8 -13z" fill="#5b1a1a" stroke="${k}" stroke-width="2"/><path d="M-4.500 23q4.500 -4 9 0q-2 3.500 -4.500 3.500t-4.500 -3.500z" fill="#ef6b6b"/>`,
  grin:`<path d="M-11 13h22q0 12 -11 12t-11 -12z" fill="#fff" stroke="${k}" stroke-width="2.2" stroke-linejoin="round"/>`+ln('M-9 18.500h18M0 13v11.500',1.2),
  dentes:`<rect x="-9" y="13.500" width="18" height="9" rx="3.500" fill="#fff" stroke="${k}" stroke-width="2.200"/>`+ln('M-9 18h18M-3 14v8M3 14v8',1.2),
  lingua:ln('M-9 14q9 9 18 0')+`<path d="M1 18.500q-1 9 4 9t3.500 -11z" fill="#ef6b6b" stroke="${k}" stroke-width="1.600"/>`}[boca]||'';
 return`<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%"><g transform="translate(${x} ${y}) scale(${s})">${so1?O(0,1)+S(0,1):O(-10.5,-1)+O(10.5,1)+S(-10.5,-1)+S(10.5,1)}${B}${gota?'<path d="M27 -16q7 9 0 12q-7 -3 0 -12z" fill="#5bc0f5" stroke="#2a7fae" stroke-width="1"/>':''}</g></svg>`};
/* rei sem as duas linhas do meio, que passariam por cima do rosto */{const h='data:image/svg+xml;base64,',t=Buffer.from(S.wK.split(',')[1],'base64').toString();S.wK=h+Buffer.from(t.replace(/<path d="M50 34C[^>]*>/,'')).toString('base64')}
const M=require('./cenas.js')({N,T,P,F}),CAM={};
/* CAM[modo]: movimento de cada camada, na ordem do desenho; "(" abre grupo e ")" fecha */
const achata=(L,q,c)=>{for(const e of L)if(e[0]==='g'){c.push('('+e[1]);achata(e[2],q,c);c.push(')')}else{q.push(e);c.push(e[1]||'-')}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:288,height:288}}),g=[];
const css='<style>body{margin:0;background:none}.q{position:relative;width:288px;height:288px;overflow:hidden}.q>*{position:absolute;overflow:visible}.e{filter:drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1px #14191f)}</style>';
for(const k in M){const q=[],c=[];achata(M[k],q,c);CAM[k]=c.join(' ');const W=288*q.length;await p.setViewportSize({width:W,height:288});
 await p.setContent(css+`<div style="display:flex">${q.map(e=>`<div class=q>${e[0]}</div>`).join('')}</div>`);
 const png=(await p.screenshot({omitBackground:true})).toString('base64');
 const w=await p.evaluate(async([s,n])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=192*n;c.height=192;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,192*n,192);return c.toDataURL('image/webp',.88).split(',')[1]},[png,q.length]);
 fs.writeFileSync(`${R}/modos/${k}.webp`,Buffer.from(w,'base64'));
 for(const f of['rb','ra'])g.push([k,f,q.filter(e=>e[1]!==f&&e[1]!==(f==='ra'?'':'boom')).map(e=>e[0]).join('')])}
console.log(JSON.stringify(CAM));
if(process.argv[3]){await p.setViewportSize({width:1500,height:900});const o='exercito canibal atirador peoes brigada extincao atomico pato nevoa crazy escondida 960 colina xeques corrida perde horda torpedo'.split(' ');
 await p.setContent(css+'<body style="background:#11171d;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px">'+o.map(k=>`<div style="background:#1a222b;border-radius:12px;display:flex;flex-wrap:wrap;color:#fff;font:14px sans-serif;height:270px"><div class=q style="zoom:.8">${g.find(e=>e[0]===k&&e[1]==='rb')[2]}</div>${k}</div>`).join(''));await p.screenshot({path:process.argv[3],fullPage:true})}
await b.close()})()
