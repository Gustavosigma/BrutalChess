/* Abertura e recarga: nada da página crua pode aparecer antes de o app estar pronto.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/partida/abertura.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;
const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',serviceWorkers:'block'});
 await c.addInitScript(()=>{
  if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});
  /* a cada quadro: a cobertura está opaca? que tela está visível? */
  window.__q=[];const f=()=>{const B=document.getElementById('bcBoot'),coberto=!!B&&!B.classList.contains('off');
   if(document.body&&!coberto)__q.push({cru:!document.body.dataset.view||/Bom treino\./.test(document.querySelector('#hxHi')?.offsetParent?document.querySelector('#hxHi').textContent:''),v:document.body.dataset.view,h:location.hash.slice(1)||'inicio'});requestAnimationFrame(f)};requestAnimationFrame(f)});
 /* rede lenta para os scripts da conta: não podem segurar a tela */
 await c.route(/gstatic|googleapis|jsdelivr/,async r=>{await new Promise(f=>setTimeout(f,6000));r.abort().catch(()=>{})});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 for(const h of ['inicio','perfil','jogar']){
  await p.goto(BASE+'/?t='+h+'#'+h,{waitUntil:'commit'});const t0=Date.now();
  await p.waitForFunction(()=>document.body&&document.body.dataset.view&&!document.getElementById('bcBoot'),null,{timeout:12000}).catch(()=>{});
  const ms=Date.now()-t0,q=await p.evaluate(()=>__q);
  ok('abre '+h+' sem mostrar tela crua',q.length>0&&!q.some(x=>x.cru||x.v!==h),JSON.stringify(q.find(x=>x.cru||x.v!==h)));
  ok('abre '+h+' sem esperar os scripts da conta',ms<5500,ms+' ms');
 }
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));
 await b.close();process.exit(falhas?1:0)})();
