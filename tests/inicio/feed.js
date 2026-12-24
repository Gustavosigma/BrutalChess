/* Feed de atividade com dois amigos e um Firestore de mentira: desafio do lance brilhante, reprodução, régua, curtir, filtro por pessoa e Perfil.
   Uso: NODE_PATH=$(npm root -g) node tests/inicio/feed.js [url] */
const {chromium}=require('playwright'),BASE=process.argv[2]||'http://localhost:8080';
const open=async(w,h,o={})=>{const b=await chromium.launch(),m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,deviceScaleFactor:o.s||1,serviceWorkers:'block'});
await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Gustavo',uname:'gustavo',ps:40,xp:900,pr:1300,cr:1040,frP:{f1:{n:'Felix',u:'felix'},f2:{n:'Marina',u:'marina'}}})});
const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(String(e)));p.on('console',m=>/error|warn/.test(m.type())&&!/ERR_FAILED/.test(m.text())&&p.err.push(m.text().slice(0,200)));await p.goto(BASE+'/#inicio');await p.waitForTimeout(3500);
await p.evaluate(()=>{const T=Date.now(),H=36e5;
const A='1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.Nf3 Be7 6.Bd3 O-O 7.h4 c5 8.Bxh7+ Kxh7 9.Ng5+ Kg8 10.Qh5 Bxg5 11.hxg5 f5 12.g6',
B='1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#';
const at=(g,n)=>{const c=new Chess();c.load_pgn(g);const v=c.history({verbose:true}).slice(0,n),s=new Chess();v.forEach(m=>s.move(m));const m=v[n-1];return{f:s.fen(),m:m.from+m.to,x:m.san}};
const D=[Object.assign({id:'p1',a:'f1',k:'br',pg:A,ply:15,you:'w',t:T-7*6e4,l:['f2'],nc:2},at(A,15)),Object.assign({id:'p2',a:'me',k:'br',pg:B,ply:31,you:'w',t:T-3*H,l:['f1','f2'],nc:0},at(B,31)),
{id:'p3',a:'f2',k:'tx',m:'@rt',v:1200,x:'Chegou a 1200 de rating contra bots',t:T-5*H,l:[],nc:0},{id:'p4',a:'f1',k:'tx',m:'@gm',v:1,x:'Venceu Lia (900)\nSacrifiquei a dama e deu certo',pg:B,ply:33,you:'w',t:T-26*H,l:[],nc:0},
{id:'p5',a:'f2',k:'sk',v:7,t:T-28*H,l:[],nc:0},{id:'p6',a:'f1',k:'ws',v:5,t:T-30*H,l:[],nc:0},{id:'p7',a:'f2',k:'pz',v:3,x:'Bosque',t:T-50*H,l:[],nc:0},{id:'p8',a:'f1',k:'tx',x:'Bora um torneio no fim de semana?',t:T-52*H,l:[],nc:0},Object.assign({id:'p9',a:'f1',k:'br',t:T-90*H,l:[],nc:0},at(A,15))];
const snap=l=>({docs:l.map(d=>({id:d.id,data:()=>JSON.parse(JSON.stringify(Object.assign({},d,{id:undefined})))})),docChanges:()=>[]});window.W=[];
const mk=pt=>{const o={doc:i=>mk(pt+'/'+(i||'n')),collection:n=>mk(pt+'/'+n),where:()=>o,orderBy:()=>o,limit:()=>o,get:async()=>snap(/\/c$/.test(pt)?[{id:'c1',a:'f2',n:'Marina',x:'Que lance!',t:T-5e4}]:[]),onSnapshot:f=>{setTimeout(()=>f(snap(pt==='/posts'?D:[])),30);return()=>{}},update:async d=>{W.push([pt,d])},set:async d=>{W.push([pt,d])},add:async d=>{W.push([pt,d])},delete:async()=>{W.push([pt,'del'])}};return o};
const db={collection:n=>mk('/'+n),batch:()=>({set:(r,d)=>W.push(['b',d]),update:()=>{},commit:async()=>{}})};
window.firebase=window.firebase||{};firebase.firestore=Object.assign(()=>db,{FieldValue:{arrayUnion:x=>({u:x}),arrayRemove:x=>({r:x}),increment:n=>({i:n})}});
AMG.cl=()=>({id:'me',db});socCloudChanged()});await p.waitForTimeout(900);return{b,c,p}};
let F=0;const teste=async(W,H,T)=>{const ok=(n,c,x='')=>{if(!c)F++;console.log(c?'PASS':'FAIL',T,n,c?'':x)};
const{b,p}=await open(W,H,{s:1});const m=W<700,q=(id,s)=>`.fd-p[data-pid="${id}"] ${s}`,S=(id)=>p.evaluate(id=>{const a=document.querySelector(`.fd-p[data-pid="${id}"]`);a.scrollIntoView({block:'center'})},id);
const go=async id=>{await S(id);await p.waitForTimeout(350)},click=async s=>m?p.tap(s):p.click(s),txt=s=>p.textContent(s);
const sq=async(id,c)=>{const r=await (await p.$(q(id,'[data-qb]'))).boundingBox(),x=r.x+('abcdefgh'.indexOf(c[0])+.5)*r.width/8,y=r.y+(8-c[1]+.5)*r.height/8;m?await p.touchscreen.tap(x,y):await p.mouse.click(x,y);await p.waitForTimeout(80)};
await go('p1');ok('desafio',/Ache o lance/.test(await txt(q('p1','h4'))));ok('nao entrega o lance',!/h7/.test(await txt(q('p1','.fd-v'))));
await sq('p1','d3');ok('mostra destinos',await p.$$eval(q('p1','.fd-dt'),e=>e.length)>3);
await sq('p1','e2');await p.waitForTimeout(700);ok('erro avisa',/Não é esse/.test(await txt(q('p1','.fd-fb'))));
await click(q('p1','[data-hi]'));ok('dica',!!await p.$(q('p1','.fd-sq.h')));
await sq('p1','d3');await sq('p1','h7');await p.waitForTimeout(380);await p.waitForTimeout(700);ok('acertou',/Você achou/.test(await txt(q('p1','h4'))));
await click(q('p1','[data-tl]'));await p.waitForTimeout(300);ok('conta no comentário',await p.evaluate(()=>W.some(w=>w[1]&&w[1].x==='Achei o lance!')));ok('contou uma vez só',!await p.$(q('p1','[data-tl]')));
await click(q('p1','[data-ex]'));await p.waitForTimeout(1200);const n0=await txt(q('p1','.fd-st span'));
await click(q('p1','[data-au]'));await p.waitForTimeout(2100);const n1=await txt(q('p1','.fd-st span'));ok('reproduz',n0!==n1,n0);await click(q('p1','[data-au]'));
await p.evaluate(s=>{const r=document.querySelector(s);r.value=4;r.dispatchEvent(new Event('input',{bubbles:true}))},q('p1','[data-rg]'));ok('régua',/2\.\.\. d5/.test(await txt(q('p1','.fd-st span'))),await txt(q('p1','.fd-st span')));await go('p1');
await click(q('p1','[data-cx]'));await click(q('p1','[data-lk]'));ok('curtir',await p.$eval(q('p1','[data-lk]'),e=>e.classList.contains('on')));
await go('p2');await p.waitForTimeout(1700);ok('brilhante próprio toca sozinho',!!await p.$(q('p2','.fd-bd')));
await go('p3');await p.waitForTimeout(900);await go('p4');await p.waitForTimeout(3600);ok('partida toca até o fim',!!await p.$(q('p4','.ar')));
await p.evaluate(()=>document.querySelector('#socFeed').scrollIntoView({block:'start'}));await p.evaluate(()=>scrollBy(0,-70));await p.waitForTimeout(300);await click('[data-pw=f2]');ok('filtro por pessoa',await p.$$eval('#socFeed .fd-p',e=>e.length)===3);await p.waitForTimeout(900);
if(W>900)ok('amigos não cobre o feed',await p.evaluate(()=>{const a=document.querySelector('.hm-row').getBoundingClientRect(),f=document.querySelector('#socFeed').getBoundingClientRect();return a.left>=f.right||a.top>=f.bottom||a.bottom<=f.top}));
ok('sem barra lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.evaluate(()=>{location.hash='perfil'});await p.waitForTimeout(700);await p.evaluate(()=>window.pfTab&&pfTab('posts'));await p.waitForTimeout(800);ok('perfil mostra posts',await p.$$eval('#pfActivityList .fd-p',e=>e.length)===1);
const er=p.err.filter(e=>!/preloaded/.test(e));ok('sem erros',!er.length,er.join('|'));await b.close()};
Promise.all([teste(360,711,'celular'),teste(1366,640,'pc')]).then(()=>process.exit(F?1:0),e=>{console.log('ERRO',e.message.slice(0,400));process.exit(1)})
