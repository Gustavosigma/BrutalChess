/* Revisão adiantada: joga uma partida no celular, espera a análise do fim e confere que a Revisão abre sem ligar o motor.
   Uso: python3 -m http.server 8080 na raiz e: node tests/partida/previa.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;const ok=(n,v,x='')=>{if(!v)falhas++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' → '+x))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:690},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36'});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'});localStorage.bc_memoria='0'});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));
 const ev=x=>p.evaluate(x=>window.__ev(x),x),espera=ms=>p.waitForTimeout(ms);
 const até=async(x,s)=>{const t=Date.now();while(Date.now()-t<s*1000){if(await ev(x))return Math.round((Date.now()-t)/100)/10;await espera(200)}return null};
 await p.goto(BASE+'/#jogar');await espera(2500);
 await ev(`botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,null,'lia','w')`);
 for(const m of 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 g4 Nd4 Qd1 Nxg4 f3 Nf6 c3 Ne6 d4 exd4 cxd4 Bg7 d5 Nc5 Nc3'.split(' ')){await ev(`(()=>{const x=PL.c.move(${JSON.stringify(m)});bPlay.set(PL.c.fen(),[x.from,x.to])})()`);await espera(700)}
 ok('analisa durante a partida',await até('PRE.done>=10',120)!=null,'done='+await ev('PRE.done'));
 ok('nada de avaliação na tela',await ev('!AN.data'));
 await ev("gameOver('resign')");/* no fim quem termina o trabalho é a janela de resultado, com o que já estava pronto */ok('termina depois do fim',await até("!!(VD.st&&!VD.st.wait)&&!rvBusy",180)!=null);
 ok('solta o motor',await ev('!PRE.E'));
 await ev('APOOL.length=0;goAn()');const s=await até('!!(AN.data&&AN.data.done)',90);
 ok('revisão pronta rápido',s!=null&&s<6,s+' s');ok('sem ligar o motor',await ev('APOOL.length===0'));
 console.log('revisão em',s,'s');
 /* mesma partida sem a análise adiantada, em aparelho limpo: o resultado tem de ser idêntico */
 const res="JSON.stringify([AN.data.cls,AN.data.acc,AN.data.evs.map(x=>x.e)])",A=await ev(res),pgn=await ev('PL.pgn');
 const c2=await b.newContext({viewport:{width:360,height:690},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36'});
 const save=await p.evaluate(()=>localStorage.brutalchess2);await c2.addInitScript(v=>{localStorage.brutalchess2=v;localStorage.bc_memoria='0'},save);const q=await c2.newPage();await q.goto(BASE+'/#analise');await q.waitForTimeout(3000);
 await q.evaluate(g=>window.__ev(`PRE.tick=()=>{};startAnalysis(${JSON.stringify(g)},'w')`),pgn);await q.waitForFunction(()=>window.__ev('!!(AN.data&&AN.data.done)'),null,{timeout:180000});
 const B=await q.evaluate(x=>window.__ev(x),res);ok('mesmo resultado da revisão normal',A===B,A.slice(0,300)+' / '+B.slice(0,300));
 ok('sem erros',!erros.length,erros[0]);await b.close();process.exit(falhas?1:0)})();
