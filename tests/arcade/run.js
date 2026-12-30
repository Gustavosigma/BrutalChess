/* Arena Arcade: sair no meio de um jogo, teclado, fim com pontos e aulas de damas.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/arcade/run.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;
const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:1280,height:720}});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 const ev=x=>p.evaluate(x=>window.__ev(x),x),espera=ms=>p.waitForTimeout(ms);
 await p.goto(BASE+'/#minigames');await espera(2500);
 const comeca=async id=>{await ev(`location.hash='minigames';mgOpen('${id}')`);await espera(300);await p.keyboard.press('Enter');await espera(2900)};
 const sai=async()=>{await ev("location.hash='inicio'");await espera(700);await ev("location.hash='minigames'");await espera(700)};
 for(const id of ['memory','follow','knight']){await comeca(id);await sai();ok(id+': sair sem pontos volta para a lista',await ev("$('#mgRun').hidden&&!$('#mgList').hidden"))}
 await comeca('color');await p.keyboard.press('1');await espera(300);await p.keyboard.press('2');await espera(300);ok('1 e 2 respondem',await ev('G.hits+G.miss===2'));
 await ev('G.score=7');await sai();ok('sair com pontos guarda o resultado',await ev("!$('#mgRun').hidden&&G.ended&&!!$('#mgN')&&S.mg.color===7"));
 await comeca('mate');await ev('G.lives=1;mgBad(null)');await ev("$('#mgBack').click();mgOpen('mate')");await p.keyboard.press('Enter');await espera(1800);ok('derrota agendada não encerra a partida nova',await ev('!G.ended'));
 await ev("location.hash='damas'");await espera(900);
 const n=await ev('DMLES.length');let certas=0;
 for(let i=0;i<n;i++){certas+=await ev(`(()=>{dmLesson(${i});const m=dmMoves(DM.b,'w').find(DMLES[${i}][3]);if(!m)return 0;dmUser(m);return DM.lesDone?1:0})()`);await espera(250)}
 ok('as aulas de damas têm solução',certas===n,certas+'/'+n);
 ok('sem erros de script',!erros.length,erros.join(' | '));
 await b.close();process.exit(falhas?1:0)})();
