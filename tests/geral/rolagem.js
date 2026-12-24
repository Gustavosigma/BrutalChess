// Rolagem com o dedo: em cada tela que rola, um arrasto de toque de verdade começando em qualquer ponto tem de mover a página
// e não pode abrir nada nem mexer em peça. Uso: node tests/geral/rolagem.js [url] [telas]
const {chromium}=require('playwright');
const url=process.argv[2]||'http://localhost:8080/',so=(process.argv[3]||'').split(',').filter(Boolean);
/* telas: [nome, hash, passos antes de medir]; só os tabuleiros em que a pessoa mexe contam como "mexeu em peça" */
const T=[['inicio','inicio'],['jogar','inicio',["document.querySelector('#bar [data-v=jogar],#bar a[href=\"#jogar\"]').click()"]],['bots','jogar'],['analise','analise'],['posicao','analise',["[...document.querySelectorAll('#v-analise button')].find(b=>b.textContent.trim()==='Posição').click()"]],['raiox','analise',["[...document.querySelectorAll('#v-analise button')].find(b=>b.textContent.trim()==='Raio-X').click()"]],['puzzles','puzzles'],['aulas','aberturas'],['perfil','perfil'],['assistir','assistir'],['arena','arena'],['torneios','torneios'],['amigos','amigos'],['ajustes','ajustes']].filter(t=>!so.length||so.includes(t[0]));
const semente=()=>{if(localStorage.brutalchess2)return;const d=new Date(),h=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste',xp:620,cr:1010,pr:1242,ps:12,days:[h],str:h,strk:1,mypz:[{fen:'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1',best:'f3f7',alt:[],g:'x',ok:0,r:1200}]})};
(async()=>{const b=await chromium.launch();let ruim=0;const fila=T.slice();
const corre=async()=>{for(let t;t=fila.shift();){const [nome,hash,passos=[]]=t;const c=await b.newContext({viewport:{width:360,height:711},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block',bypassCSP:true});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());await c.addInitScript(semente);
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(e.message));await p.goto(url+'#'+hash);await p.waitForTimeout(2600);
 for(const s of passos){await p.evaluate(s);await p.waitForTimeout(900)}
 const s=await c.newCDPSession(p),falhas=[];let n=0;
 /* rolagem da janela (o app roda em modo quirks: scrollingElement pode ser nulo) e das áreas com rolagem própria */
 await p.evaluate(()=>{const W={get alt(){return Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)-innerHeight},get at(){return scrollY},set at(v){scrollTo(0,v)}},cx=n=>({get alt(){return n.scrollHeight-n.clientHeight},get at(){return n.scrollTop},set at(v){n.scrollTop=v}});
  window.__est=()=>({hash:location.hash,modal:document.querySelectorAll('.modalbg').length+(document.body.classList.contains('tp-on')?1:0),fen:[...document.querySelectorAll('#edM,#apM,#bPlay,#bPz,#bAn,#tpB')].map(b=>[...b.querySelectorAll('.pc')].map(e=>e.style.transform+e.dataset.p).sort().join()).join('|')});
  window.__mede=(x,y)=>{const e=document.elementFromPoint(x,y),L=[];let fixo=false;for(let n=e;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n);if(/auto|scroll/.test(o.overflowY)&&n.scrollHeight>n.clientHeight+60)L.push(cx(n));if(o.position==='fixed'&&!n.querySelector('main')&&!L.length)fixo=true}
   if(!L.length&&W.alt>60)L.push(W);window.__L=L;return{de:e&&(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className.baseVal??e.className).trim().split(/\s+/).slice(0,2).join('.')),fixo,pos:L.map(n=>n.at),...__est()}}});
 const mede=(x,y)=>p.evaluate(([x,y])=>__mede(x,y),[x,y]);
 for(let y=90;y<=620;y+=52)for(const x of [40,180,320]){const a=await mede(x,y);if(a.fixo||!a.pos.length)continue;n++;
  const toque=(type,Y)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:Y}]}),anda=Math.min(150,y-20);await toque('touchStart',y);for(let k=1;k<=10;k++)await toque('touchMove',y-anda*k/10);await toque('touchEnd');await p.waitForTimeout(90);
  const d=await p.evaluate(()=>({pos:__L.map(n=>n.at),fim:__L.every(n=>n.at>=n.alt-2),...__est()})),andou=Math.max(0,...d.pos.map((v,i)=>Math.abs(v-a.pos[i]))),fim=d.fim;
  if(andou<40&&!fim)falhas.push(`preso em ${x},${y} (${a.de})`);
  if(d.hash!==a.hash||d.modal!==a.modal)falhas.push(`abriu algo em ${x},${y} (${a.de})`);if(d.fen!==a.fen)falhas.push(`mexeu em peça em ${x},${y} (${a.de})`);
  await p.evaluate(P=>__L.forEach((n,i)=>n.at=P[i]),a.pos);if(d.hash!==a.hash||d.modal!==a.modal){await p.goto(url+'#'+hash);await p.waitForTimeout(1500);for(const s of passos){await p.evaluate(s);await p.waitForTimeout(700)}}}
 if(erros.length)falhas.push('erro: '+erros[0]);if(falhas.length)ruim++;console.log(`${falhas.length?'FAIL':'PASS'} ${nome}: ${n} pontos`+(falhas.length?`\n  ${falhas.slice(0,8).join('\n  ')}${falhas.length>8?`\n  e mais ${falhas.length-8}`:''}`:''));await c.close()}};
await Promise.all([corre(),corre(),corre(),corre()]);await b.close();process.exit(ruim?1:0)})();
