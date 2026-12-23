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
const convites=[];
(async()=>{const b=await chromium.launch();
 const EMU=`;(()=>{const i=firebase.initializeApp;firebase.initializeApp=function(){const a=i.apply(this,arguments);firebase.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true});firebase.firestore().useEmulator('127.0.0.1',8081);return a}})();`;
 async function conta(nome){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',bypassCSP:true});let uid='';
  await c.route('**/*',async r=>{const q=r.request(),u=q.url();if(u.startsWith(BASE)||u.startsWith('http://127.0.0.1'))return r.continue();
   const m=u.match(/firebasejs\/[\d.]+\/(.*)$/);if(m&&SDK){const fs=require('fs');let t=fs.readFileSync(SDK+'/'+m[1],'utf8');if(m[1].includes('firestore'))t+=EMU;return r.fulfill({body:t,contentType:'text/javascript'})}
   if(u.includes('brutalchess-push')){const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});const d=q.postDataJSON()||{},p=new URL(u).pathname;let o={ok:true};
    if(p==='/challenge/list')o.challenges=convites.filter(x=>x.to_uid===uid);return r.fulfill({json:o,headers:h})}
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
 /* desafio */
 const id='11111111-1111-4111-8111-111111111111';convites.push({id,from_uid:A.uid,to_uid:B.uid,from_name:'ana',peer_id:'x',tc:5,inc:0,status:'pending'});
 await A.p.evaluate(([to,id])=>window.socNotify(to,'m','!bc-challenge:'+id,'',true),[B.uid,id]);
 const ds=await ate(()=>B.p.evaluate(()=>document.body.textContent.includes('Desafio de ana')));ok('convite de desafio abre no outro aparelho',ds>=0&&ds<2000,ds+' ms');
 /* leitura do progresso falha: a conta continua */
 await B.p.evaluate(()=>window.__ev("(()=>{const d=CLD.db,o=d.doc.bind(d);d.doc=p=>String(p).startsWith('saves/')?{get:()=>Promise.reject(Object.assign(Error('x'),{code:'unavailable'}))}:o(p);return cloudInit()})()"));
 ok('falha ao ler o progresso não desconecta',await B.p.evaluate(()=>!!window.__ev('CLD.id')&&window.__ev('CLD.authState')==='signed_in'));
 ok('sem erros de JavaScript',!A.p.erros.length&&!B.p.erros.length,[...A.p.erros,...B.p.erros].join(' | ').slice(0,300));
 await b.close();process.exit(falhas?1:0)})().catch(e=>{console.error(e);process.exit(2)});
