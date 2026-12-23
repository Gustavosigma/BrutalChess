// Mede a partida no celular (CPU 4x mais lenta). Sirva a raiz com python3 -m http.server 8102 e rode: node tests/perf/partida-celular.js 8102 depois (PROF=1 mostra as funções mais caras)
const {chromium}=require('playwright');
const [,,port,label='x']=process.argv;
const GAME='e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 c4 c6 cxb5 axb5 Nc3 Bb7 Bg5 b4 Nb1 h6 Bh4 c5 dxe5 Nxe4 Bxe7 Qxe7 exd6 Qf6 Nbd2 Nxd6 Nc4 Nxc4 Bxc4 Nb6 Ne5 Rae8 Bxf7+ Rxf7 Nxf7 Rxe1+ Qxe1 Kxf7 Qe3 Qg5 Qxg5 hxg5 b3 Ke6 a3 Kd6 axb4 cxb4 Ra5 Nd5 f3 Bc8 Kf2 Bf5 Ra7 g6 Ra6+ Kc5 Ke1 Nf4 g3 Nxh3 Kd2 Kb5 Rd6 Kc5 Ra6 Nf2 g4 Bd3'.split(' ');
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2.75,serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Mobile Safari/537.36'});
 await ctx.route(u=>!/localhost/.test(u.host),r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.addInitScript(()=>{localStorage.setItem('brutalchess2',JSON.stringify({acct:1,tour:1,name:'T'}));window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([e.startTime,e.duration]))).observe({type:'longtask'})});
 await p.goto(`http://localhost:${port}/index.html#jogar`,{waitUntil:'load'});await p.waitForTimeout(4000);
 const c=await ctx.newCDPSession(p);await c.send('Performance.enable');await c.send('Profiler.enable');
 const M=async()=>{const m=(await c.send('Performance.getMetrics')).metrics;const o={};m.forEach(x=>o[x.name]=x.value);return o};
 await p.evaluate(()=>__ev("PL.tc=600;PL.inc=0;botMove=function(){};startGame(false,null,PL.bot||'pipo','w')"));
 await p.waitForTimeout(1500);
 await c.send('Emulation.setCPUThrottlingRate',{rate:4});
 const out={label};
 const idle=async(n)=>{await p.waitForTimeout(1200);const a=await M();await p.waitForTimeout(5000);const z=await M();out['parado_'+n]={cpu:+((z.TaskDuration-a.TaskDuration)/5*100).toFixed(1),js:+((z.ScriptDuration-a.ScriptDuration)/5*100).toFixed(1),layouts:z.LayoutCount-a.LayoutCount,styles:z.RecalcStyleCount-a.RecalcStyleCount}};
 const N=[0,40,80];let k=0;
 const prof=process.env.PROF;
 for(const stop of N){
  if(stop>k){const ts=[];const a=await M();await p.evaluate(()=>{__lt.length=0});
   if(prof&&stop===80){await c.send('Profiler.setSamplingInterval',{interval:500});await c.send('Profiler.start')}
   for(;k<stop;k++){ts.push(await p.evaluate(([s])=>new Promise(r=>{const t=performance.now();__ev('playMove('+JSON.stringify(s)+',true)');const sync=performance.now()-t;requestAnimationFrame(()=>setTimeout(()=>r([sync,performance.now()-t]),0))}),[GAME[k]]));await p.waitForTimeout(420)}
   const z=await M();const q=(i,f)=>{const s=ts.map(x=>x[i]).sort((a,b)=>a-b);return Math.round(s[Math.floor((s.length-1)*f)])};const lt=await p.evaluate(()=>__lt.map(x=>x[1]));
   out['lances_ate_'+stop]={sync_med:q(0,.5),sync_p95:q(0,.95),quadro_med:q(1,.5),quadro_p95:q(1,.95),longas:lt.length,somaLongas:Math.round(lt.reduce((a,b)=>a+b,0)),cpu_por_lance:Math.round((z.TaskDuration-a.TaskDuration)/ts.length*1000)}
   if(prof&&stop===80){const {profile}=await c.send('Profiler.stop');top(profile)}}
  if(prof&&stop===80){await c.send('Profiler.start');await p.waitForTimeout(5000);const {profile}=await c.send('Profiler.stop');console.log('--idle');top(profile)}
  await idle(stop)}
 // toque numa peça e arrasto
 out.ok=await p.evaluate(()=>__ev('PL.c.history().length+" "+PL.over'));out.errs=errs.slice(0,5);
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
 console.log(JSON.stringify(out,null,1));await b.close()})();
function top(pr){const by={},id={};pr.nodes.forEach(n=>id[n.id]=n);const dt=pr.timeDeltas,self={};pr.samples.forEach((s,i)=>self[s]=(self[s]||0)+dt[i]);const par={};pr.nodes.forEach(n=>(n.children||[]).forEach(c=>par[c]=n.id));const tot={};for(const s in self){const seen=new Set();let n=+s;const nm=x=>{const f=id[x].callFrame;return (f.functionName||'(anon)')+' '+f.url.split('/').pop().split('?')[0]+':'+(f.lineNumber+1)+':'+f.columnNumber};by[nm(n)]=(by[nm(n)]||0)+self[s];while(n){const m=nm(n);if(!seen.has(m)){seen.add(m);tot[m]=(tot[m]||0)+self[s]}n=par[n]}}
 const pt=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).forEach(([n,v])=>console.log((v/1000).toFixed(0).padStart(7)+'ms '+n));console.log('SELF');pt(by,15);console.log('TOTAL');pt(tot,40)}
