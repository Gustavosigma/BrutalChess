/* Fim de partida, desistir, abortar e primeiro lance, com dois jogadores ligados por um PeerJS de mentira.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/partida/aborto.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;const ok=(n,p,x='')=>{if(!p)falhas++;console.log((p?'PASS ':'FAIL ')+n+(p?'':' → '+x))};
/* PeerJS mínimo sobre BroadcastChannel: ids, connect, open, data, close */
const falso=()=>{const bc=new BroadcastChannel('peer');window.Peer=class{constructor(id){this.id=id||'x'+Math.random().toString(36).slice(2);this._h={};this.C={};bc.addEventListener('message',this._f=e=>this._in(e.data));
  let usado=false;this._ck=()=>usado=true;bc.postMessage({k:'who',id:this.id,n:this._n=Math.random()});setTimeout(()=>{if(this.destroyed)return;if(usado){this.emit('error',{type:'unavailable-id'});return}this.open=true;this.emit('open',this.id)},120)}
 on(e,f){(this._h[e]=this._h[e]||[]).push(f);return this}emit(e,...a){(this._h[e]||[]).slice().forEach(f=>f(...a))}
 _mk(peer,cid,metadata){const c={peer,cid,metadata,open:false,_h:{},on(e,f){(c._h[e]=c._h[e]||[]).push(f);return c},emit(e,...a){(c._h[e]||[]).slice().forEach(f=>f(...a))},send:d=>{if(c.open)bc.postMessage({k:'d',to:peer,cid,d:JSON.parse(JSON.stringify(d))})},close:()=>{if(!c.open)return;c.open=false;bc.postMessage({k:'x',to:peer,cid});c.emit('close')}};this.C[cid]=c;return c}
 connect(id,o={}){const cid=Math.random().toString(36),c=this._mk(id,cid,o.metadata);bc.postMessage({k:'c',to:id,from:this.id,cid,m:o.metadata});setTimeout(()=>{if(!c.open)this.emit('error',{type:'peer-unavailable'})},1500);return c}
 _in(m){if(this.destroyed)return;if(m.k==='who'&&m.id===this.id&&this.open){bc.postMessage({k:'taken',n:m.n});return}if(m.k==='taken'&&m.n===this._n){this._ck();return}if(m.to!==this.id)return;
  if(m.k==='c'){const c=this._mk(m.from,m.cid,m.m);this.emit('connection',c);c.open=true;bc.postMessage({k:'o',to:m.from,cid:m.cid});setTimeout(()=>c.emit('open'),0);return}
  const c=this.C[m.cid];if(!c)return;if(m.k==='o'){c.open=true;c.emit('open')}else if(m.k==='d')c.emit('data',m.d);else if(m.k==='x'){c.open=false;c.emit('close')}}
 reconnect(){}destroy(){Object.values(this.C).forEach(c=>c.close());this.destroyed=true;bc.removeEventListener('message',this._f)}}};
(async()=>{const b=await chromium.launch(),espera=ms=>new Promise(r=>setTimeout(r,ms));
 const erros=[];
 const sala=async()=>{const c=await b.newContext({viewport:{width:384,height:800},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.addInitScript(falso);
  const abre=async nome=>{const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));await p.addInitScript(n=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='brutalchess2'?sessionStorage.__s||JSON.stringify({acct:1,tour:1,name:n}):g.call(k==='bc_live'?sessionStorage:this,k)};const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='brutalchess2'){sessionStorage.__s=v;return}s.call(k==='bc_live'?sessionStorage:this,k,v)}},nome);await p.goto(BASE+'/#jogar');await espera(1800);p.ev=x=>p.evaluate(x=>window.__ev(x),x);return p};
  const [A,B]=await Promise.all([abre('Ana'),abre('Beto')]);return{c,A,B}};
 const fila=async({A,B},tc)=>{for(const p of [A,B]){await p.ev(`(()=>{let d=document.querySelector('#tq');if(!d){d=document.createElement('div');d.id='tq';document.body.appendChild(d)}NET.qinc=0;NET.qtc=${tc};quickMatch(d,${tc})})()`);await espera(500)}await ate(A);await ate(B)};
 const link=async({A,B})=>{await A.ev("(()=>{const d=document.createElement('div');document.body.appendChild(d);p2pHost(d)})()");await espera(600);const k=await A.ev('NETX.code');await B.ev(`(()=>{const d=document.createElement('div');document.body.appendChild(d);p2pJoin('${k}',d)})()`);await ate(A);await ate(B)};
 const ate=async(p,x='!!PL.net&&!PL.over',ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.ev(x).catch(()=>0))return Date.now()-t;await espera(60)}return -1};
 const fim=p=>p.ev("PL.over&&PL.lastGO?[PL.lastGO.why,PL.lastGO.msg].join('|'):''"),marca=p=>p.evaluate(()=>document.querySelector('.pux-fm')?.textContent||'');
 const cor=async s=>await s.A.ev('PL.you')==='w'?[s.A,s.B]:[s.B,s.A];
 const T=[
 async()=>{const s=await sala();await fila(s,1);const [W,N]=await cor(s);ok('pareamento 1+0: 15 s',await W.ev('fmLimit()')===15&&await N.ev('fmLimit()')===15,await W.ev('fmLimit()'));
  await espera(300);ok('contagem aparece dos dois lados',/^Sua vez0:1\d/.test(await marca(W))&&/^Aguardando0:1\d/.test(await marca(N)),await marca(W)+' / '+await marca(N));
  if(process.env.SHOT)await W.screenshot({path:process.env.SHOT});
  const t=await ate(W,'PL.over',16000);await espera(500);const a=await fim(W),d=await fim(N);ok('sem lance, aborta sozinha',t>12000&&/Você não fez/.test(a),t+' '+a);ok('o outro lado vê o mesmo',/^aborted\|\S+ não fez/.test(d),d);await s.c.close()},
 async()=>{const s=await sala();await fila(s,3);const [W,N]=await cor(s);ok('pareamento 3+0: 20 s',await W.ev('fmLimit()')===20);
  await W.ev("playMove({from:'e2',to:'e4'})");await espera(500);ok('depois do lance das brancas, conta para as pretas',/^Sua vez0:(20|19)/.test(await marca(N)),await marca(N));
  await N.ev("playMove({from:'e7',to:'e5'})");await espera(500);ok('contagem some depois dos dois lances',!await marca(W)&&!await marca(N)&&!await W.ev('PL.over'));
  await N.ev("document.querySelector('#pResign').onclick()");await espera(400);ok('vira desistir',/Desistir da partida/.test(await N.evaluate(()=>document.querySelector('.bc-quit').innerText)));
  await N.evaluate(()=>document.querySelector('.bc-quit [data-q-yes]').click());await espera(500);ok('desistência chega ao outro',/^oresign/.test(await fim(W)),await fim(W));await s.c.close()},
 async()=>{const s=await sala();await fila(s,10);const [W,N]=await cor(s);ok('pareamento 10+0: 60 s',await W.ev('fmLimit()')===60);
  await W.close();await N.ev('PUX.fm0-=59000');const t=await ate(N,'PL.over',9000);ok('app do adversário fechado também aborta',t>2500&&/^aborted/.test(await fim(N)),t+' '+await fim(N));await s.c.close()},
 async()=>{const s=await sala();await link(s);const [W,N]=await cor(s);ok('partida por link: 5 min',await W.ev('fmLimit()')===300&&await N.ev('fmLimit()')===300);await espera(300);ok('mostra 5:00 ou 4:59',/[54]:\d\d$/.test(await marca(W)),await marca(W));
  await W.ev('PUX.fm0-=290000');await espera(400);ok('fim da contagem em destaque',await W.evaluate(()=>document.querySelector('.pux-fm').classList.contains('low')));
  await W.ev("document.querySelector('#pResign').onclick()");await espera(300);await W.evaluate(()=>document.querySelector('.bc-quit [data-q-yes]').click());await espera(500);
  ok('abortar à mão vale para os dois',/Você cancelou/.test(await fim(W))&&/cancelou/.test(await fim(N)),await fim(W)+' / '+await fim(N));await s.c.close()},
 async()=>{const c=await b.newContext({viewport:{width:384,height:854},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));await p.goto(BASE+'/#jogar');await espera(2000);const ev=x=>p.evaluate(x=>window.__ev(x),x);
  await ev(`botPick=()=>new Promise(()=>{});PL.tc=0;startGame(false,null,'lia','w');for(const m of 'e4 e5 Bc4 Nc6 Qh5 Nf6'.split(' '))PL.c.move(m);bPlay.set(PL.c.fen());PL.thinking=false;playMove({from:'h5',to:'f7'})`);
  await espera(700);ok('marca do mate antes da janela',await p.evaluate(()=>document.querySelectorAll('#bPlay .bdg.end').length===2&&!document.querySelector('.modal.ge')));
  await p.waitForSelector('.modal.ge');await espera(350);const h=()=>p.evaluate(()=>Math.round(document.querySelector('.modal.ge').getBoundingClientRect().height)),h0=await h();
  await p.waitForSelector('#gxChips[data-ok]',{timeout:20000});await espera(1600);const r=await p.evaluate(()=>({n:document.querySelector('#gxChips').innerText.replace(/\s+/g,' '),topo:document.querySelector('.modal.ge').getBoundingClientRect().top,tab:document.querySelector('#bPlay').getBoundingClientRect().bottom}));
  ok('contagem de lances continua na janela',/\d+ De livro/.test(r.n)&&!/(^| )0 /.test(r.n),r.n);ok('janela não muda de tamanho',Math.abs(await h()-h0)<=1,h0+' → '+await h());ok('tabuleiro fica à vista',r.topo>=r.tab-2,r.topo+' < '+r.tab);
  await ev("PL.tc=0;startGame(false,null,'lia','w')");await espera(300);ok('marca some na partida nova',await p.evaluate(()=>!document.querySelector('#bPlay .bdg.end')));ok('contra bot não há contagem',await ev('fmLimit()')===0);
  await ev("for(const m of ['e4','e5','Nf3'])PL.c.move(m);bPlay.set(PL.c.fen());gameOver('resign')");await espera(1500);ok('desistência também marca os reis',await p.evaluate(()=>!!document.querySelector('#bPlay .bdg.end[aria-label=Desistiu]')));await c.close()}];
 await Promise.all(T.map(async(t,i)=>{try{await t()}catch(e){ok('cenário '+(i+1),false,String(e).slice(0,300))}}));
 ok('sem erros de JavaScript',!erros.length,[...new Set(erros)].join(' | '));await b.close();process.exit(falhas?1:0)})();
