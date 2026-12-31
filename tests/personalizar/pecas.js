/* Conjuntos Suave e Entalhado, tabuleiros e efeitos. Uso igual ao tests/partida/run.js (servidor na raiz, BASE opcional; SHOT=pasta grava telas; PC=1 usa janela de computador). */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080',PC=!!process.env.PC;let falhas=0;
const ok=(n,p,x='')=>{if(!p)falhas++;console.log((p?'PASS ':'FAIL ')+n+(p?'':' → '+x))};
(async()=>{const b=await chromium.launch();const c=await b.newContext(PC?{viewport:{width:1366,height:640}}:{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
 const p=await c.newPage(),E=[],R=[];p.on('pageerror',e=>E.push(String(e.stack||e).slice(0,300)));p.on('response',r=>{if(r.status()>=400&&/pieces|boards/.test(r.url()))R.push(r.url())});const ev=x=>p.evaluate(x=>window.__ev(x),x);const shot=n=>process.env.SHOT&&p.screenshot({path:`${process.env.SHOT}/${PC?'pc':'cel'}-${n}.png`});
 await p.goto(BASE+'/#jogar');await p.waitForTimeout(2500);
 ok('Suave, Fofo, Cereja, Maré, Ametista, Samurai, Fantasmas, Meia-luz e Entalhado com 12 peças que abrem',await ev("(async()=>{for(const k of ['suave','fofo','cereja','mare','ametista','samurai','fantasmas','meialuz','entalhado']){const d=await loadSet(k);if(Object.keys(d).length!==12)return false;for(const q in d){const i=new Image();i.src=d[q];await i.decode();if(!i.naturalWidth)return false}}return true})()"));
  ok('tabuleiros abrem',await ev("(async()=>{for(const u of BIMG.map(m=>'boards/'+m[2]+'.jpg')){const i=new Image();i.src=u;await i.decode()}return true})()"));
 await ev("openSettings('pieces')");await p.waitForTimeout(900);
 await shot('painel');
 ok('conjuntos retirados não aparecem',!await p.$('[data-cmb],[data-pc="limpo"],[data-pc="silhueta"],[data-pc="duotom"],[data-pc="traco"]'));
 for(const k of ['fofo','cereja','mare','ametista','samurai','fantasmas','meialuz']){await p.click(`[data-pc="${k}"]`);await p.waitForTimeout(400);await shot(k);ok('escolhe '+k,await ev(`APD.pieces==='${k}'`))}await p.click('[data-pc="entalhado"]');ok('escolhe o Entalhado',await ev("APD.pieces==='entalhado'"));await p.click('[data-pc="suave"]');await p.waitForTimeout(500);await shot('suave');ok('escolhe o Suave',await ev("APD.pieces==='suave'"));
 await p.click('[data-tab="anim"]');
 for(const k of ['corte','derruba','poeira']){await p.click(`[data-k="capfx"] [data-v="${k}"]`);await p.waitForTimeout(250);let tela=0;for(let i=0;i<14;i++){tela+=await p.evaluate(()=>document.querySelectorAll('#apB .fxtela').length);await p.waitForTimeout(110)}ok('captura '+k,k==='derruba'||tela>0,'sem desenho');await p.waitForTimeout(1300)}
 for(const k of ['onda','po','brasa','petala']){await p.click(`[data-k="pouso"] [data-v="${k}"]`);await p.waitForTimeout(150);let t=0;for(let i=0;i<16;i++){const n=await p.evaluate(()=>document.querySelectorAll('#apB .fxtela').length);t+=n;await p.waitForTimeout(90)}ok('chegada '+k,t>0);await p.waitForTimeout(700)}
 await p.waitForTimeout(1500);ok('nada sobra no tabuleiro',await p.evaluate(()=>!document.querySelector('.fxtela')&&document.querySelectorAll('#apB .pc').length<=32));
 await p.click('[data-aps]');await p.waitForTimeout(700);ok('salvou',await ev("S.set.pieces==='suave'&&S.set.capfx==='poeira'&&S.set.pouso==='petala'"));
 await p.reload();await p.waitForTimeout(2500);ok('continua ao recarregar',await ev("S.set.pieces==='suave'&&S.set.pouso==='petala'&&/svg/.test(PSTY.textContent)"));
 {const c2=await b.newContext();await c2.addInitScript(()=>{localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'T',set:{pieces:'nobre'}})});const q=await c2.newPage();await q.goto(BASE+'/#jogar');await q.waitForTimeout(2500);ok('quem usava conjunto retirado passa para o Suave',await q.evaluate(()=>window.__ev('S.set.pieces'))==='suave')}
 ok('sem erro na página',!E.length,E.join('\n'));ok('sem arquivo faltando',!R.length,R.join());await b.close();console.log(falhas?falhas+' falhas':'tudo certo');process.exit(falhas?1:0)})();
