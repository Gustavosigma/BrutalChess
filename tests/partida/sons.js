/* Sons calmos: natureza, temas de peça e música opcional. Uso igual ao run.js (servidor na raiz, BASE opcional). SHOT=pasta grava os painéis. */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;
const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
 const abre=async(set,vp)=>{const c=await b.newContext({viewport:vp||{width:390,height:844},hasTouch:!vp,isMobile:!vp,deviceScaleFactor:process.env.SHOT?2:1});
  await c.addInitScript(set=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify(Object.assign({acct:1,tour:1,name:'Teste'},set?{set}:{}))},set);
  const p=await c.newPage();p.erros=[];p.pedidos=[];p.on('pageerror',e=>p.erros.push(String(e)));p.on('request',r=>/\.mp3/.test(r.url())&&p.pedidos.push(r.url().replace(BASE,'')));
  p.ev=x=>p.evaluate(x=>window.__ev(x),x);await p.goto(BASE+'/#jogar');await p.waitForTimeout(2500);return p};
 const p=await abre();
 ok('nada toca antes do primeiro toque',!p.pedidos.length&&!await p.ev('NAT.k'),p.pedidos.join());
 await p.mouse.click(5,400);await p.waitForTimeout(1500);
 ok('ambiente musical começa no primeiro toque',await p.ev('!!NAT.g&&NAT.src.length===2')&&await p.ev('NAT.k')==='sono',String(await p.ev('NAT.k')));
 ok('volume da natureza é baixo',await p.ev('natVol()')<.45&&await p.ev('NAT.buf.duration')>60.2,String(await p.ev('natVol()')));
 ok('música fica desligada',!await p.ev('AMB.on')&&!p.pedidos.some(u=>/music\//.test(u)),p.pedidos.join());
 ok('tema de peça é sereno',await p.ev('S.set.sound')==='sereno');
 for(const t of ['sereno','feltro','bambu','gota','seixo']){await p.ev(`S.set.sound='${t}';preloadPack();['move','capture','castle','check','promote','illegal','correct'].forEach(k=>snd(k))`);await p.waitForTimeout(700);
  ok('sons do tema '+t,await p.ev(`Object.keys(BUF).filter(k=>k.startsWith('${t}/')&&BUF[k] instanceof AudioBuffer).length`)===12)}
 ok('lance alterna gravações',await p.ev("(()=>{let a=[];for(let i=0;i<8;i++){calmSnd('feltro','move',0);a.push(CLAST.Move)}return a.every((x,i)=>!i||x!==a[i-1])})()"));
 await p.ev("S.set.sound='mudo'");await p.mouse.click(5,400);await p.waitForTimeout(500);ok('sem som para a natureza',!await p.ev('NAT.k'));
 await p.ev("S.set.sound='gota';save()");await p.mouse.click(5,400);await p.waitForTimeout(700);ok('natureza volta com o som',await p.ev('!!NAT.g'));
 await p.reload();await p.waitForTimeout(2500);ok('tema escolhido continua ao recarregar',await p.ev('S.set.sound')==='gota');
 await p.mouse.click(5,400);await p.ev("openSettings('music')");await p.waitForTimeout(700);await p.click('[data-nat="mar"]');await p.waitForTimeout(1200);
 ok('trocar de cena',await p.ev('NAT.k')==='mar'&&await p.ev('!!NAT.g'));
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/painel.png'});
 await p.click('#natT');await p.waitForTimeout(500);ok('desligar a natureza',!await p.ev('NAT.k')&&await p.ev('S.set.nat')===false);
 await p.click('[data-tg="amb"]');await p.waitForTimeout(900);ok('ligar a música',await p.ev('AMB.on')&&p.pedidos.some(u=>/music\//.test(u)));
 await p.ev("S.set.nat=true;S.set.natk='sono';natSync()");ok('ambiente musical pausa com a música',!await p.ev('NAT.k'));await p.ev("S.set.natk='mar';natSync()");ok('natureza toca junto com a música',await p.ev('NAT.k')==='mar');await p.ev('S.set.nat=false;natSync()');
 await p.ev("document.querySelector('.modal .x').click()");await p.waitForTimeout(500);await p.ev('qsSheet()');await p.waitForTimeout(600);ok('ajuste rápido mostra a natureza desligada',await p.evaluate(()=>!document.querySelector('#mshNat').classList.contains('on')));
 await p.click('#mshNat');await p.waitForTimeout(700);ok('ajuste rápido liga a natureza',await p.ev('!!NAT.k'));
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/rapido.png'});
 const q=await abre({v14:1,v2:1,sound:'piano',amb:true,track:'mix:lofi',ambv:16});ok('conta antiga no padrão migra',await q.ev('S.set.sound')==='sereno'&&await q.ev('S.set.amb')===false);
 const r=await abre({v14:1,v2:1,sound:'nes',amb:true,track:'cool-vibes',ambv:16},{width:1366,height:768});ok('escolhas da pessoa ficam',await r.ev('S.set.sound')==='nes'&&await r.ev('S.set.amb')===true);
 const u=await abre({v14:1,v2:1,calm1:1,sound:'feltro',natk:'riacho'});ok('padrão anterior vira sono e sereno',await u.ev('S.set.natk')==='sono'&&await u.ev('S.set.sound')==='sereno');
 const er=[p,q,r,u].flatMap(x=>x.erros);ok('sem erros de JavaScript',!er.length,er.join(' | '));
 await b.close();process.exit(falhas?1:0)})();
