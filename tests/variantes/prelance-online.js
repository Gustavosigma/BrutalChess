/* Pré-lances nos modos entre dois aparelhos (PeerJS de mentira), com toque de verdade. Uso: python3 -m http.server 8080 na raiz e node tests/variantes/prelance-online.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080';
let falhas=0;const ok=(n,p,x='')=>{if(!p)falhas++;console.log((p?'PASS ':'FAIL ')+n+(p?'':' → '+x))};
/* PeerJS mínimo sobre BroadcastChannel (o mesmo de tests/partida/aborto.js) */
const falso=()=>{const bc=new BroadcastChannel('peer');window.Peer=class{constructor(id){this.id=id||'x'+Math.random().toString(36).slice(2);this._h={};this.C={};bc.addEventListener('message',this._f=e=>this._in(e.data));
  let usado=false;this._ck=()=>usado=true;bc.postMessage({k:'who',id:this.id,n:this._n=Math.random()});setTimeout(()=>{if(this.destroyed)return;if(usado){this.emit('error',{type:'unavailable-id'});return}this.open=true;this.emit('open',this.id)},120)}
 on(e,f){(this._h[e]=this._h[e]||[]).push(f);return this}emit(e,...a){(this._h[e]||[]).slice().forEach(f=>f(...a))}
 _mk(peer,cid,metadata){const c={peer,cid,metadata,open:false,_h:{},on(e,f){(c._h[e]=c._h[e]||[]).push(f);return c},emit(e,...a){(c._h[e]||[]).slice().forEach(f=>f(...a))},send:d=>{if(c.open)bc.postMessage({k:'d',to:peer,cid,d:JSON.parse(JSON.stringify(d))})},close:()=>{if(!c.open)return;c.open=false;bc.postMessage({k:'x',to:peer,cid});c.emit('close')}};this.C[cid]=c;return c}
 connect(id,o={}){const cid=Math.random().toString(36),c=this._mk(id,cid,o.metadata);bc.postMessage({k:'c',to:id,from:this.id,cid,m:o.metadata});setTimeout(()=>{if(!c.open)this.emit('error',{type:'peer-unavailable'})},1500);return c}
 _in(m){if(this.destroyed)return;if(m.k==='who'&&m.id===this.id&&this.open){bc.postMessage({k:'taken',n:m.n});return}if(m.k==='taken'&&m.n===this._n){this._ck();return}if(m.to!==this.id)return;
  if(m.k==='c'){const c=this._mk(m.from,m.cid,m.m);this.emit('connection',c);c.open=true;bc.postMessage({k:'o',to:m.from,cid:m.cid});setTimeout(()=>c.emit('open'),0);return}
  const c=this.C[m.cid];if(!c)return;if(m.k==='o'){c.open=true;c.emit('open')}else if(m.k==='d')c.emit('data',m.d);else if(m.k==='x'){c.open=false;c.emit('close')}}
 reconnect(){}destroy(){Object.values(this.C).forEach(c=>c.close());this.destroyed=true;bc.removeEventListener('message',this._f)}}};
(async()=>{const b=await chromium.launch(),espera=ms=>new Promise(r=>setTimeout(r,ms)),erros=[];
 const ate=async(p,x,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.ev(x).catch(()=>0))return true;await espera(50)}return false};
 const sala=async()=>{const c=await b.newContext({viewport:{width:384,height:800},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.addInitScript(falso);
  const abre=async nome=>{const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));await p.addInitScript(n=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='brutalchess2'?sessionStorage.__s||JSON.stringify({acct:1,tour:1,name:n}):g.call(k==='bc_live'?sessionStorage:this,k)};const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='brutalchess2'){sessionStorage.__s=v;return}s.call(k==='bc_live'?sessionStorage:this,k,v)}},nome);await p.goto(BASE+'/#jogar');await espera(1800);p.ev=x=>p.evaluate(x=>window.__ev(x),x);return p};
  const [A,B]=await Promise.all([abre('Ana'),abre('Beto')]);return{c,A,B}};
 const viva='!!PL.net&&!PL.over&&!!PL.va';
 const fila=async(s,va)=>{for(const p of[s.A,s.B]){await p.ev(`(()=>{let d=document.querySelector('#tq');if(!d){d=document.createElement('div');d.id='tq';document.body.appendChild(d)}NET.qinc=0;NET.qtc=10;NET.qva='${va}';quickMatch(d,10)})()`);await espera(500)}return await ate(s.A,viva)&&await ate(s.B,viva)};
 const link=async(s,va)=>{await s.A.ev(`(()=>{NETX.va='${va}';NETX.rtc=[5,0];const d=document.createElement('div');document.body.appendChild(d);p2pHost(d)})()`);await espera(600);const k=await s.A.ev('NETX.code');await s.B.ev(`(()=>{const d=document.createElement('div');document.body.appendChild(d);p2pJoin('${k}',d)})()`);return await ate(s.A,viva)&&await ate(s.B,viva)};
 const est=p=>p.ev("[PL.va,PL.start,PL.c.fen(),PL.c.history().join(' '),PL.over?PL.lastGO&&PL.lastGO.msg:''].join('|')");
 /* os dois lados jogam até o fim, cada um no seu aparelho; escolhe capturas quando dá, para a partida acabar */
 const joga=async(s,max)=>{for(let i=0;i<max;i++){let andou=false;for(const p of[s.A,s.B]){const n=await p.ev(`(()=>{if(PL.over||PL.c.turn()!==PL.you)return 0;const L=PL.c.moves({verbose:true}),q=L.filter(m=>/#/.test(m.san)),r=L.filter(m=>/^O-O/.test(m.san)),c=L.filter(m=>m.captured),k=L.filter(m=>m.piece==='k'&&(PL.va==='corrida'||PL.va==='colina')&&m.to[1]*(PL.you==='w'||PL.va==='corrida'?1:-1)>m.from[1]*(PL.you==='w'||PL.va==='corrida'?1:-1)),P=q.length?q:r.length?r:k.length?k:c.length&&Math.random()<.6?c:L,m=P[Math.random()*P.length|0];playMove({from:m.from,to:m.to,promotion:m.promotion});return PL.c.history().length})()`);if(n){andou=true;const o=p===s.A?s.B:s.A;if(!await ate(o,`PL.c.history().length>=${n}`,4000))return false}}if(!andou)break}return true};

 /* os dois jogam com toque e pré-lances; ninguém pode travar */
 const toca=async(p,q)=>{const r=await p.evaluate(()=>{const r=document.querySelector('#bPlay').getBoundingClientRect();return[r.x,r.y,r.width]}),fl=await p.ev('!!bPlay.flip');let x=q.charCodeAt(0)-97,y=8-q[1];if(fl){x=7-x;y=7-y}await p.touchscreen.tap(r[0]+(x+.5)*r[2]/8,r[1]+(y+.5)*r[2]/8)};
 const est2=p=>p.ev("JSON.stringify([PL.c.fen(),PL.c.history().length,PL.thinking,PL.vi,PL.preQ,bPlay.mode,bPlay.sel,PL.you,PL.over,PL.net&&PL.net.open()])");
 const caso=async va=>{const s=await sala();if(!await fila(s,va)){ok(va+' junta',false);return}if(va==='escondida'){await s.A.ev("VAR.pega('c'+(PL.you==='w'?2:7))");await s.B.ev("VAR.pega('f'+(PL.you==='w'?2:7))")}await espera(3500);let pre=0,parado='';const fim=Date.now()+40000;
  while(Date.now()<fim&&!parado&&!await s.A.ev('PL.over')&&!await s.B.ev('PL.over')){const P=await s.A.ev('PL.c.turn()===PL.you')?s.A:s.B,Q=P===s.A?s.B:s.A,n=await P.ev('PL.c.history().length');
   /* quem espera marca pré-lances */
   for(let k=0;k<1+Math.random()*2;k++){const q=JSON.parse(await Q.ev("JSON.stringify((()=>{if(PL.over||PL.c.turn()===PL.you)return null;const V=bPlay.vState().P,L=[];for(const f in V)if(V[f][0]===PL.you)for(const t of bPlay.preDests(f))L.push([f,t]);return L[Math.random()*L.length|0]||null})())"));if(q){await toca(Q,q[0]);await toca(Q,q[1]);pre++}}
   if(!await P.ev('PL.c.turn()===PL.you&&!PL.over'))continue;
   const m=JSON.parse(await P.ev("JSON.stringify((L=>L[Math.random()*L.length|0])(PL.c.moves({verbose:true}).filter(m=>!m.promotion))||null)"));if(!m)break;const sel=await P.ev('bPlay.sel');if(sel!==m.from)await toca(P,m.from);await toca(P,m.to);
   if(!await ate(P,`PL.over||PL.c.history().length>${n}`,1500)){parado=`[sel ${sel}] ${m.from}${m.to} não saiu `+await est2(P);break}
   if(!await ate(Q,`PL.over||PL.c.history().length>${n}`,4000)){parado='não chegou '+await est2(P)+' x '+await est2(Q);break}
   await espera(500);}
  ok(va+' '+pre+' pré-lances, '+await s.A.ev('PL.c.history().length')+' lances',!parado,parado);await s.c.close()};
 await Promise.all((process.argv[2]||'960,colina,xeques,atomico,perde,corrida,escondida').split(',').map(v=>caso(v).catch(e=>ok(v,false,String(e).slice(0,300)))));
 ok('sem erros de JavaScript',!erros.length,[...new Set(erros)].join(' | '));await b.close();process.exit(falhas?1:0)})();
