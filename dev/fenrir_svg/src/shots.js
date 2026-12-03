// Gera shots/: cada expressão (boca fechada e aberta) lado a lado com a referência. Uso: node src/shots.js
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=path.join(__dirname,'..');const svg=fs.readFileSync(D+'/fenrir.svg','utf8');
const list=[['neutral','fechada','h'],['neutral','aberta','h_m2'],['calm','fechada','c'],['calm','aberta','c'],['angry','fechada','a'],['angry','aberta','a_m2'],
 ['surprised','fechada','p'],['surprised','aberta','w'],['thinking','fechada','t'],['thinking','aberta','s'],['crown','fechada','r'],['crown','aberta','r_m2'],['calm','piscando','c']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:330},deviceScaleFactor:2});
for(const [e,m,r] of list){
 const html=`<body style="margin:0;background:#232127;font:12px system-ui;color:#9a93a0"><div style="display:flex;gap:10px;padding:10px">
 <div><div id="w" style="width:280px">${svg.replace('width="220" height="243"','width="280" height="309"')}</div><div>SVG · ${e} · ${m}</div></div>
 <div><img src="ref/${r}.webp" style="width:280px;height:309px;object-fit:contain"><div>referência ${r}.webp</div></div></div></body>`;
 fs.writeFileSync(D+'/_shot.html',html);await p.goto('file://'+D+'/_shot.html');
 await p.evaluate(([e,m])=>{const s=document.querySelector('svg');s.setAttribute('class','exp-'+e+(m==='piscando'?' blink':''));
   if(m==='aberta')s.querySelector('#jaw').setAttribute('transform','rotate(7 118 150)');},[e,m]);
 await p.waitForTimeout(350);await p.screenshot({path:`${D}/shots/${e}_${m}.png`,fullPage:true});}
fs.unlinkSync(D+'/_shot.html');
await p.setViewportSize({width:1200,height:900});await p.goto('file://'+D+'/preview.html');await p.waitForTimeout(300);
await p.screenshot({path:D+'/shots/preview_pagina.png'});
await b.close();console.log('ok');})();
