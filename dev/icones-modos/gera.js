/* Ícone de cada modo: uma peça do conjunto Suave com um adereço do Noto Emoji (Google, Apache 2.0). Sem IA e sem cenário.
   npm i @iconify-json/noto em algum lugar; node dev/icones-modos/gera.js <pasta com node_modules>. Gera modos/<modo>.webp */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const R=path.join(__dirname,'../..'),D=process.argv[2]+'/node_modules/@iconify-json/';
const S=JSON.parse(fs.readFileSync(R+'/pieces/suave.json')),L={};let u=0;
const lib=p=>L[p]||(L[p]=JSON.parse(fs.readFileSync(`${D}${p}/icons.json`)));
/* so/sem=índices das formas que ficam/saem (redesenha sem grupos); tira=só apaga essas formas (na ordem do desenho) */
const E=(p,n,x,y,s,r=0,o={})=>{const d=lib(p),i=d.icons[n],w=i.width||d.width||16,t='u'+(++u);let b=i.body;if(o.tira){let k=-1;b=b.replace(/<(?:path|circle|ellipse)[^>]*?\/>/g,m=>o.tira.includes(++k)?'':m)}if(o.so||o.sem){let k=-1;const defs=[...b.matchAll(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g)].map(m=>m[0]).join('');b='<defs>'+defs+'</defs>'+b.replace(/<(linear|radial)Gradient[\s\S]*?(<\/\1Gradient>|\/>)/g,'').replace(/<\/?(defs|g)[^>]*>/g,'').replace(/<(path|circle|ellipse)[^>]*?\/>/g,m=>{k++;return(o.so?o.so.includes(k):!o.sem.includes(k))?m.replace(/<path (?!fill|[^>]*fill)/,'<path fill="'+(o.cor||'#000')+'" '):''})}
 b=b.replace(/id="([^"]+)"/g,`id="${t}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${t}$1)`).replace(/href="#([^"]+)"/g,`href="#${t}$1"`);
 return`<svg class="${o.liso?'':'e'}" viewBox="${o.vb||`0 0 ${w} ${w}`}" style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:rotate(${r}deg) scaleX(${o.fx?-1:1})">${b}</svg>`},
N=(...a)=>E('noto',...a),
P=(k,x=50,y=50,s=96,r=0,fx=0)=>`<img src='${S[k]}' style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%;transform:rotate(${r}deg) scaleX(${fx?-1:1})">`;
const M=require('./cenas.js')({N,P});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:288,height:288}}),lista=(process.argv[3]||Object.keys(M).join()).split(',');let g=[];
for(const k of lista){await p.setContent(`<style>body{margin:0;background:none}#q{position:relative;width:288px;height:288px;overflow:hidden}#q>*{position:absolute;overflow:visible}.e{filter:drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1.3px #14191f) drop-shadow(0 0 1px #14191f)}</style><div id=q>${M[k]}</div>`);
 const png=(await p.screenshot({omitBackground:true})).toString('base64');g.push([k,png]);
 const w=await p.evaluate(async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,192,192);return c.toDataURL('image/webp',.9).split(',')[1]},png);
 fs.writeFileSync(`${R}/modos/${k}.webp`,Buffer.from(w,'base64'))}
if(process.argv[4]){await p.setViewportSize({width:1200,height:660});await p.setContent('<body style="margin:0;background:#11171d;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px;box-sizing:border-box">'+g.map(([k,s])=>`<div style="background:#1a222b;border-radius:12px;text-align:center;color:#fff;font:14px sans-serif"><img width=180 src="data:image/png;base64,${s}"><br>${k}</div>`).join(''));await p.screenshot({path:process.argv[4],fullPage:true})}
await b.close()})()
