// Análises da conta entre aparelhos: PC analisa, celular da mesma conta recebe pronto. Serviço local (SQLite). Uso: NODE_PATH=$(npm root -g) node tests/analysis/nuvem.js [url]
const {chromium}=require('playwright'),path=require('path');const url=process.argv[2]||'http://localhost:8080/',PORT=8792,API='http://localhost:'+PORT;
const G=require('./bench/games.json').games,pgn=id=>G.find(g=>g.id===id).pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
const TXT=['opera','legal_trap'].map(pgn).join('\n\n'),NK='a1'.repeat(20);
(async()=>{let ruim=0;const ok=(n,v,x='')=>{if(!v)ruim++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)))};
const M=await import(path.join(__dirname,'../../memoria/local.mjs')),env={DB:M.fakeD1()},log=[],srv=await M.serve(PORT,env,x=>log.push(x)),b=await chromium.launch();
/* conta simulada: o que a nuvem do progresso entrega é a chave S.nk */
const abre=async(mob,nk)=>{const c=await b.newContext({viewport:mob?{width:360,height:711}:{width:1366,height:768},isMobile:mob,hasTouch:mob,serviceWorkers:'block',bypassCSP:true,...(mob?{userAgent:'Mozilla/5.0 (Linux; Android 14) Mobile'}:{})}),e=[];
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());await c.route(/push-config\.js/,r=>r.fulfill({contentType:'text/javascript',body:`window.BC_PUSH_ENDPOINT='';window.BC_EVAL_ENDPOINT='${API}';window.BC_NUV_PASSO=50;`}));
 await c.addInitScript(()=>{localStorage.brutalchess2??=JSON.stringify({acct:1,tour:1,name:'Teste'})});const p=await c.newPage();p.on('pageerror',x=>e.push(x.message));await p.goto(url+'#analise');await p.waitForFunction(()=>window.__ev);
 await p.waitForTimeout(1500);const ev=x=>p.evaluate(x=>window.__ev(x),x);if(nk)await ev(`void(S.nk='${nk}',CLD.id='u1',CLD.loaded=true,CLD.fs=1)`);
 return{c,p,e,ev,async raiox(){const t=Date.now();await p.evaluate(t=>{window.__T=t},TXT);await ev('void(runXray(window.__T,""))');await p.waitForFunction(()=>document.querySelector('#xOut .xr-h'),null,{timeout:15e4});return{ms:Date.now()-t,r:await ev("JSON.stringify(Object.values(XC).map(g=>g.gid+g.cls+JSON.stringify(g.cnt)+g.acc).sort())"),motor:await ev("[...POOL,...APOOL].some(x=>x.st==='on')")}}}};
const linhas=t=>env.DB.raw.prepare('SELECT c FROM partida').all().filter(x=>x.c.startsWith(t)).length,ate=async f=>{for(let i=0;i<120&&!f();i++)await new Promise(r=>setTimeout(r,250));return f()};
try{
 const A=await abre(false,NK),pc=await A.raiox();await A.ev('void NUV.sobe()');ok('PC sobe as 2 partidas do Raio-X',await ate(()=>linhas('xr1:')===2),linhas('xr1:'));
 ok('a chave da conta não sai do aparelho',!JSON.stringify(log).includes(NK)&&!/Morphy|Legal|u1"/i.test(log.map(x=>x.body).join()));
 await A.ev('void NUV.sobe()');await A.p.waitForTimeout(600);const n=log.filter(x=>x.method==='POST').length;await A.ev('void NUV.sobe()');await A.p.waitForTimeout(600);ok('não sobe duas vezes',log.filter(x=>x.method==='POST').length===n);
 const P=await abre(true,NK),cel=await P.raiox();ok('celular recebe pronto, sem ligar o motor',!cel.motor&&cel.ms<15000,[cel.motor,cel.ms]);ok('mesmos selos, contagem e precisão do PC',cel.r===pc.r,[cel.r,pc.r]);
 await P.ev('void NUV.sobe()');await P.p.waitForTimeout(800);ok('o que veio da nuvem não sobe de novo',linhas('xr1:')===2,linhas('xr1:'));
 const O=await abre(true,'b2'.repeat(20));ok('outra conta não encontra',await O.p.evaluate(async t=>{const p=__ev('pgnOne')(__ev('splitPgn')(t)[0]);return await __ev('NUV').xr(p)===null},TXT));await O.c.close();
 /* a mesma partida com as duas: a do motor completo vence, e a do leve chega marcada */
 const acha=X=>X.p.evaluate(async t=>{const p=__ev('pgnOne')(__ev('splitPgn')(t)[0]),e=await __ev('NUV').xr(p);return e&&[e[5].e.cp,e[5].lt||0]},TXT);
 const L=await abre(true,NK);await L.p.evaluate(async t=>{const N=__ev('NUV'),p=__ev('pgnOne')(__ev('splitPgn')(t)[0]),K=await __ev('SHM').key({moves:p.hist,fens:p.fens}),e=(await N.xr(p)).map(x=>({...x,lt:1,e:{cp:777},lines:x.lines.map(l=>({...l,e:{cp:777}}))}));await N.net('/g',N.xrTexto(await N.cfg('xl1',K.m),K.m,e))},TXT);
 const v1=await acha(L);ok('motor completo vence o leve',linhas('xl1:')===1&&v1[0]!==777&&!v1[1],v1);env.DB.raw.prepare("DELETE FROM partida WHERE c LIKE 'xr1:%'").run();const v2=await acha(L);ok('só a do leve: chega marcada como leve',v2[0]===777&&v2[1]===1,v2);await L.c.close();
 /* revisão completa */
 const rev=async X=>{await X.p.evaluate(g=>{__ev('startAnalysis')(g,'w')},pgn('legal_trap'));await X.p.waitForFunction(()=>__ev('AN').data?.done,null,{timeout:2e5});return X.p.evaluate(()=>{const D=__ev('AN').data;return{e:JSON.stringify(D.evs.map(x=>[x.e,x.best,x.nd])),k:D.engK}})};
 const r1=await rev(A);ok('PC sobe a revisão',await ate(()=>linhas('rv1:')===1),linhas('rv1:'));const r2=await rev(P);ok('celular abre a revisão do PC em quarentena, completa',r2.k==='sf18'&&r1.e===r2.e,[r1.k,r2.k]);
 ok('duas chaves viram uma só, igual nos dois lados',await A.p.evaluate(()=>{const m=__ev('mergeProg'),a={nk:'c',xp:1,t:1},b={nk:'a',xp:2,t:2};return m(a,b).nk==='a'&&m(b,a).nk==='a'&&m({xp:1,t:9},b).nk==='a'}));
 ok('sem erros na página',!A.e.length&&!P.e.length,[A.e,P.e]);
}finally{await b.close();srv.closeAllConnections();srv.close()}process.exit(ruim?1:0)})().catch(e=>{console.error(e);process.exit(1)});
