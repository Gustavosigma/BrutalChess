/* Treinador escolhido na revisão, nos puzzles e no online.
   Uso: python3 -m http.server 8080 na raiz do projeto e depois: node tests/treinador/run.js [pasta para as imagens] */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8080',OUT=process.argv[2],PC=process.env.PC;
let falhas=0;const ok=(nome,passou,extra='')=>{if(!passou)falhas++;console.log((passou?'PASS ':'FAIL ')+nome+(passou?'':' → '+extra))};
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:PC?{width:1366,height:768}:{width:360,height:711},hasTouch:!PC,isMobile:!PC,serviceWorkers:'block'});
 await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'Teste'})});
 const p=await c.newPage(),erros=[];p.on('pageerror',e=>{erros.push(String(e));console.log('ERRO',String(e))});
 const ev=x=>p.evaluate(x=>window.__ev(x),x),w=ms=>p.waitForTimeout(ms),foto=async n=>{if(OUT)await p.screenshot({path:`${OUT}/${PC?'p':'m'}-${n}.png`})},txt=s=>p.evaluate(s=>document.querySelector(s)?.innerText||'',s);
 await p.goto(BASE+'/#puzzles');await w(2800);await p.evaluate(()=>document.querySelector('#pztGo')?.click());await w(1500);
 ok('todo bot tem jeito de treinador',await ev("BOTS.filter(b=>!['custom','ghost'].includes(b.id)&&!TRC[b.id]).map(b=>b.id).join()")==='');
 ok('sem escolha é o Fenrir',await ev('TR.id')==='pipo');

 await p.locator('#pcTop .av').click();await w(700);await foto('escolha');
 await p.evaluate(()=>[...document.querySelectorAll('.trp-c button')].find(x=>x.dataset.c==='Intermediários').click());await w(500);
 await p.evaluate(()=>document.querySelector('.trp-g [data-id=jade]').click());await w(700);await foto('escolha2');
 const pe=await p.evaluate(()=>{const r=document.querySelector('.trp [data-ok]').getBoundingClientRect();return r.bottom<=innerHeight&&r.width>90});ok('botão de escolher inteiro na tela',pe);
 await p.evaluate(()=>document.querySelector('.trp [data-ok]').click());await w(700);
 ok('escolha fica salva',await ev("S.coach==='jade'&&JSON.parse(localStorage.brutalchess2).coach==='jade'"));

 // puzzle fixo: garfo de cavalo depois do lance das pretas
 const pz="pzLoad(['r3k3/8/8/3N4/8/7p/8/4K3 b - - 0 1','h3h2 d5c7 e8d7 c7a8',1200,'fork short'],null)";
 await ev(`S.set.autonext=false;PS.mode='free';${pz}`);await w(1200);await foto('pz');
 await ev("$('#pzHint').onclick()");await w(300);ok('1ª dica dá a ideia e não custa',/duas de uma vez/.test(await txt('#pcMs'))&&!await ev('PS.failed'),await txt('#pcMs'));await foto('pz-dica');
 await ev("$('#pzHint').onclick()");await w(200);ok('2ª dica mostra a peça',/cavalo de d5/.test(await txt('#pcMs')),await txt('#pcMs'));
 await ev(pz);await w(900);await ev("pzMove('d5','c7')");await w(1100);await ev("pzMove('c7','a8')");await w(700);
 ok('explica a ideia ao resolver',/Garfo/.test(await txt('#pcMs')),await txt('#pcMs'));await foto('pz-ok');
 await ev("pzLoad(['4k3/8/8/8/3r3p/8/8/3QK3 b - - 0 1','h4h3 d1d4',1200,'hangingPiece short'],null)");await w(900);await ev("pzMove('d1','d3')");await w(300);
 ok('explica por que o lance errado perde',/Rxd3/.test(await txt('#pcMs'))&&/dama/.test(await txt('#pcMs')),await txt('#pcMs'));await foto('pz-erro');
 const alt=await ev("(()=>{const o=S.coach,h=[];for(const id in TRC){S.coach=id;for(const k in TRT)for(const f of [TRT[k][0],TRT[k][1]]){if(!f)continue;trBub([TR.say('yes')+' '+f,f]);h.push([document.querySelector('#pcTop').offsetHeight,f])}}S.coach=o;const m=Math.min(...h.map(x=>x[0]));return [...new Set(h.filter(x=>x[0]>m+24).map(x=>x[1]))].join(' / ')})()");
 ok('balão não empurra o tabuleiro',!alt,alt);
 const R=await ev(`[['7k/8/8/8/8/8/5PPP/r5K1 w - - 0 1','x'],['4k3/8/8/8/8/3r4/8/3QK3 b - - 0 1','q'],['4k3/8/8/8/8/8/4P3/4K3 b - - 0 1','n'],['4k3/8/8/8/3p4/4N3/5P2/4K3 b - - 0 1','v']].slice(1).map(x=>trRefute(new Chess(x[0]))).join('|')`);
 ok('motivo só aparece quando é verdade',/^<b>Rxd1\+?<\/b> leva a dama por uma peça que vale menos\.\|\|<b>dxe3<\/b> leva o cavalo por uma peça que vale menos\.$/.test(R),R);

 // online: comenta o que aconteceu, sem motor
 await p.evaluate(()=>{location.hash='perfil'});await w(700);await ev("pfTab('coach')");await w(500);await foto('online');ok('treinador no perfil',/Jade/.test(await txt('.bc-profile-match')),await txt('.bc-profile-match'));await p.evaluate(()=>{location.hash='jogar'});await w(700);
 await ev("PL.net={kind:'p2p',color:'w',opp:'Rival',tc:0,send(){},resign(){},open:()=>true,rematch(){}};PL.you='w';startGame(true,null,null);PL.you='w'");await w(900);await foto('online-jogo');
 const fala=()=>p.evaluate(()=>{const f=document.querySelector('#gmFen');return(f&&f.offsetParent?f:document.querySelector('#playCoach .tx')).innerText});
 ok('cumprimenta no começo',/Concentre/.test(await fala()),await fala());
 await ev("playMove({from:'e2',to:'e4'})");await ev("playMove({from:'d7',to:'d5'},true)");await ev("playMove({from:'f1',to:'b5'})");await w(400);
 ok('não comenta lance a lance, nem o xeque',!/Xeque/.test(await fala()),await fala());await ev("PL.c.load('8/P6k/8/8/8/8/8/K7 w - - 0 1');TR.at=-99;playMove({from:'a7',to:'a8',promotion:'q'})");await w(400);ok('comenta a promoção',/Promovido/.test(await fala()),await fala());await foto('online-fala');
 ok('não avalia nem sugere lance online',await ev("!EV.on&&!bPlay.arrows.length"));
 await ev("S.set.coNet=false;startGame(true,null,null)");await w(300);ok('dá para jogar sem treinador',await p.evaluate(()=>getComputedStyle(document.querySelector('#playCoach')).display)==='none');
 await ev("S.set.coNet=true;PL.over=true;netClose();goNew()");

 // revisão
 await ev("AN.pending={pgn:'[White \"Teste\"]\\n[Black \"Lia\"]\\n[Result \"0-1\"]\\n\\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1',you:'w'};location.hash='analise'");
 for(let i=0;i<150&&!await ev('!!(AN.data&&AN.data.done)');i++)await w(400);await w(1300);await foto('resumo');
 ok('resumo com o treinador e botão Trocar',/Trocar/.test(await txt('.avs-say'))&&/Precisão de/.test(await txt('.avs-say')),await txt('.avs-say'));
 await p.evaluate(()=>document.querySelector('#rvGo').click());await w(500);await ev('AN.ply=9;anShow()');await w(2600);await foto('revisao');ok('botões do balão visíveis',!!PC||await p.evaluate(()=>{const c=document.querySelector('#anCoach .cb').getBoundingClientRect(),b=document.querySelector('#avChips button').getBoundingClientRect();return b.bottom<=c.bottom+1}));
 const f=await txt('#anCoach .rvph');ok('fala com motivo do motor',/perde/i.test(f),f);ok('rosto do bot na revisão',await p.evaluate(()=>document.querySelector('#anCoach>img').src.includes('jade')));
 const L=[];for(let i=1;i<=14;i++){await ev(`AN.ply=${i};anShow()`);await w(60);L.push(await ev("AN.data.moves[AN.ply-1].san+' '+AN.data.cls[AN.ply-1]+': '+rvPl(RV.ph[AN.ply-1])"))}console.log(L.join('\n'));
 ok('sem buraco nas frases',!L.some(x=>/undefined|null|: $/.test(x)));
 await ev("AN.ply=9;anShow();S.coach='pipo';trChanged()");await w(900);await foto('fenrir');ok('voltar ao Fenrir funciona',await p.evaluate(()=>document.querySelector('#anCoach>img').classList.contains('fen')&&!document.querySelector('#anCoach>img').classList.contains('cobot')));
 ok('sem erros na página',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
