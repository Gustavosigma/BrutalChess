/* Ícone de cada modo: uma peça do conjunto Fofo com adereço do Noto Emoji (Google, Apache 2.0) e caixa de presente do Twemoji (CC BY 4.0). Pato da partida. Sem IA e sem cenário.
   npm i @iconify-json/noto @iconify-json/twemoji em algum lugar; node dev/icones-modos/gera.js <pasta com node_modules>. Gera modos/<modo>.webp (camadas lado a lado) e mostra o VAR.CAM para colar no dev/index.full.html */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const R=path.join(__dirname,'../..'),DI=process.argv[2]+'/node_modules/@iconify-json/';
const S=JSON.parse(fs.readFileSync(R+'/pieces/fofo.json')),L={};let u=0;
const lib=p=>L[p]||(L[p]=JSON.parse(fs.readFileSync(`${DI}${p}/icons.json`)));
/* so/sem=índices das formas que ficam/saem (redesenha sem grupos); tira=só apaga essas formas (na ordem do desenho) */
const E=(p,n,x,y,s,r=0,o={})=>{const d=lib(p),i=d.icons[n],w=i.width||d.width||16,t='u'+(++u);let b=i.body;if(o.tira){let k=-1;b=b.replace(/<(?:path|circle|ellipse)[^>]*?\/>/g,m=>o.tira.includes(++k)?'':m)}if(o.so||o.sem){let k=-1;const defs=[...b.matchAll(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g)].map(m=>m[0]).join('');b='<defs>'+defs+'</defs>'+b.replace(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g,'').replace(/<\/?(defs|g)[^>]*>/g,'').replace(/<(path|circle|ellipse)[^>]*?\/>/g,m=>{k++;return(o.so?o.so.includes(k):!o.sem.includes(k))?m.replace(/<path (?!fill|[^>]*fill)/,'<path fill="'+(o.cor||'#000')+'" '):''})}
 for(const[a,c]of Object.entries(o.troca||{}))b=b.replaceAll(a,c);
 b=b.replace(/id="([^"]+)"/g,`id="${t}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${t}$1)`).replace(/href="#([^"]+)"/g,`href="#${t}$1"`);
 return`<svg class="${o.liso?'':'e'}" viewBox="${o.vb||`0 0 ${w} ${w}`}" style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:${o.esc?`scale(${o.esc}) `:''}rotate(${r}deg) scaleX(${o.fx?-1:1});${o.css||''}">${b}</svg>`},
N=(...a)=>E('noto',...a),
P=(k,x=50,y=50,s=96,r=0,fx=0)=>`<img src='${S[k]}' style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:rotate(${r}deg) scaleX(${fx?-1:1})">`;
const T=(...a)=>E('twemoji',...a);
/* o peão vem do conjunto Suave, com as cores do Fofo */
const V=JSON.parse(fs.readFileSync(R+'/pieces/suave.json')),COR={wP:{'#47413c':'#54432f','#d4d0c9':'#e6d8c0','#f1efeb':'#fbf4e6'},bP:{'#4c4845':'#3f4662','#918c87':'#8d97b8','#625e5b':'#525b7a','#282422':'#1c2032'}};
for(const k in COR)S[k]='data:image/svg+xml;base64,'+Buffer.from(Buffer.from(V[k].split(',')[1],'base64').toString().replace(/#[0-9a-f]{6}/g,c=>COR[k][c]||c)).toString('base64');
/* o pato é o mesmo da partida (VAR.PATO) */
const PT=fs.readFileSync(R+'/dev/index.full.html','utf8').match(/VAR\.PATO=`<svg[^>]*>([\s\S]*?)<\/svg>`/)[1].replace(/<path /g,'<path fill="#f2c14b" stroke="#2a1f0a" stroke-width="20" paint-order="stroke" stroke-linejoin="round" '),
 D=(x,y,s)=>`<svg viewBox="0 0 512 512" style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%">${PT}</svg>`;
const M=require('./cenas.js')({N,T,P,D}),CAM={};
/* CAM[modo]: movimento de cada camada, na ordem do desenho; "(" abre grupo e ")" fecha */
const achata=(L,q,c)=>{for(const e of L)if(e[0]==='g'){c.push('('+e[1]);achata(e[2],q,c);c.push(')')}else{q.push(e);c.push(e[1]||'-')}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:288,height:288}}),g=[];
const css='<style>body{margin:0;background:none}.q{position:relative;width:288px;height:288px;overflow:hidden}.q>*{position:absolute;overflow:visible}.e{filter:drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1px #14191f)}</style>';
for(const k in M){const q=[],c=[];achata(M[k],q,c);CAM[k]=c.join(' ');const W=288*q.length;await p.setViewportSize({width:W,height:288});
 await p.setContent(css+`<div style="display:flex">${q.map(e=>`<div class=q>${e[0]}</div>`).join('')}</div>`);
 const png=(await p.screenshot({omitBackground:true})).toString('base64');
 const w=await p.evaluate(async([s,n])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=192*n;c.height=192;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,192*n,192);return c.toDataURL('image/webp',.88).split(',')[1]},[png,q.length]);
 fs.writeFileSync(`${R}/modos/${k}.webp`,Buffer.from(w,'base64'));
 g.push([k,q.map(e=>e[0]).join('')])}
console.log(JSON.stringify(CAM));
if(process.argv[3]){await p.setViewportSize({width:1500,height:900});const o='exercito canibal atirador peoes brigada extincao atomico pato nevoa crazy escondida 960 colina xeques corrida perde horda torpedo'.split(' ');
 await p.setContent(css+'<body style="background:#11171d;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px">'+o.map(k=>`<div style="background:#1a222b;border-radius:12px;display:flex;flex-wrap:wrap;color:#fff;font:14px sans-serif;height:270px"><div class=q style="zoom:.8">${g.find(e=>e[0]===k)[1]}</div>${k}</div>`).join(''));await p.screenshot({path:process.argv[3],fullPage:true})}
await b.close()})()
