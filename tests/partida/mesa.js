/* Partida: tabuleiro na altura toda no PC, adversário em destaque no celular, abertura e material ao vivo.
   Uso: NODE_PATH=$(npm root -g) node tests/partida/mesa.js [url] */
const {chromium}=require('playwright');const BASE=process.argv[2]||'http://localhost:8080';let falhas=0;
const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'PASS':'FAIL',n,c?'':x)};
(async()=>{const b=await chromium.launch(),erros=[];
 const abre=async(w,h)=>{const m=w<=900,c=await b.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,serviceWorkers:'block'});await c.route(u=>!/^(localhost|127\.)/.test(u.hostname),r=>r.abort());
  await c.addInitScript(()=>{if(!localStorage.brutalchess2)localStorage.brutalchess2=JSON.stringify({acct:1,tour:1,name:'G',cr:1000})});const p=await c.newPage();p.on('pageerror',e=>erros.push(w+'x'+h+' '+e));
  const ev=x=>p.evaluate(x=>{const r=window.__ev(x);return r&&r.nodeType?null:r},x),ate=async(x,ms=15000)=>{for(const t=Date.now();Date.now()-t<ms;await p.waitForTimeout(80))if(await ev(x).catch(()=>0))return true;throw Error(w+'x'+h+' não chegou em '+x)};
  await p.goto(BASE+'/#jogar');await ate("typeof startGame==='function'&&!!document.querySelector('#botList .bpk')");await p.waitForTimeout(500);await ev("botPick=()=>new Promise(()=>{});PL.tc=300;startGame(false,null,'f_orc','w');1");await p.waitForTimeout(2900);return{p,ev,ate,c}};
 const joga=async(e,L)=>{await e.ev(`(()=>{while(PL.c.undo());for(const s of ${JSON.stringify(L.split(' '))})if(!PL.c.move(s))throw s;plPlayers();plUpdate();return 1})()`);await e.p.waitForTimeout(120)};
 const caixa=(p,L)=>p.evaluate(L=>L.map(q=>{const e=document.querySelector(q),r=e&&e.getBoundingClientRect();return r&&r.width?[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]:null}),L);
 const pc=async(w,h,min)=>{const e=await abre(w,h),r=w+'x'+h;await joga(e,'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O dxc3');const [t,a,l,m,d,mv]=await caixa(e.p,['#bPlay','#plTop','#playLive','#plBot','#pResign','#playMoves [data-pv="14"]']);
  ok(`PC ${r} tabuleiro grande`,t[3]-t[1]>=min&&t[3]<=h&&t[0]>=0,t.join());ok(`PC ${r} adversário, lances e jogador empilhados ao lado`,a[0]>=t[2]&&a[3]<=l[1]+1&&l[3]<=m[1]+1&&m[3]<=h&&m[2]<=w,[a,l,m].join(' | '));
  ok(`PC ${r} Desistir inteiro dentro do painel`,d&&d[2]<=a[2]&&d[3]<=m[1]+1,String(d));ok(`PC ${r} último lance à vista na lista`,mv&&mv[3]<=l[3]&&mv[1]>=l[1],String(mv));await e.c.close()};
 const cel=async(w,h,grande)=>{const e=await abre(w,h),r=w+'x'+h;await joga(e,'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6');const [t,a,m,g,bar,s,top,ad]=await caixa(e.p,['#bPlay','#plTop','#plBot','#gmStrip','#gmBar','#gmSit','#mtop','#plTop .bf-p']);
  ok(`celular ${r} tabuleiro de borda a borda`,t[0]<=0&&t[2]>=w&&t[3]-t[1]===w,t.join());ok(`celular ${r} sem o cabeçalho do site e nada sobreposto`,!top&&a[3]<=t[1]+1&&t[3]<=m[1]+1&&m[3]<=g[1]+1&&(!s||g[3]<=s[1]+1&&s[3]<=bar[1]+1)&&bar[3]<=h,JSON.stringify([a,t,m,g,s,bar]));
  if(grande)ok(`celular ${r} rosto do adversário em destaque`,ad[3]-ad[1]>=grande,String(ad));ok(`celular ${r} abertura com a ideia`,/Najdorf/.test(await e.p.innerText('#gmSit'))||!!(await e.p.$('#gmFen.on')),await e.p.innerText('#gmSit'));
  if(w===360&&h===740){await e.p.click('#gmSai');await e.ate("curView==='inicio'");await e.p.click('#bar a[href="#jogar"], #bar [data-v="jogar"]');await e.ate("curView==='jogar'");await e.p.waitForTimeout(500);ok('sair e voltar mantém a mesma partida',await e.ev("PL.c.history().length===10&&!document.querySelector('#playLive').hidden"))}
  ok(`celular ${r} sem rolagem lateral`,await e.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await e.c.close()};
 const textos=async()=>{const e=await abre(1366,640),sit=()=>e.ev("(s=>s&&s.t+' / '+s.d)(plSit())");
  await joga(e,'d4 Nf6 c4 e6 Nf3 d5 Nc3 Be7');ok('abertura reconhecida com os lances em outra ordem',/^Gambito da Dama Recusado/.test(await sit()),await sit());
  await joga(e,'e4 c5');const a=await sit();await joga(e,'e4');ok('desfazer volta o nome da abertura',/^Siciliana/.test(a)&&/^Peão do Rei/.test(await sit()),a+' → '+await sit());
  for(const [fen,re] of [['4k3/8/8/8/8/8/4PN2/4K3 w - - 0 1',/Final de peças leves/],['4k3/pppp4/8/8/8/8/PPPPP3/4K3 w - - 0 1',/Final de peões \/ Você está com um peão a mais/],['3rk3/ppp5/8/8/8/8/PPP5/4K3 w - - 0 1',/Final de torres \/ Você está com uma torre a menos/],['r2qk2r/pppppppp/8/8/8/8/PPPPPPPP/R2QK2R w KQkq - 0 1',/Final \/ Material igual/],['rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQK1NR w KQkq - 0 1',/Meio-jogo \/ Peças diferentes, mas o material se equivale/]]){
   await e.ev(`startGame(false,'${fen}','lia','w');PL.c.move(PL.c.moves().find(m=>!/x/.test(m)));1`);const t=await sit();ok('material: '+fen.split(' ')[0],re.test(t),t)}await e.c.close()};
 for(const L of [[()=>pc(1366,640,590),()=>pc(1280,720,540),()=>cel(360,740,84)],[()=>pc(1440,900,680),()=>cel(412,915,84),()=>cel(360,640)],[()=>pc(1100,700,380),()=>cel(320,640),textos]])await Promise.all(L.map(f=>f().catch(x=>ok('sem travar',false,x.message.split('\n')[0]))));
 ok('sem erros de JavaScript',!erros.length,erros.join(' | '));await b.close();process.exit(falhas?1:0)})();
