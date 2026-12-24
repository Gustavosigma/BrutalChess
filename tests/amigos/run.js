/* Conta, chat e avisos com duas contas nos emuladores do Firebase (Auth 9099, Firestore 8081).
   Uso, na raiz: npx firebase-tools@13 emulators:start --project brutalchess --config <config com as portas e dev/firestore.rules>
   python3 -m http.server 8080   e   FB_SDK=<pasta do pacote npm firebase@10.14.1> node tests/amigos/run.js
   O Worker de avisos é simulado aqui; nenhum serviço real é chamado. */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080',SDK=process.env.FB_SDK,FS='http://127.0.0.1:8081/v1/projects/brutalchess/databases/(default)/documents';
let falhas=0;const ok=(n,p,x='')=>{if(!p)falhas++;console.log((p?'PASS ':'FAIL ')+n+(x!==''?' ('+x+')':''))};
const val=v=>Array.isArray(v)?{arrayValue:{values:v.map(val)}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:v};
const put=(path,d)=>fetch(`${FS}/${path}`,{method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},body:JSON.stringify({fields:Object.fromEntries(Object.entries(d).map(([k,v])=>[k,val(v)]))})}).then(r=>{if(!r.ok)throw Error(path+' '+r.status)});
const get=path=>fetch(`${FS}/${path}`,{headers:{authorization:'Bearer owner'}}).then(r=>r.json());
const ate=async(f,ms=12000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return Date.now()-t;await new Promise(r=>setTimeout(r,40))}return -1};
const convites=[],chegou={};
(async()=>{const b=await chromium.launch();
 /* cada SDK liga o seu emulador, tenha o app sido iniciado antes ou depois dele carregar */
 const EMU=liga=>`;(()=>{const on=()=>{${liga}},i=firebase.initializeApp;if(firebase.apps.length)on();else firebase.initializeApp=function(){const a=i.apply(this,arguments);on();return a}})();`;
 const LIGA={auth:"firebase.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true})",firestore:"firebase.firestore().useEmulator('127.0.0.1',8081)"};
 async function conta(nome){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',bypassCSP:true});let uid='';
  await c.route('**/*',async r=>{const q=r.request(),u=q.url();if(u.startsWith(BASE)||u.startsWith('http://127.0.0.1'))return r.continue();
   const m=u.match(/firebasejs\/[\d.]+\/(.*)$/);if(m&&SDK){const fs=require('fs');let t=fs.readFileSync(SDK+'/'+m[1],'utf8');for(const k in LIGA)if(m[1].includes(k))t+=EMU(LIGA[k]);return r.fulfill({body:t,contentType:'text/javascript'})}
   if(u.includes('brutalchess-push')){const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});const d=q.postDataJSON()||{},p=new URL(u).pathname;let o={ok:true};
    if(p==='/received')chegou[d.fromUid+'>'+uid]=Math.max(chegou[d.fromUid+'>'+uid]||0,d.t);if(p==='/delivered')o.t=chegou[uid+'>'+d.toUid]||0;if(p==='/challenge/list')o.challenges=convites.filter(x=>x.to_uid===uid);return r.fulfill({json:o,headers:h})}
   return r.abort()});
  await c.addInitScript(n=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:n,uname:n})},nome);
  const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(String(e)));await p.goto(BASE+'/#inicio');
  uid=await p.evaluate(async n=>{const f=await window.gaLoad();const e=n+Date.now()+'@t.dev';const u=(await f.auth().createUserWithEmailAndPassword(e,'senha123x')).user;const s=JSON.parse(localStorage.brutalchess2);s.g={uid:u.uid,name:n};window.__ev("S.g={uid:'"+u.uid+"',name:'"+n+"'};save()");return u.uid},nome);
  return{c,p,uid,nome}}
 const [A,B]=await Promise.all([conta('ana'),conta('beto')]),par=[A.uid,B.uid].sort(),cid=par.join('_');
 for(const x of [A,B])await put('profiles/'+x.uid,{u:x.nome,n:x.nome,t:Date.now()});await put('fr/'+cid,{m:par,t:Date.now()});
 for(const n of [1,2]){await Promise.all([A,B].map(x=>x.p.reload()));const t=await Promise.all([A,B].map(x=>ate(()=>x.p.evaluate(()=>window.__ev('CLD.authState')==='signed_in'&&!!window.__ev('CLD.id')),8000)));ok(`conta conectada sozinha ao atualizar a página ${n}`,t.every(v=>v>=0),t.join(' e ')+' ms '+await A.p.evaluate(()=>window.__ev('JSON.stringify([CLD.authState,CLD.error,CLD.id,CLD.loaded,CLD.late])')))}
 /* só daqui em diante: se a conta caiu, reconecta à mão para medir o resto */
 for(const x of [A,B])if(!await x.p.evaluate(()=>window.__ev('CLD.id')))await x.p.evaluate(()=>window.__ev('cloudRe()'));
 await A.p.evaluate(()=>{location.hash='amigos'});const am=await ate(()=>A.p.evaluate(id=>!!window.__ev('S.frP')?.[id],B.uid));ok('lista de amigos carrega',am>=0,am+' ms');
 await A.p.waitForTimeout(4000);await A.p.evaluate(id=>{window.AMG.openChat(id)},B.uid);await A.p.waitForSelector('.am-chat textarea');await A.p.waitForTimeout(1500);
 const recebe=t=>ate(()=>B.p.evaluate(t=>[...document.querySelectorAll('.am-mt')].some(e=>e.textContent.includes(t)),t)),servidor=async t=>JSON.stringify(await get(`chats/${cid}/m?pageSize=100`)).includes(t);
 const envs=[],avs=[];for(let i=1;i<=3;i++){const t='mensagem '+i;await A.p.fill('.am-chat textarea',t);await A.p.click('.am-chat .am-sb');const [e,a]=await Promise.all([ate(()=>servidor(t)),recebe(t)]);envs.push(e);avs.push(a);await A.p.waitForTimeout(3400)}
 ok('mensagem chega ao servidor',envs.every(v=>v>=0&&v<1500),envs.join(', ')+' ms');ok('aviso aparece no outro aparelho fora de Amigos',avs.every(v=>v>=0&&v<2000),avs.join(', ')+' ms');
 const antes=await get('saves/'+A.uid);await A.p.waitForTimeout(3500);const depois=await get('saves/'+A.uid);ok('conversar não regrava o progresso inteiro',antes.updateTime===depois.updateTime);
 /* entregue: B está com o app aberto em outra tela; depois com o app fechado, só o aparelho confirma */
 const entr=()=>A.p.evaluate(()=>[...document.querySelectorAll('.am-chat .am-m.out')].map(e=>e.querySelector('.rd')?'L':e.querySelector('.dl')?'E':'1').join(''));
 const en1=await ate(async()=>await entr()==='EEE');ok('mensagem recebida com o app aberto vira entregue',en1>=0,en1+' ms '+await entr());
 await B.p.goto(BASE+'/manifest.json');await A.p.fill('.am-chat textarea','com o app fechado');await A.p.click('.am-chat .am-sb');await A.p.waitForTimeout(3500);const en2=await entr();ok('sem o aparelho confirmar, fica um traço',en2==='EEE1',en2);
 chegou[A.uid+'>'+B.uid]=Date.now();const en3=await ate(async()=>await entr()==='EEEE');ok('app fechado: aparelho confirma e viram dois traços',en3>=0&&en3<9000,en3+' ms');if(process.env.FOTO)await A.p.screenshot({path:process.env.FOTO+'/entregue.png'});
 await B.p.goto(BASE+'/#inicio');await ate(()=>B.p.evaluate(()=>!!window.__ev('CLD.id')).catch(()=>false));
 /* sinais: enviada -> lida para quem enviou, com a conversa aberta */
 const lidas=()=>A.p.evaluate(()=>[...document.querySelectorAll('.am-chat .am-m.out')].map(e=>e.querySelector('.rd')?1:0).join(''));
 ok('antes de abrir, mensagem fica como enviada',!/1/.test(await lidas()),await lidas());
 await B.p.evaluate(id=>window.AMG.load().then(()=>window.AMG.openChat(id)),A.uid);const lv=await ate(async()=>/^1+$/.test(await lidas()));ok('sinal de lida aparece sozinho para quem enviou',lv>=0&&lv<2500,lv+' ms');if(process.env.FOTO)await A.p.screenshot({path:process.env.FOTO+'/lida.png'});
 await A.p.fill('.am-chat textarea','mensagem ao vivo');await A.p.click('.am-chat .am-sb');const l2=await ate(async()=>/^1{5}$/.test(await lidas()));ok('mensagem nova vira lida sem reabrir',l2>=0&&l2<1500,l2+' ms');
 await B.p.fill('.am-chat textarea','di');const dg=await ate(()=>A.p.evaluate(()=>document.querySelector('.am-chat .am-chd small').textContent.includes('digitando')));ok('digitando aparece sozinho',dg>=0&&dg<1500,dg+' ms');
 await B.p.evaluate(()=>window.AMG.A.chatClose());await B.p.waitForTimeout(300);
 /* desafio */
 const id='11111111-1111-4111-8111-111111111111';convites.push({id,from_uid:A.uid,to_uid:B.uid,from_name:'ana',peer_id:'x',tc:5,inc:0,status:'pending'});
 await A.p.evaluate(([to,id])=>window.socNotify(to,'m','!bc-challenge:'+id,'',true),[B.uid,id]);
 const ds=await ate(()=>B.p.evaluate(()=>document.body.textContent.includes('Desafio de ana')));ok('convite de desafio abre no outro aparelho',ds>=0&&ds<2000,ds+' ms');
 /* convite cancelado some sozinho */
 convites.length=0;await A.p.evaluate(([to,id])=>window.socNotify(to,'m','!bc-challenge:'+id+':x','',true),[B.uid,id]);
 const cc=await ate(()=>B.p.evaluate(()=>!document.body.textContent.includes('Desafio de ana')));ok('convite cancelado fecha no outro aparelho',cc>=0&&cc<3000,cc+' ms');
 /* tempo real: C pede, vê, cancela, pede de novo; B aceita; C desfaz. Ninguém troca de aba. */
 const C=await conta('caio');await put('profiles/'+C.uid,{u:'caio',n:'caio',t:Date.now()});await put('usernames/beto',{uid:B.uid});await put('usernames/caio',{uid:C.uid});
 await Promise.all([C.p.reload(),B.p.evaluate(()=>{location.hash='amigos'})]);await ate(()=>C.p.evaluate(()=>!!window.__ev('CLD.id')));
 await C.p.evaluate(()=>{location.hash='amigos'});await B.p.waitForTimeout(1500);await B.p.evaluate(()=>{document.querySelector('.am-mt')?.remove();document.querySelector('#v-amigos [data-t="req"]').click()});await C.p.evaluate(()=>document.querySelector('#v-amigos [data-t="list"]').click());
 const vB=t=>B.p.evaluate(t=>document.querySelector('#v-amigos').innerText.includes(t),t),vC=t=>C.p.evaluate(t=>document.querySelector('#v-amigos').innerText.includes(t),t);
 const pede=()=>C.p.evaluate(()=>window.AMG.addBy('beto'));await pede();
 const t1=await ate(()=>vB('@caio'));ok('pedido recebido aparece sozinho',t1>=0&&t1<1500,t1+' ms');
 ok('contador de pedidos sobe sozinho',await B.p.evaluate(()=>/1/.test(document.querySelector('#v-amigos [data-t="req"]').innerText)));
 ok('aviso de pedido novo',await B.p.evaluate(()=>document.body.innerText.includes('Novo pedido de amizade')));
 await C.p.evaluate(()=>{document.querySelector('#v-amigos [data-t="req"]').click();return new Promise(r=>setTimeout(r,300))});await C.p.click('#v-amigos [data-cx]');
 const t2=await ate(async()=>!await vB('@caio'));ok('pedido cancelado some sozinho',t2>=0&&t2<1500,t2+' ms');
 await pede();await ate(()=>vB('@caio'));await C.p.evaluate(()=>document.querySelector('#v-amigos [data-t="list"]').click());await B.p.click('#v-amigos [data-ac]');
 const t3=await ate(()=>vC('beto'));ok('amigo novo aparece sozinho para quem pediu',t3>=0&&t3<2000,t3+' ms');
 const ac=await ate(()=>C.p.evaluate(()=>document.body.innerText.includes('Pedido aceito')),3000);ok('aviso de pedido aceito',ac>=0);
 await B.p.evaluate(()=>document.querySelector('#v-amigos [data-t="list"]').click());
 await put('profiles/'+C.uid,{u:'caio',n:'Caio Novo',t:Date.now()});const t4=await ate(()=>vB('Caio Novo'));ok('perfil do amigo muda sozinho',t4>=0&&t4<2000,t4+' ms');
 await C.p.evaluate(id=>window.__ev("AMG.openPf('"+id+"')"),B.uid);await C.p.waitForTimeout(400);
 await fetch(`${FS}/fr/${[B.uid,C.uid].sort().join('_')}`,{method:'DELETE',headers:{authorization:'Bearer owner'}});
 const t5=await ate(async()=>!await vB('Caio Novo'));ok('amizade desfeita some sozinha',t5>=0&&t5<2000,t5+' ms');
 const t6=await ate(()=>C.p.evaluate(()=>!!document.querySelector('.pvp [data-a="add"]')));ok('perfil aberto acompanha a amizade',t6>=0&&t6<2000,t6+' ms');
 /* digitando na busca, o campo não perde o foco nem o texto */
 await B.p.evaluate(()=>document.querySelector('#v-amigos [data-t="add"]').click());await B.p.fill('#amIn','cai');await B.p.focus('#amIn');await pede();await B.p.waitForTimeout(900);
 ok('busca mantém foco e texto quando chega pedido',await B.p.evaluate(()=>document.activeElement.id==='amIn'&&document.activeElement.value==='cai'&&/1/.test(document.querySelector('#v-amigos [data-t="req"]').innerText)));
 await B.p.evaluate(()=>window.AMG.load());ok('recarregar a lista não derruba o teclado da busca',await B.p.evaluate(()=>document.activeElement.id==='amIn'&&document.activeElement.value==='cai'));
 ok('sem erros na terceira conta',!C.p.erros.length,C.p.erros.join(' | ').slice(0,300));
 /* progresso: aparelho reinstalado entra na conta e nada se perde nem é gravado por cima */
 const dia=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10),nv=async()=>JSON.parse((await get('saves/'+D.uid)).fields.json.stringValue);
 const D=await conta('davi');await ate(async()=>!!(await get('saves/'+D.uid)).fields);
 const rico={acct:1,tour:1,name:'Davi Antigo',xp:900,ps:40,pr:1530,days:[0,1,2,3,4,5,6,7].map(dia),games:[{id:'g1',pgn:'e4'}],t:Date.now()-6e4};
 await put('saves/'+D.uid,{json:JSON.stringify(rico),t:rico.t});
 const limpo=xp=>D.p.evaluate(async xp=>{const S=JSON.parse(localStorage.brutalchess2),g=S.g;localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Novo',xp,ps:xp?1:0,pr:1200,g,days:[],t:Date.now()})},xp);
 const st=()=>D.p.evaluate(()=>JSON.parse(window.__ev('JSON.stringify({xp:S.xp,pr:S.pr,ps:S.ps,n:S.name,d:S.days.length,g:S.games.length,l:CLD.loaded})')));
 for(const xp of [0,30]){await D.p.goto(BASE+'/manifest.json');await limpo(xp);await put('saves/'+D.uid,{json:JSON.stringify(rico),t:rico.t});await D.p.goto(BASE+'/#inicio');
  const t=await ate(async()=>(await st().catch(()=>({}))).l===true),q=await st();await D.p.waitForTimeout(1200);const n=await nv();
  ok(`reinstalado ${xp?'com um pouco de jogo antes do login':'vazio'}: progresso volta`,t>=0&&q.xp===900&&q.pr===1530&&q.ps===40&&q.d>=8&&q.g===1&&q.n==='Davi Antigo',JSON.stringify(q));
  ok('nuvem não perde nada',n.xp===900&&n.pr===1530&&n.days.length>=8&&n.games.length===1)}
 ok('topo mostra o nível da conta',await D.p.evaluate(()=>document.querySelector('header').innerText.includes(String(window.__ev('lvlOf(900)')))),await D.p.evaluate(()=>document.querySelector('header').innerText.replace(/\s+/g,' ').slice(0,80)));
 /* outro aparelho gravou, com o relógio atrasado: soma em vez de apagar */
 const outro=await nv();outro.xp=1000;outro.games.push({id:'g2',pgn:'d4'});outro.t-=5e3;await put('saves/'+D.uid,{json:JSON.stringify(outro),t:outro.t});
 await D.p.evaluate(()=>window.__ev('S.ps=55;save();cloudFlush()'));const s2=await nv();ok('gravação de outro aparelho é somada',s2.xp>=1000&&s2.ps===55&&s2.games.length===2,[s2.xp,s2.ps,s2.games.length].join());
 /* sem rede: não grava por cima depois */
 await D.p.evaluate(()=>0);await D.c.setOffline(true);const fl=await D.p.evaluate(()=>window.__ev('S.ps=56;save();cloudFlush()'));ok('sem rede, avisa que não salvou',fl===false);
 ok('sem rede, nuvem intacta',(await nv()).ps===55);await D.c.setOffline(false);await D.p.evaluate(()=>window.dispatchEvent(new Event('online')));const rt=await ate(async()=>(await nv()).ps===56,20000);ok('rede volta e o progresso sobe',rt>=0,rt+' ms');
 await D.p.evaluate(()=>window.__ev("S.gArc=Array.from({length:300},(_,i)=>({id:'a'+i,pgn:'x'.repeat(5000)}));save();cloudFlush()"));const gr=await nv();ok('progresso maior que o limite ainda é salvo',gr.gArc.length>20&&gr.gArc.length<300&&gr.xp>=1000,gr.gArc?.length);
 /* outra conta no mesmo aparelho: não mistura; ao voltar, o que estava guardado reaparece */
 await D.p.evaluate(()=>window.__ev('S.gArc=[];S.ps=70;save();cloudFlush()'));const novaU=await D.p.evaluate(async()=>{const a=firebase.auth(),e='eva'+Date.now()+'@t.dev';window.__dm=a.currentUser.email;localStorage.__dm=a.currentUser.email;const u=(await a.createUserWithEmailAndPassword(e,'senha123x')).user;window.__ev("S.g={uid:'"+u.uid+"',name:'eva'};S.name='Eva';save();cloudRe()");return u.uid});
 const prontaEm=id=>ate(()=>D.p.evaluate(id=>window.__ev('CLD.loaded&&CLD.id')===id,id).catch(()=>false),15000);const sw=await prontaEm(novaU),e1=await st();ok('conta nova no mesmo aparelho começa limpa',sw>=0&&e1.xp<900&&e1.g===0&&e1.n==='Eva',JSON.stringify(e1));
 await D.p.waitForTimeout(800);ok('conta anterior intacta na nuvem',(await nv()).ps===70);
 await D.p.evaluate(async()=>{const u=(await firebase.auth().signInWithEmailAndPassword(localStorage.__dm,'senha123x')).user;window.__ev("S.g={uid:'"+u.uid+"',name:'davi'};save();cloudRe()")});
 const vb=await prontaEm(D.uid),e2=await st();ok('voltar para a conta traz tudo de volta',vb>=0&&e2.xp>=1000&&e2.ps===70&&e2.g===2,JSON.stringify(e2));
 /* conta guardada volta na hora da troca, mesmo que a nuvem falhe; sem espaço, não mistura as contas */
 const tr=await D.p.evaluate(eva=>{const cu=window.__ev('S.cu'),k='bc_prog_'+eva;const eu=localStorage.getItem('brutalchess2');localStorage.setItem(k,JSON.stringify({xp:321,t:5,days:[]}));const si=Storage.prototype.setItem;
  Storage.prototype.setItem=function(q,v){if(q.startsWith('bc_prog_'))throw Error('cheio');return si.call(this,q,v)};window.__ev("cloudSwap('"+eva+"')");Storage.prototype.setItem=si;return{xp:window.__ev('S.xp'),cu:window.__ev('S.cu')===cu,igual:localStorage.getItem('brutalchess2')===eu}},novaU);
 ok('sem espaço, a troca não mistura nem apaga',tr.xp>=1000&&tr.cu&&tr.igual,JSON.stringify(tr));
 const tv=await D.p.evaluate(eva=>{window.__ev("cloudSwap('"+eva+"')");return{xp:window.__ev('S.xp'),cu:window.__ev('S.cu')===eva}},novaU);ok('progresso guardado aparece na hora da troca',tv.xp===321&&tv.cu,JSON.stringify(tv));
 ok('conta de antes segue na nuvem',(await nv()).xp>=1000&&(await nv()).ps===70);await D.p.waitForTimeout(500);
 ok('sem erros na conta do progresso',!D.p.erros.length,D.p.erros.join(' | ').slice(0,300));
 /* leitura do progresso falha: a conta continua */
 await B.p.evaluate(()=>window.__ev("(()=>{const d=CLD.db,o=d.doc.bind(d);d.doc=p=>String(p).startsWith('saves/')?{get:()=>Promise.reject(Object.assign(Error('x'),{code:'unavailable'}))}:o(p);return cloudInit()})()"));
 ok('falha ao ler o progresso não desconecta',await B.p.evaluate(()=>!!window.__ev('CLD.id')&&window.__ev('CLD.authState')==='signed_in'));
 ok('sem erros de JavaScript',!A.p.erros.length&&!B.p.erros.length,[...A.p.erros,...B.p.erros].join(' | ').slice(0,300));
 await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
