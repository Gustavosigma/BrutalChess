/* A busca rápida marca o brilhante e a funda tira quando o lance cede, igual no Raio-X e na revisão; e o PC refaz com o motor completo o que o celular analisou.
   Uso: python3 -m http.server 8080 na raiz e: NODE_PATH=$(npm root -g) node tests/analysis/brilhante-busca.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,x?'→ '+x:'')};
const G=require('./bench/games.json').games,pgn=id=>G.find(g=>g.id===id).pgn.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1366,height:768},serviceWorkers:'block',bypassCSP:true}),p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});localStorage.bc_memoria='0'});
 await p.goto(BASE+'/#analise');await p.waitForTimeout(1500);const ev=x=>p.evaluate(x=>window.__ev(x),x),ate=async(x,s)=>{const t=Date.now();while(Date.now()-t<s*1e3){if(await ev(x))return(Date.now()-t)/1e3;await p.waitForTimeout(200)}return null};
 await p.evaluate(t=>{window.__T=t},pgn('opera'));
 /* motor de verdade, com um defeito opcional: antes do lance `i`, a busca de `nos` nós prefere outro lance; se `cai`, depois dele diz que a vantagem acabou */
 await ev(`void(window.__roda=async(fast,i,nos,cai=1)=>{EVC.clear();const o=pgnOne(splitPgn(window.__T)[0]),E=(await apool(nEngA())),k=i==null?'':posKey(o.fens[i]),k2=k&&posKey(o.fens[i+1]),u=i==null?'':new Chess(o.fens[i]).moves({verbose:true}).map(m=>m.from+m.to).find(x=>x!==o.hist[i].from+o.hist[i].to);
  const L=E.map(e=>({kind:'sf18',search:async(f,q)=>{const r=await e.search(f,q);if(!r||!k||q.nodes!==nos)return r;return f===k?{...r,best:u,lines:r.lines.map(l=>({...l,pv:[u]}))}:cai&&f===k2?{...r,lines:r.lines.map(l=>({...l,t:'cp',v:900}))}:r}}));
  const D={fens:o.fens,moves:o.hist,evs:[],H:o.H,you:'w',cls:[],acc:{},pgn:o.pgn,...(fast?{fast:1}:{})},db=EVDB.get,dp=EVDB.put;EVDB.get=async()=>null;EVDB.put=()=>{};try{await evalBounded(D,0,L,()=>false,null,...aTimes(0,'sf18'))}finally{EVDB.get=db;EVDB.put=dp}
  D._F=null;await clsWarm(D);classify(D);return{br:D.cls.flatMap((k,i)=>k==='brilliant'?[i]:[]),nd:D.evs.map(e=>e.nd||0)}})`);
 const roda=(f,i,n,c=1)=>ev(`window.__roda(${f},${i},${n},${c})`),N=await ev('EVBUD.sf18');
 const A=await roda(1,null,0);ok('Raio-X: os três brilhantes da Ópera',A.br.length===3,A.br.join());
 ok('Raio-X: conferido, guarda a busca rápida',A.nd.every(n=>n<=N.fast));const alvo=A.br[0],sem=A.br.slice(1).join();
 const X=await roda(1,alvo,N.crit,0);ok('Raio-X: a funda só prefere outro lance, continua brilhante',X.br.join()===A.br.join(),X.br.join());
 const Y=await roda(1,alvo,N.crit);ok('Raio-X: a funda mostra que o lance cede, sai o brilhante',Y.br.join()===sem&&Y.nd.flatMap((n,i)=>n===N.crit?[i]:[]).join()===[alvo,alvo+1].join(),Y.br.join());
 const C=await roda(0,null,0);ok('revisão: os mesmos três',C.br.join()===A.br.join()&&C.nd[alvo]===N.crit,C.br.join());
 const D=await roda(0,alvo,N.fast);ok('revisão: a rápida recusa, não é brilhante',D.br.join()===sem,D.br.join());
 const F=await roda(0,alvo,N.crit,0);ok('revisão: a funda só prefere outro lance, continua brilhante',F.br.join()===A.br.join(),F.br.join());
 const B=await roda(0,alvo,N.crit);ok('revisão: a funda mostra que o lance cede, sai o brilhante',B.br.join()===sem,B.br.join());
 /* partida salva pela regra 19, com busca funda em volta do brilhante */
 ok('busca funda guardada volta para a rápida',await ev(`(async()=>{EVC.clear();const o=pgnOne(splitPgn(window.__T)[0]),E=await apool(nEngA()),a=await xPartida(o,null,'w',E,()=>false),v=a.evs.map((e,i)=>i===18||i===19?{...e,nd:EVBUD.sf18.crit,e:{cp:777}}:e);EVC.clear();const g=gidOf(o.hist,o.H);await xEvPut(g,v);const D=await xPartida(o,{gid:g,dp:15,cv:19,ev:1},'w',E,()=>false);await NUV.tira('e:'+g);return D.nova&&D.evs.every((e,i)=>JSON.stringify([e.e,e.nd,e.best])===JSON.stringify([a.evs[i].e,a.evs[i].nd,a.evs[i].best]))&&D.cls.join()===a.cls.join()})()`));
 /* conta analisada pelo celular aberta no PC */
 await ev(`(async()=>{EVC.clear();const o=pgnOne(splitPgn(window.__T)[0]);o.pgn=window.__T;const D=await xPartida(o,null,'w',await apool(nEngA()),()=>false),id=gidOf(o.hist,o.H);D.evs=D.evs.map(e=>({...e,lt:1,e:{cp:777},lines:(e.lines||[]).map(l=>({...l,e:{cp:777}}))}));
  const g=await xGrava(o,D,'w',id);g.up='x';g.pu=1;g.cv=CLSV-1;g.cnt={brilliant:9};window.__id=id;EVC.clear();const R={...xResumo([g],{u:'zz',site:'chesscom',per:'all'}),cv:CLSV-1,user:'zz',mine:true,next:null};S.xs={'chesscom:zz':{...R,at:Date.now()}};S.xray=R;setSeg('#anMode','m','prof');$('#anProf').hidden=false;$('#anGame').hidden=true;renderXray(R)})()`);
 ok('avaliação do motor leve não vale no PC',await ev('xEvGet(window.__id,XC[window.__id].cls.length+1)')===null);
 const t=await ate("S.xs['chesscom:zz'].cv===CLSV&&!document.querySelector('#xNova')",60);ok('o PC refaz sozinho com o motor completo',t!=null&&await ev("(async()=>{const g=XC[window.__id],v=await xEvGet(g.gid,g.cls.length+1);return g.lv===0&&!!v&&v.every(x=>!x.lt&&x.e.cp!==777)})()"),t+' s');
 ok('com os selos certos',await ev("S.xs['chesscom:zz'].cnt.brilliant")===3);ok('e volta para a fila de envio',await ev('!XC[window.__id].up&&!XC[window.__id].pu'));
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
