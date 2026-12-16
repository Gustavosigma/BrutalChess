/* Coleta as avaliações do motor (games.json + acc_games.json) (Stockfish 18 NNUE, mesmo pipeline da Revisão: MultiPV 2 em tudo + MultiPV 3 nas críticas)
   para cada partida de games.json e grava evals.json. O bench.js depois roda o classificador (antes e depois) offline sobre
   essas MESMAS avaliações, então a comparação não tem ruído de motor.
   Uso: python3 -m http.server 8080 (raiz) e  node tests/analysis/bench/collect.js  [BASE=… DEPTH=20] */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const BASE=process.env.BASE||'http://localhost:8080/',DEPTH=+process.env.DEPTH||20;
const J={games:[...require('./games.json').games,...require('./acc_games.json').games]};const OUT=path.join(__dirname,'evals.json');
const old=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):{};
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.addInitScript(()=>localStorage.setItem('brutalchess2',JSON.stringify({acct:Date.now(),tour:1,name:'Teste'})));
 await p.goto(BASE,{waitUntil:'load'});await p.waitForTimeout(1500);await p.evaluate(()=>__ev('SF18.load()'));
 for(const g of J.games){if(old[g.id]&&!process.env.FORCE){console.log('cache',g.id);continue}const t=Date.now();
  const r=await p.evaluate(([pg,d])=>__ev('anHeadless')(pg,{depth:d,raw:1}),[g.pgn,DEPTH]);
  if(!r||r.err||r.kind!=='sf18')throw new Error(g.id+' '+JSON.stringify(r&&{err:r.err,kind:r.kind}));
  old[g.id]={kind:r.kind,depth:DEPTH,san:r.san,book:r.book,elo:r.elo,mode:r.mode,fens:r.raw.fens,evs:r.raw.evs,clsAtCollect:r.cls};
  fs.writeFileSync(OUT,JSON.stringify(old));console.log(g.id,r.san.length,'lances',((Date.now()-t)/1000).toFixed(0)+'s')}
 await b.close()})().catch(e=>{console.error(e);process.exit(2)});
