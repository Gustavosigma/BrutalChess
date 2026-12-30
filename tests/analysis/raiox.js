/* Raio-X: busca (serviço simulado; partidas com menos de 5 lances ficam de fora), andamento, parar, resultado, filtros, etapa seguinte, contas salvas, arquivo e erros; sem corte em 320, 360 e PC.
   Uso: NODE_PATH=$(npm root -g) node tests/analysis/raiox.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
const LN=['e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#','e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','f3 e5 g4 Qh4#','e4 e5 Bc4 Bc5 Qh5 Nf6 Qxf7#'];
const jogo=(i,mes)=>{const m=LN[i%4].split(' '),preta=i%4===2;let t='';m.forEach((s,k)=>t+=(k%2?'':k/2+1+'. ')+s+' ');const r=preta?'0-1':'1-0',b=i%3===0;
 return`[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2026.${mes}.${String(28-i).padStart(2,'0')}"]\n[White "${b?'rival'+mes+i:'Fulano'}"]\n[Black "${b?'Fulano':'rival'+mes+i}"]\n[Result "${r}"]\n[WhiteElo "${1200+i}"]\n[BlackElo "${1210+i}"]\n[TimeControl "300"]\n[Link "https://www.chess.com/game/live/${mes}${i}"]\n\n${t}${r}`};
const J=n=>({json:n,headers:{'access-control-allow-origin':'*'}});
(async()=>{const b=await chromium.launch();
 await Promise.all([[360,711],[320,568],[1366,640]].map(async([w,h])=>{const n=w+'x'+h,m=w<900,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block',bypassCSP:true});let fora=false;
  await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>{const u=r.request().url();if(!/api\.chess\.com/.test(u)||fora)return r.abort();
   if(/player\/ninguem/.test(u))return r.fulfill({status:404,...J({})});if(/archives$/.test(u))return r.fulfill(J({archives:['11','12'].map(x=>'https://api.chess.com/pub/player/fulano/games/2026/'+x)}));
   const a=u.match(/2026\/(\d\d)$/);if(a)return r.fulfill(J({games:Array.from({length:5},(_,i)=>({pgn:jogo(i,a[1]),rules:'chess',end_time:Date.UTC(2026,+a[1]-1,28-i)/1e3,url:'g'+a[1]+i}))}));if(/stats$/.test(u))return r.fulfill(J({chess_blitz:{last:{rating:1215}}}));return r.fulfill(J({username:'Fulano',url:'https://www.chess.com/member/fulano'}))});
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
  const p=await c.newPage(),erros=[];p.on('pageerror',e=>erros.push(String(e)));const ev=x=>p.evaluate(x=>window.__ev(x),x),tx=s=>p.evaluate(s=>{const e=document.querySelector(s);return e&&e.offsetParent?e.textContent.trim():''},s);
  const cabe=()=>p.evaluate(()=>{const R=[];if(document.documentElement.scrollWidth>innerWidth)R.push('rolagem lateral');for(const e of document.querySelectorAll('#anProf button,#anProf a,#anProf select,#anProf .xr-n>div')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))R.push((e.id||e.className||e.textContent).slice(0,30));if(/BUTTON|A|SELECT/.test(e.tagName)&&r.height<38)R.push('baixo: '+(e.id||e.className)+' '+Math.round(r.height))}return R.join(', ')});
  const busca=async u=>{await p.fill('#xUser',u);await p.press('#xUser','Enter')};
  await p.goto(BASE+'/#analise');await p.waitForTimeout(1800);await p.click('#anMode [data-m=prof]');await p.waitForTimeout(300);ok(n+' entrada cabe',!await cabe(),await cabe());
  await p.click('#xAuto');ok(n+' pede o usuário',/Digite/.test(await tx('#xMsg')));
  const chegou=()=>p.waitForFunction(()=>!/Buscando/.test(document.querySelector('#xMsg').textContent));await busca('ninguem');await chegou();ok(n+' conta que não existe',/não encontrada/.test(await tx('#xMsg')),await tx('#xMsg'));
  fora=true;await busca('fulano');await chegou();ok(n+' sem resposta: oferece o arquivo',/não respondeu.*Baixe/.test(await tx('#xMsg')),await tx('#xMsg'));fora=false;
  await busca('fulano');await p.waitForSelector('#xLive .avh',{timeout:60000});ok(n+' andamento esconde a entrada',!await tx('#xAuto')&&/de 8 partidas/.test(await tx('#xP')),await tx('#xP'));ok(n+' andamento cabe',!await cabe(),await cabe());
  await p.click('#xStop');await p.waitForTimeout(300);ok(n+' parar volta à entrada e avisa',/Parado na partida|parada/.test(await tx('#xMsg'))&&!!await tx('#xAuto'),await tx('#xMsg'));
  await p.click('#xAuto');await p.waitForSelector('#xOut .xr-h',{timeout:90000});await p.waitForTimeout(900);
  ok(n+' resultado: nome e total',/^Fulano/.test(await tx('.xr-h h2'))&&/8 partidas/.test(await tx('.xr-h small')),await tx('.xr-h'));ok(n+' resultado cabe',!await cabe(),await cabe());
  ok(n+' ícones dos lances na mesma coluna',await p.evaluate(()=>new Set([...document.querySelectorAll('.xr-l:not(.ab,.mm)>:first-child')].map(e=>Math.round(e.getBoundingClientRect().x))).size===1));
  ok(n+' dois meses e gráfico',await p.evaluate(()=>document.querySelectorAll('.xr-l.mm').length===2&&document.querySelectorAll('#xFoco .ul-g u').length===8),await p.evaluate(()=>document.querySelectorAll('.xr-l.mm').length+' '+document.querySelectorAll('#xFoco .ul-g u').length));
  const v=+await tx('#xOut [data-f=w] b');await p.click('#xOut [data-f=w]');ok(n+' filtro de vitórias',v>0&&await p.evaluate(()=>document.querySelectorAll('#xGames .avh').length)===Math.min(8,v),v);
  /* regra antiga: com as avaliações salvas a conta se atualiza sozinha, sem sair da tela; sem elas (conta muito antiga) fica o botão */
  const velha=ev0=>ev(`Object.values(XC).forEach(g=>{g.cv=1;g.cnt={brilliant:9};${ev0}});S.xray.cv=1;S.xs['chesscom:fulano'].cv=1;renderXray(S.xray)`),nova=()=>p.waitForFunction(()=>window.__ev("S.xs['chesscom:fulano'].cv===CLSV&&!window.__xrRun&&!document.querySelector('#xNova')"),null,{timeout:90000}),refeitas=()=>ev("S.xray.gids.every(g=>XC[g].cv===CLSV&&XC[g].cnt.brilliant!==9)&&S.xray.cnt.brilliant<9");
  ok(n+' regra atual não pede atualização',!await tx('#xNova'));
  await velha('');ok(n+' regra antiga: avisa que está atualizando',/atualizando/.test(await tx('#xNova'))&&!await cabe(),await tx('#xNova')+' '+await cabe());
  await nova();await p.waitForTimeout(300);ok(n+' e termina sozinha, com os números novos na tela',await refeitas()&&await p.evaluate(()=>+(document.querySelector('#xLan .xr-l b')||{}).textContent>0));
  await velha('g.ev=0');ok(n+' sem avaliações salvas: botão de atualizar',/atualizar$/.test(await tx('button#xNova'))&&!await cabe(),await cabe());
  await p.click('#xNova');await nova();await p.waitForTimeout(500);ok(n+' partidas da regra antiga foram refeitas',await refeitas()&&!await tx('#xNova'));
  /* abrir uma partida do Raio-X não analisa de novo: usa o que foi guardado, e dá para aprofundar */
  ok(n+' 50 é o padrão',await ev("XS.n===50"));await p.selectOption('#xQtd','0').catch(()=>ev("$('#xQtd').value='0',$('#xQtd').onchange({target:$('#xQtd')})"));ok(n+' opção todas',await ev("XS.n===XALL&&S.xqtd===0"));await ev("$('#xQtd').value='50',$('#xQtd').onchange({target:$('#xQtd')})");
  await p.click('#xGames [data-hg]');await p.waitForFunction(()=>window.__ev("AN.data&&AN.data.done"),null,{timeout:8000});await p.waitForTimeout(300);ok(n+' abre com a análise do Raio-X',await ev("!!AN.data.raiox&&AN.data.evs.length===AN.data.fens.length")&&!!await tx('#anDeep'),await ev("AN.data.eng"));
  await p.click('#anDeep');await p.waitForFunction(()=>window.__ev("AN.data&&AN.data.done&&!AN.data.raiox"),null,{timeout:90000});ok(n+' aprofundar roda a análise completa',!await tx('#anDeep'));
  await p.click('#anNew').catch(()=>ev("$('#anNew').click()"));await ev("setSeg('#anMode','m','prof');$('#anProf').hidden=false;$('#anGame').hidden=true;renderXray(S.xray)");await p.waitForTimeout(300);
  await p.click('#xPin');ok(n+' mostrar no perfil',await ev("S.xpin==='chesscom:fulano'"));
  await p.click('#xVolta');await p.waitForTimeout(200);ok(n+' voltar mostra a conta salva',/Fulano/.test(await tx('#xAccs [data-xacc]')));ok(n+' porcentagem da conta diz que é precisão',/\d+%\s*precisão/.test(await tx('#xAccs [data-xacc]')),await tx('#xAccs [data-xacc]'));ok(n+' contas cabem',!await cabe(),await cabe());
  await p.click('#xAccs [data-xacc]');await p.waitForTimeout(300);await p.click('#xGames .avh');await p.waitForFunction(()=>window.__ev('!!(AN.data)'),null,{timeout:30000});ok(n+' tocar numa partida abre a análise',await ev("!$('#anRun').hidden"));
  ok(n+' sem erros',!erros.length,erros[0]);await c.close()}));
 await b.close();process.exit(falhas?1:0)})();
