/* Sua atividade na Início e no Perfil com um Firestore de mentira: só posts próprios, cartões, partida aberta na linha, comentários e menu.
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
const D=[Object.assign({id:'p1',a:'f1',k:'br',pg:A,ply:15,you:'w',t:T-7*6e4,l:['f2'],nc:2},at(A,15)),Object.assign({id:'p2',a:'me',k:'br',pg:B,ply:31,you:'w',t:T-3*H,l:['f1','f2'],nc:1},at(B,31)),
{id:'p10',a:'me',k:'tx',m:'@lv',v:8,x:'Nível 8: Estrategista',t:T-2*H,l:[],nc:0},{id:'p11',a:'me',k:'tx',m:'@lv',v:7,x:'Nível 7: Tático',t:T-2*H-9e4,l:[],nc:0},{id:'p3',a:'f2',k:'tx',m:'@rt',v:1200,x:'Chegou a 1200 de rating contra bots',t:T-5*H,l:[],nc:0},{id:'p4',a:'me',k:'tx',m:'@gm',v:1,x:'Venceu Lia (900)\nSacrifiquei a dama e deu certo',pg:B,ply:33,you:'w',t:T-26*H,l:[],nc:0},
{id:'p5',a:'me',k:'sk',v:7,t:T-28*H,l:[],nc:0},{id:'p6',a:'f1',k:'ws',v:5,t:T-30*H,l:[],nc:0},{id:'p7',a:'me',k:'pz',v:3,x:'Bosque',t:T-50*H,l:[],nc:0},{id:'p8',a:'me',k:'tx',x:'Bora um torneio no fim de semana?',t:T-52*H,l:[],nc:0},Object.assign({id:'p9',a:'f1',k:'br',t:T-90*H,l:[],nc:0},at(A,15))];
const snap=l=>({docs:l.map(d=>({id:d.id,data:()=>JSON.parse(JSON.stringify(Object.assign({},d,{id:undefined})))})),docChanges:()=>[]});window.W=[];
const mk=pt=>{const o={doc:i=>mk(pt+'/'+(i||'n')),collection:n=>mk(pt+'/'+n),where:(...w)=>{W.push([pt,w]);return o},orderBy:()=>o,limit:()=>o,get:async()=>snap(/\/c$/.test(pt)?[{id:'c1',a:'f2',n:'Marina',x:'Que lance!',t:T-5e4}]:[]),onSnapshot:f=>{setTimeout(()=>f(snap(pt==='/posts'?D:[])),30);return()=>{}},update:async d=>{W.push([pt,d])},set:async d=>{W.push([pt,d])},add:async d=>{W.push([pt,d])},delete:async()=>{W.push([pt,'del'])}};return o};
const db={collection:n=>mk('/'+n),batch:()=>({set:(r,d)=>W.push(['b',d]),update:()=>{},commit:async()=>{}})};
window.firebase=window.firebase||{};firebase.firestore=Object.assign(()=>db,{FieldValue:{arrayUnion:x=>({u:x}),arrayRemove:x=>({r:x}),increment:n=>({i:n})}});
AMG.cl=()=>({id:'me',db});socCloudChanged()});await p.waitForTimeout(900);return{b,c,p}};
let F=0;const teste=async(W,H,T)=>{const ok=(n,c,x='')=>{if(!c)F++;console.log(c?'PASS':'FAIL',T,n,c?'':x)};
const{b,p}=await open(W,H),m=W<700,q=(id,s)=>`#socFeed .fd-p[data-pid="${id}"] ${s}`,click=s=>m?p.tap(s):p.click(s),txt=s=>p.textContent(s);
const go=async s=>{await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),s);await p.waitForTimeout(200)},foto=async n=>process.env.FOTO&&p.screenshot({path:`${process.env.FOTO}/${T}-${n}.png`});
await go('#socFeed');await foto(1);
const ids=await p.$$eval('#socFeed .fd-p',e=>e.map(x=>x.dataset.pid));ok('mostra amigos e a pessoa, marca repetida uma vez',ids[0]==='p1'&&ids.includes('p3')&&ids.includes('p2')&&!ids.includes('p11')&&ids.length===6,ids.join());
ok('autor em cada cartão',/Felix/.test(await txt(q('p1','.fd-w')))&&/Você/.test(await txt(q('p2','.fd-w'))));
await click(q('p1','[data-lk]'));await p.waitForTimeout(150);ok('curtir',await p.getAttribute(q('p1','[data-lk]'),'aria-pressed')==='true');
await click('#socFeed [data-fl=me]');await p.waitForTimeout(200);{const e=await p.$$eval('#socFeed .fd-p',e=>e.map(x=>x.dataset.pid));ok('aba Você só com os próprios',e.length&&!e.some(i=>['p1','p3','p6','p9'].includes(i)),e.join())}
ok('consulta a própria conta e os amigos',await p.evaluate(()=>W.some(w=>w[0]==='/posts'&&w[1][0]==='a'&&w[1][2].join()==='me,f1,f2')));
const hs=await p.$$eval('#socFeed .fd-p',e=>e.map(x=>x.offsetHeight));ok('marcos compactos, brilhante em destaque',hs[0]<=190&&hs[1]>Math.max(hs[0],hs[2],hs[3])&&hs[1]<=(m?640:420),hs.join());ok('conta o que o brilhante fez',/entregou a dama e deu mate/.test(await txt(q('p2','.fd-c p'))));
if(W>900)ok('amigos não cobre o feed',await p.evaluate(()=>{const a=document.querySelector('.hm-row').getBoundingClientRect(),f=document.querySelector('#socFeed').getBoundingClientRect();return a.left>=f.right&&[...document.querySelectorAll('#socSide>.sc-card')].filter(e=>e.offsetParent).length===1}));
await click(q('p2','[data-ex]'));await p.waitForTimeout(1200);await go(q('p2','.fd-x'));await foto(2);ok('abre a partida no lance brilhante',!!await p.$(q('p2','.fd-x .fd-bd')));
const n0=await txt(q('p2','.fd-st span'));await click(q('p2','[data-au]'));await p.waitForTimeout(1400);ok('reproduz',n0!==await txt(q('p2','.fd-st span')));
await p.evaluate(s=>{const r=document.querySelector(s);r.value=4;r.dispatchEvent(new Event('input',{bubbles:true}))},q('p2','[data-rg]'));ok('régua',/4 de/.test(await txt(q('p2','.fd-st span'))));
await click(q('p2','[data-cx]'));await click(q('p2','[data-cmb]'));await p.waitForTimeout(200);ok('comentários',/Que lance/.test(await txt(q('p2','.fd-cm'))));
await go(q('p4','[data-mn]'));await click(q('p4','[data-mn]'));await p.waitForSelector('.fd-mn [data-m=sh]');ok('menu',await p.$$eval('.fd-mn [data-m]',e=>e.map(x=>x.dataset.m).join())==='sh,cm,pg,rm');await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelector('.fd-mn')?.closest('.modal,[role=dialog]')?.querySelector('[data-close]')?.click());await p.waitForTimeout(400);
ok('sem barra lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await click('#socFeed [data-fl=all]');await p.waitForTimeout(150);await go('#socFeed .fd-more');await click('#socFeed .fd-more');await p.waitForTimeout(300);ok('ver mais',await p.$$eval('#socFeed .fd-p',e=>e.length)>6);
await p.evaluate(()=>{location.hash='perfil'});await p.waitForTimeout(700);await p.evaluate(()=>document.querySelector('#pfNav [data-pf=posts]').click());await p.waitForTimeout(500);await foto(3);ok('perfil só com os próprios',await p.$$eval('#pfActivityList .fd-p',e=>e.filter(x=>x.offsetParent).map(x=>x.dataset.pid)).then(e=>e.length===6&&!e.includes('p1')));
const er=p.err.filter(e=>!/preloaded/.test(e));ok('sem erros',!er.length,er.join('|'));await b.close()};
Promise.all([teste(360,711,'celular'),teste(1366,768,'pc')]).then(()=>process.exit(F?1:0),e=>{console.log('ERRO',e.message.slice(0,400));process.exit(1)})
