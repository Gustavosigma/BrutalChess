/* Movimento dos bots e abertura pedida: o canvas nasce ao escolher, some no fim e devolve o retrato; o Personalizado troca de estágio; o bot segue a abertura escolhida.
   Uso: NODE_PATH=$(npm root -g) node tests/bots/movimento.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),erros=[];
 await Promise.all([['celular',360,740,1],['PC',1366,640,1],['sem movimento',360,740,0]].map(async([rot,w,h,mov])=>{const m=w<700,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(()=>{localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',cr:1015})});const p=await c.newPage();p.on('pageerror',e=>erros.push(rot+' '+e));
  const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&(r.nodeType||r.then)?null:r},x),espera=(f,a)=>p.waitForFunction(f,a,{timeout:9000}).then(()=>true,()=>false);
  await p.goto(BASE+'/#jogar');await espera(()=>document.querySelector('#botList .bvi'));await p.waitForTimeout(900);/* o app decide pela opção dele, não pela do sistema */if(!mov)await ev('S.set.anim=false');
  await p.evaluate(()=>{window.__cv=0;new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.className==='bl-cv')__cv++}).observe(document.body,{childList:true,subtree:true})});
  const fim=()=>espera(()=>{const i=document.querySelector('#botStage .ac img');return !document.querySelector('.bl-cv')&&i&&i.complete&&i.naturalWidth&&getComputedStyle(i).visibility==='visible'});
  for(const id of ['l_einstein','l_morphy','m_atlas']){await p.evaluate(()=>{__cv=0});await ev(`muxPick('${id}')`);await espera(id=>document.querySelector('#botStage .bh')?.dataset.id===id,id);
   if(mov)ok(`${rot} ${id} se mexe`,await espera(()=>__cv>0));else await p.waitForTimeout(500);ok(`${rot} ${id} termina com o retrato à vista`,await fim());if(!mov)ok(rot+' '+id+' só troca o rosto',await p.evaluate(()=>!__cv))}
  if(mov){await ev("muxPick('kenji')");await p.waitForTimeout(3600);await p.evaluate(()=>{__cv=0});const q=await p.evaluate(()=>{const r=document.querySelector('#botStage .bh-p').getBoundingClientRect();return [r.x,r.y]});await p.mouse.move(q[0]+150,q[1]+150);await p.mouse.move(q[0]+160,q[1]+180);
   ok(rot+' olhos seguem o ponteiro',await espera(()=>__cv>0));ok(rot+' e voltam ao repouso',await fim())}
  /* trocar rápido não deixa canvas perdido */
  for(const id of ['lia','kenji','c_denis','nina'])await ev(`muxPick('${id}')`),await p.waitForTimeout(70);await p.waitForTimeout(500);ok(rot+' troca rápida termina limpa',await fim());
  await ev("muxPick('custom')");await espera(()=>document.querySelector('#muxCr'));for(const v of [300,900,1700,2400,3000])await p.evaluate(v=>{const r=document.querySelector('#muxCr');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))},v),await p.waitForTimeout(60);
  ok(rot+' Personalizado para no estágio certo',await espera(()=>!document.querySelector('.bl-cv')&&/custom_7_cut/.test(document.querySelector('#botStage .ac img').src)));
  await ev("muxAb('siciliana')");ok(rot+' abertura do bot escolhe a cor',await ev("PL.color==='w'"));await ev("startGame(false,null,'lia')");await p.waitForTimeout(500);await ev("playMove({from:'e2',to:'e4'})");ok(rot+' bot joga a abertura pedida',await (async()=>{for(let i=0;i<60;i++){if(await ev("PL.c.history()[1]==='c5'"))return true;await p.waitForTimeout(100)}})());
  await ev("PL.over=true;goNew();document.querySelector('#colorTabs [data-c=b]').click()");ok(rot+' mudar de cor desfaz a abertura',await ev("PL.botOp===''&&document.querySelector('#muxAb').value===''"));await c.close()}));
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
