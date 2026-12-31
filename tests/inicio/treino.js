/* Treino de hoje no Início: errar, acertar, ver a explicação e seguir até a última parada, no toque e no clique.
   No celular o tabuleiro do Início é só prévia: resolve-se na tela do treino, e o voltar do aparelho fecha essa tela.
   Uso: NODE_PATH=$(npm root -g) node tests/inicio/treino.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const ERRO={fen:'r1b1kbnr/1pp2ppp/p1p5/4N3/3qP3/8/PPPP1PPP/RNBQK2R w KQkq - 1 6',best:'e5f3',alt:[],g:'x',ok:0,r:1200,k:'blunder',pl:'d3',t:1,why:'Deixa o cavalo de e5 sem defesa',ln:''};
(async()=>{const b=await chromium.launch(),erros=[];
 const caso=async(rot,w,h)=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(e=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',ps:40,xp:900,pr:1300,mypz:[e],pzt:{fork:[14,5],pin:[12,10]}})},ERRO);
  const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&r.nodeType?null:r},x);
  const ate=async(x,ms=20000)=>{for(const t=Date.now();Date.now()-t<ms;await p.waitForTimeout(80))if(await ev(x).catch(()=>0))return true;throw Error(rot+' não chegou em '+x)};
  const toque=(x,y)=>m?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const lance=async u=>{const q=await ev(`(()=>{const r=document.querySelector('#tpB').getBoundingClientRect(),f=TP.b.flip;return ['${u}'.slice(0,2),'${u}'.slice(2,4)].map(s=>{let x='abcdefgh'.indexOf(s[0]),y=8-s[1];if(f){x=7-x;y=7-y}return[r.left+(x+.5)*r.width/8,r.top+(y+.5)*r.height/8]})})()`);await toque(...q[0]);await p.waitForTimeout(120);await toque(...q[1]);await p.waitForTimeout(250)};
  const resolve=async()=>{for(let g=0;g<14;g++){const u=await ev('TP.done?null:TP.busy?0:TP.sol[TP.k]');if(u===null)return;if(u)await lance(u);else await p.waitForTimeout(150)}};
  await p.goto(BASE+'/#inicio');await ate('!!TP.p&&!TP.done');await p.waitForTimeout(500);
  const tela=()=>p.evaluate(()=>document.body.classList.contains('tp-on')),abre=async()=>{await p.evaluate(()=>document.querySelector('#tpR').scrollIntoView({block:'center'}));await p.waitForTimeout(150);const r=await (await p.$('#tpR')).boundingBox();await toque(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(700)};
  if(m){ok(rot+' tabuleiro na primeira tela, no máximo meia fileira cortada',await p.evaluate(()=>{const f=document.querySelector('#bar').getBoundingClientRect().top,r=document.querySelector('#tpB').getBoundingClientRect();return scrollY===0&&r.bottom<=f+r.height/8}));
   const f0=await ev('TP.b.fen');await lance(await ev('TP.sol[TP.k]'));await p.waitForTimeout(400);ok(rot+' tocar na prévia abre o treino sem mexer em peça',await tela()&&await ev('TP.b.fen')===f0);
   await p.goBack();await p.waitForTimeout(600);ok(rot+' voltar do aparelho fecha o treino e fica no Início',!await tela()&&await ev("curView==='inicio'"));await abre();ok(rot+' Resolver abre o treino em tela própria',await tela()&&await p.evaluate(()=>document.querySelector('#tpB').getBoundingClientRect().width>=innerWidth-1))}
  else{ok(rot+' tabuleiro inteiro na primeira tela',await p.evaluate(()=>document.querySelector('#tpB').getBoundingClientRect().bottom<=innerHeight))}
  const st=await ev('S.tp.st.map(x=>x.k).join()');ok(rot+' quatro paradas, com o erro da pessoa e o tema mais fraco',st==='potd,mine,tema,aula'&&await ev("S.tp.st[2].t==='fork'"),st);
  await ate('!!TP.c&&!TP.done&&!TP.busy');await lance(await ev("(()=>{const m=TP.c.moves({verbose:true}).find(m=>m.from+m.to!==TP.sol[TP.k].slice(0,4)&&!m.promotion);return m.from+m.to})()"));
  ok(rot+' lance errado é avisado e desfeito',/Não é esse/.test(await p.innerText('#tpX')));await p.waitForTimeout(1000);ok(rot+' posição volta',await ev('TP.b.fen===TP.c.fen()&&!TP.busy'));
  await resolve();await p.waitForTimeout(700);ok(rot+' explica a solução',await p.evaluate(()=>document.querySelector('#tpX p')&&document.querySelector('#tpX p').textContent.length>15),await p.innerText('#tpX'));
  ok(rot+' com erro não vale o puzzle do dia',await ev('S.potd!==today()&&S.tp.st[0].ok===2'));
  for(const i of [1,2,3]){const q=await (await p.$('#tpA [data-tp=prox]')).boundingBox();await toque(q.x+q.width/2,q.y+q.height/2);await ate(`TP.i===${i}&&(TP.x.k==='aula'||!TP.done)`);await p.waitForTimeout(700);
   if(i<3){ok(`${rot} parada ${i+1} cabe na tela`,await p.evaluate(()=>{const y=k=>document.querySelector(k).getBoundingClientRect(),b=document.querySelector('#bar'),f=document.body.classList.contains('tp-on')?innerHeight:b.offsetParent||getComputedStyle(b).position==='fixed'&&b.getBoundingClientRect().height?b.getBoundingClientRect().top||innerHeight:innerHeight;return y('#tpB').top>=0&&y('#tpA').bottom<=Math.max(f,1)+1||innerWidth>900}));
    await resolve();await p.waitForTimeout(700)}}
  ok(rot+' erro corrigido sai da lista',await ev('S.mypz[0].ok===1'));ok(rot+' XP dito no treino, sem aviso por cima',await p.evaluate(()=>![...document.querySelectorAll('#toasts .toast')].some(t=>/^\+?\d+ XP/.test(t.textContent))));
  ok(rot+' última parada é a aula',/Abrir aula/.test(await p.innerText('#tpA')));ok(rot+' sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await c.close()};
 await Promise.all([caso('celular',360,740),caso('PC',1366,640)]);ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
