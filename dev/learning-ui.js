/* Responsive learning, review and coach interfaces. */
(()=>{
  const ctx=window.__bcCoachContext;
  if(!ctx)return;
  const {S,esc,save,icon,modal}=ctx;
  const $=s=>document.querySelector(s);
  const coaches=window.bcCoaches||[];
  const current=()=>window.bcCoachCurrent();
  const names={base:'Fundamentos',mates:'Xeques-mates',tat:'Táticas',fin:'Finais',peoes:'Peões',foco:'Cálculo'};
  const colors={base:'#78ad4d',mates:'#d96a5c',tat:'#508bc4',fin:'#d9a344',peoes:'#41aa94',foco:'#9d78c8'};
  const pieces=[
    '<circle cx="48" cy="19" r="9"/><path d="M40 28h16l-2 8 5 10H37l5-10z"/>',
    '<path d="M36 45l4-13-5-6 11-15 9 2 7 8-3 9-9-3-5 5 10 13z"/><circle cx="51" cy="20" r="1.7" fill="#586269" stroke="none"/>',
    '<path d="M35 13h7v6h4v-6h6v6h4v-6h7l-3 14-4 3 3 15H37l3-15-4-3z"/>',
    '<path d="M48 9c-9 8-15 15-11 22 2 4 7 5 8 8l-7 7h22l-7-7c1-3 6-4 8-8 4-7-2-14-13-22z"/><path d="M45 16l10 12" fill="none" stroke="#69747a" stroke-width="2"/>',
    '<path d="M34 19l6 12-2 14h22l-2-14 6-12-11 8-5-13-5 13z"/><circle cx="34" cy="17" r="3"/><circle cx="48" cy="12" r="3"/><circle cx="64" cy="17" r="3"/>',
    '<path d="M45 8h6v5h5v5h-5v5c10 3 15 8 10 15l-3 7H38l-3-7c-5-7 0-12 10-15v-5h-5v-5h5z"/>'
  ];
  let artId=0;
  function tile(i,k,state,name){
    const c=colors[k]||colors.base, id=++artId;
    const word=plain(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const match=['peao','cavalo','torre','bispo','dama','rei'].findIndex(w=>new RegExp('\\b'+w+'\\b').test(word));
    const p=pieces[match>=0?match:(i+Object.keys(names).indexOf(k))%6];
    return '<svg class="bc-tile-art" viewBox="0 0 96 77" aria-hidden="true"><defs>'+
      '<linearGradient id="bcTop'+id+'" x2=".8" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="#394b42"/></linearGradient>'+
      '<linearGradient id="bcPiece'+id+'" x2=".85" y2="1"><stop stop-color="#fffdf2"/><stop offset="1" stop-color="#a8b0ad"/></linearGradient></defs>'+
      '<ellipse cx="48" cy="65" rx="39" ry="6" fill="#111a13" opacity=".36"/>'+
      '<path d="M7 51l41 18 41-18v6L48 76 7 57z" fill="#26392c"/>'+
      '<path d="M7 51l41-19 41 19-41 19z" fill="url(#bcTop'+id+')" stroke="'+c+'" stroke-width="1.3"/>'+
      '<g fill="url(#bcPiece'+id+')" stroke="#6e7973" stroke-width="1.25" stroke-linejoin="round">'+p+
      '<path d="M37 43h22l3 5-2 3H36l-2-3z"/></g>'+
      (state==='done'?'<circle cx="78" cy="47" r="8" fill="#83bd4e"/><path d="m74 47 3 3 5-6" stroke="#152a14" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':'')+
      '</svg>';
  }
  const plain=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  window.bcRenderLearningPath=(el,o)=>{
    const {lessons,modules,lmod,progress,open}=o;
    let key=el.dataset.bcCourse||lmod(lessons.find(l=>!progress[l.id])||lessons[0]);
    if(!modules.some(m=>m[0]===key))key=modules[0][0];
    const selected=()=>lessons.map((l,i)=>({l,i})).filter(x=>lmod(x.l)===key);
    function draw(){
      const list=selected(),m=modules.find(x=>x[0]===key),done=list.filter(x=>progress[x.l.id]).length;
      const next=list.find(x=>!progress[x.l.id])||list[0];
      let picked=next?.i;
      el.className='bc-learn-path';el.dataset.bcCourse=key;
      el.innerHTML='<div class="bc-course-tabs" role="tablist" aria-label="Cursos">'+modules.map(([k,n],j)=>
        '<button type="button" role="tab" aria-selected="'+(k===key)+'" data-bc-course="'+k+'" style="--course:'+colors[k]+'"><span>'+String(j+1).padStart(2,'0')+'</span>'+esc(names[k]||n)+'</button>').join('')+'</div>'+
        '<div class="bc-learn-layout"><section class="bc-route"><div class="bc-route-title"><div><small>Curso '+(modules.findIndex(x=>x[0]===key)+1)+' de '+modules.length+'</small><h3>'+esc(m[1])+'</h3><p>'+esc(m[2])+'</p></div><b>'+done+'/'+list.length+'</b></div>'+
        '<div class="bc-route-meter"><i style="width:'+(list.length?100*done/list.length:0)+'%"></i></div>'+
        '<div class="bc-route-tiles">'+list.map(({l,i},j)=>{
          const st=progress[l.id]?'done':i===next?.i?'next':'ready';
          const dx=[0,-57,0,57][j%4];
          return '<div class="bc-route-row" style="--dx:'+dx+'px;--course:'+colors[key]+'"><button type="button" class="bc-step '+st+(i===picked?' active':'')+'" data-bc-step="'+i+'" aria-label="Aula '+(j+1)+': '+esc(l.n)+(st==='done'?', concluída':'')+'">'+tile(i,key,st,l.n)+'</button><span class="bc-step-name" style="--labeldx:'+dx+'px">'+esc(l.n)+'</span></div>';
        }).join('')+'</div></section>'+
        '<aside class="bc-lesson-preview"><div class="bc-preview-person"><img src="'+(current().src())+'" alt=""><span><small>Seu treinador</small><b>'+esc(current().name)+'</b></span></div>'+
        '<div class="bc-preview-bubble" aria-live="polite"><small class="bc-preview-status"></small><h3 class="bc-preview-name"></h3><p class="bc-preview-text"></p></div>'+
        '<button type="button" class="btn pri wide bc-start-lesson">'+icon('play')+'<span>Começar aula</span></button></aside></div>';
      const show=(i,focus=false)=>{
        if(!lessons[i])return;picked=i;
        el.querySelectorAll('[data-bc-step]').forEach(b=>{b.classList.toggle('active',+b.dataset.bcStep===i);b.setAttribute('aria-pressed',String(+b.dataset.bcStep===i))});
        el.querySelector('.bc-preview-status').textContent=progress[lessons[i].id]?'Aula concluída':'Aula '+(list.findIndex(x=>x.i===i)+1)+' de '+list.length;
        el.querySelector('.bc-preview-name').textContent=lessons[i].n;
        el.querySelector('.bc-preview-text').textContent=plain(lessons[i].t).slice(0,180)||plain(m[2]);
        el.querySelector('.bc-start-lesson span').textContent=progress[lessons[i].id]?'Repetir aula':'Começar aula';
        o.preview?.(i);
      };
      el.querySelectorAll('[data-bc-step]').forEach(b=>{
        b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(+b.dataset.bcStep)});
        b.addEventListener('focus',()=>show(+b.dataset.bcStep));
        b.addEventListener('click',()=>{show(+b.dataset.bcStep);if(matchMedia('(hover:none)').matches)el.querySelector('.bc-lesson-preview')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
      });
      el.querySelectorAll('[data-bc-course]').forEach(b=>b.onclick=()=>{key=b.dataset.bcCourse;draw();el.querySelector('[data-bc-course="'+key+'"]').focus({preventScroll:true})});
      el.querySelector('.bc-start-lesson').onclick=()=>{if(picked!=null)open(picked)};
      if(picked!=null)show(picked);
    }
    draw();
  };

  window.bcMobileSummary=(el,D,o)=>{
    if(!el||!D?.done)return;
    const {CN,CLORD,CCOL,ic,wp,rvStart,rvShare,rvMoment}=o;
    const you=D.you, counts={w:{},b:{}};
    D.moves.forEach((m,i)=>{const c=counts[m.color],k=D.cls[i];c[k]=(c[k]||0)+1});
    const n=(c)=>D.H[c==='w'?'White':'Black']||(c==='w'?'Brancas':'Pretas');
    const rate=c=>Math.round(D.acc[c]||0);
    const side=c=>'<div class="bc-ms-player"><span class="bc-ms-initial '+c+'">'+esc(n(c)[0].toUpperCase())+'</span><span><small>'+(you===c?'Você':c==='w'?'Brancas':'Pretas')+'</small><b>'+esc(n(c))+'</b></span><strong>'+rate(c)+'<small>%</small></strong></div>';
    const pts=D.evs.map((e,i)=>[i*300/Math.max(1,D.evs.length-1),60-(e?wp(e.e):.5)*56-2]);
    const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    const rows=CLORD.filter(k=>counts.w[k]||counts.b[k]).map(k=>
      '<button type="button" class="bc-ms-row" data-ck="'+k+'" data-cc="'+(you==='b'?'b':'w')+'"><span>'+ic(k)+'<b>'+esc(CN[k])+'</b></span><strong>'+ (counts.w[k]||0)+'</strong><strong>'+(counts.b[k]||0)+'</strong></button>').join('');
    const mom=rvMoment(D),mm=mom&&D.moves[mom.i];
    const box=document.createElement('div');box.className='bc-mobile-summary';
    box.innerHTML='<header><div><small>ANÁLISE DA PARTIDA</small><h2>Resumo</h2><p>Precisão e momentos importantes</p></div><button type="button" class="bc-ms-close" aria-label="Sair do resumo">'+icon('x')+'</button></header>'+
      '<section class="bc-ms-panel"><h3>Precisão</h3>'+side('w')+side('b')+
      '<div class="bc-ms-chart"><svg viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Evolução da avaliação da partida"><path d="M0 64 '+line.replace(/^M/,'L')+' L300 64Z" fill="#52665c"/><path d="'+line+'" stroke="#a4d276" stroke-width="1.8" fill="none" vector-effect="non-scaling-stroke"/><path d="M0 32H300" stroke="#9aa9a2" stroke-dasharray="3 3" opacity=".55"/></svg></div>'+
      '<div class="bc-ms-chart-label"><span>Início</span><span>Fim</span></div></section>'+
      (mm?'<button type="button" class="bc-ms-moment"><small>Momento da partida</small><b>'+ (Math.floor(mom.i/2)+1)+(mm.color==='w'?'. ':'... ')+esc(mm.san)+'</b><span>'+esc(CN[D.cls[mom.i]])+' · Ver lance</span></button>':'')+
      '<section class="bc-ms-panel"><h3>Lances por categoria</h3><div class="bc-ms-col"><span></span><small>Brancas</small><small>Pretas</small></div>'+rows+'</section>'+
      '<footer><button type="button" class="btn pri wide bc-ms-review">'+icon('play')+'Revisar partida</button><div><button type="button" class="btn ghost bc-ms-share">'+icon('share-2')+'Compartilhar</button>'+
      (el.querySelector('#rvDrill')?'<button type="button" class="btn ghost bc-ms-drill">'+icon('brain')+'Treinar erros</button>':'')+'</div></footer>';
    el.append(box);
    box.querySelector('.bc-ms-close').onclick=()=>{location.hash='inicio'};
    requestAnimationFrame(()=>{const side=el.closest('.side');if(side)side.scrollTop=0;const panes=el.closest('#anPanes');if(panes)panes.scrollTop=0});
    box.querySelector('.bc-ms-review').onclick=()=>rvStart();
    box.querySelector('.bc-ms-share').onclick=rvShare;
    box.querySelector('.bc-ms-drill')?.addEventListener('click',()=>el.querySelector('#rvDrill')?.click());
    box.querySelector('.bc-ms-moment')?.addEventListener('click',()=>rvStart(mom.i+1));
  };

  const isCoach=id=>coaches.some(c=>c.id===id);
  window.bcTrainerSpeech=(id,kind,fallback)=>{
    const c=coaches.find(x=>x.id===id);
    if(!c)return fallback;
    const lines={
      coach:{start:'Vamos jogar. Primeiro, desenvolva suas peças e proteja o rei.',youCap:'Boa captura. Confira se a peça está protegida.',botCap:'Observe a ameaça antes de responder.',check:'Você está em xeque. Confira as casas de fuga.'},
      'bc-atlas':{start:'Vamos construir um plano. Observe a estrutura de peões e as casas importantes.',youCap:'Boa troca. Reavalie a estrutura de peões.',botCap:'Vamos ajustar o plano à nova posição.',check:'Proteja o rei e observe a próxima ameaça.'},
      'bc-nox':{start:'Vamos treinar táticas. Procure xeques, capturas e ameaças.',youCap:'Boa captura. Calcule a resposta antes de continuar.',botCap:'Observe as ameaças e procure uma resposta concreta.',check:'Xeque. Calcule todas as respostas legais.'}
    };
    const text=lines[id]?.[kind]||fallback;
    if(text&&S.set.voice!==false&&S.set.sound!=='mudo')window.bcSpeakTrainer?.(id,text);
    return text;
  };
  const trainerBots=new Map();
  window.bcTrainerBot=id=>{
    const c=coaches.find(x=>x.id===id),api=window.__bcUI;
    if(!c||!api)return null;
    if(!trainerBots.has(id)){
      const rating={coach:1300,'bc-atlas':1550,'bc-nox':1450}[id]||1300;
      const b=api.mkBot(id,c.name,rating,'Treinador','Seu treinador pessoal. '+c.focus,c.focus,[],c.intro);
      trainerBots.set(id,b);
    }
    return trainerBots.get(id);
  };
  function sync(){
    const api=window.__bcUI;if(!api)return;
    const c=current(),b=window.bcTrainerBot(c.id);
    for(let i=api.BOTS.length-1;i>=0;i--)if(isCoach(api.BOTS[i].id))api.BOTS.splice(i,1);
    if(b)api.BOTS.push(b);
    if(!api.CATORD.includes('Treinador'))api.CATORD.push('Treinador');
    if(isCoach(api.PL.bot)&&api.PL.bot!==c.id&&(!api.PL.c||api.PL.over)){
      api.PL.bot=c.id;api.PL.cat='Treinador';
    }
  }
  window.bcCoachMount=el=>{
    if(!el)return;
    el.querySelector('.bc-coach-listen')?.remove();
    const b=window.__bcUI?.PL?.bot;
    if(!isCoach(b))return;
    const btn=document.createElement('button');btn.type='button';btn.className='btn sm ghost bc-coach-listen';
    btn.innerHTML=icon('volume-2')+'Ouvir treinador';
    btn.onclick=()=>window.bcSpeakTrainer?.(b,current().intro);
    el.append(btn);
  };
  window.bcProfileCoach=()=>{
    const head=$('#pfHead');if(!head)return;
    let box=$('#bcProfileCoach');
    if(!box){box=document.createElement('section');box.id='bcProfileCoach';box.className='bc-profile-coach';head.after(box)}
    const c=current();
    box.innerHTML='<div class="bc-profile-heading"><div><small>PERSONALIZAÇÃO</small><h2>Seu treinador</h2><p>Escolha quem acompanha suas aulas e aparece nos bots.</p></div></div>'+
      '<div class="bc-profile-options" role="radiogroup" aria-label="Escolher treinador">'+coaches.map(x=>
        '<div class="bc-profile-option'+(x.id===c.id?' chosen':'')+'"><button type="button" role="radio" aria-checked="'+(x.id===c.id)+'" data-pick-coach="'+x.id+'"><img src="'+x.src()+'" alt=""><span><b>'+esc(x.name)+'</b><small>'+esc(x.focus)+'</small></span></button>'+
        '<button type="button" class="bc-profile-voice" data-listen-coach="'+x.id+'" aria-label="Ouvir '+esc(x.name)+'">'+icon('volume-2')+'</button></div>').join('')+'</div>'+
      '<p class="bc-profile-note" role="status">Selecionado: '+esc(c.name)+'</p>';
    box.querySelectorAll('[data-pick-coach]').forEach(b=>b.onclick=()=>{
      S.trainerId=b.dataset.pickCoach;save();window.bcApplyCoach();sync();window.bcProfileCoach();
      $('#bcProfileCoach [data-pick-coach="'+S.trainerId+'"]')?.focus({preventScroll:true});
    });
    box.querySelectorAll('[data-listen-coach]').forEach(b=>b.onclick=()=>{
      const x=coaches.find(q=>q.id===b.dataset.listenCoach);
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){box.querySelector('.bc-profile-note').textContent='Voz indisponível neste navegador.';return}
      if(x)window.bcSpeakTrainer?.(x.id,'Eu sou '+x.name+'. '+x.intro);
    });
  };
  sync();
  const refresh=()=>{
    if(document.body.dataset.view==='perfil')window.bcProfileCoach();
    if(document.body.dataset.view==='aberturas'&&!$('#v-aberturas')?.classList.contains('lslist'))window.__bcUI?.showTrail();
  };
  addEventListener('hashchange',()=>setTimeout(refresh,30));
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(refresh,0));
  else setTimeout(refresh,0);

  function puzzle(){
    if(document.body.dataset.view!=='puzzles')return;
    const head=$('#pcHead'),rating=$('#pzRating'),theme=$('#pzTheme');
    if(!head||!rating)return;
    let box=$('#bcPuzzleProgress');
    if(!box){
      box=document.createElement('section');box.id='bcPuzzleProgress';box.className='bc-puzzle-progress';head.after(box);
      new MutationObserver(()=>update()).observe(rating,{childList:true,characterData:true,subtree:true});
    }
    function update(){
      const solved=+S.ps||0,level=Math.floor(solved/10)+1,part=solved%10;
      const rank=['Peão','Cavalo','Bispo','Torre','Dama','Rei'][Math.min(5,level-1)];
      box.innerHTML='<div class="bc-puzzle-level"><span class="bc-level-piece" aria-hidden="true">♞</span><div><small>TRILHA DE PUZZLES</small><h3>Nível '+level+' · '+rank+'</h3><p>'+part+' de 10 puzzles para o próximo nível</p></div></div>'+
        '<div class="bc-route-meter" role="progressbar" aria-label="Progresso do nível" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+part+'"><i style="width:'+part*10+'%"></i></div>'+
        '<button type="button" class="btn sm ghost bc-puzzle-trail">Ver trilha '+icon('chevron-right')+'</button>';
      box.querySelector('button').onclick=()=>($('#pzTrailPc')||$('#pzToTrail')||$('#pcLvl'))?.click();
    }
    update();
    if(theme&&!$('#bcPuzzleThemes')){
      const wrap=document.createElement('div');wrap.id='bcPuzzleThemes';wrap.className='bc-puzzle-themes';
      const opts=Array.from(theme.options).filter(o=>o.value&&o.value!=='all').slice(0,6);
      if(opts.length){
        wrap.innerHTML='<small>Temas de treino</small><div>'+opts.map(o=>'<button type="button" data-bc-theme="'+esc(o.value)+'">'+esc(o.textContent)+'</button>').join('')+'</div>';
        theme.parentElement.after(wrap);
        wrap.querySelectorAll('button').forEach(b=>b.onclick=()=>{
          if(theme.disabled)return;theme.value=b.dataset.bcTheme;
          theme.dispatchEvent(new Event('change',{bubbles:true}));
          wrap.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
        });
      }
    }
  }
  addEventListener('hashchange',()=>setTimeout(puzzle,80));
  setTimeout(puzzle,150);

  function enhanceTrail(){
    const trail=$('#pzTrail');if(!trail)return;
    const status=i=>i<(+S.ps||0)?'Concluída':i===(+S.ps||0)?'Atual':'Bloqueada';
    const hint=i=>'Etapa '+(i+1)+' · '+status(i)+(status(i)==='Bloqueada'?'. Resolva os puzzles anteriores para avançar.':status(i)==='Atual'?'. Resolva o próximo puzzle para avançar.':'. Etapa concluída.');
    function decorate(){
      const st=trail.querySelector('.tr-st');if(!st||st.querySelector('.bc-pz-history'))return;
      const b=document.createElement('button');b.type='button';b.className='bc-pz-history';b.innerHTML=icon('activity')+'Evolução';st.insertBefore(b,st.querySelector('.d'));
      b.onclick=()=>{
        const a=(S.prh||[]).map(Number).filter(Number.isFinite).slice(-40);
        if(!a.length)a.push(Math.round(+S.pr||1200));
        const lo=Math.min(...a)-15,hi=Math.max(...a)+15,W=320,H=100;
        const pts=a.map((v,i)=>[i*W/Math.max(1,a.length-1),H-6-(v-lo)/(hi-lo)*(H-12)]);
        const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
        const m=modal('<div class="bc-pz-chart-modal"><h2>Evolução nos puzzles</h2><p>Classificação nos últimos '+a.length+' registros.</p>'+
          '<svg class="bc-pz-chart" viewBox="0 0 320 100" preserveAspectRatio="none" role="img" aria-label="Gráfico da classificação">'+
          '<path d="M0 100 L'+line.replace(/^M/,'')+' L320 100Z" fill="#81b64c33"/><path d="'+line+'" stroke="#91c95e" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/>'+
          '<circle cx="0" cy="0" r="4" fill="#e5f5c7" stroke="#5f913a" stroke-width="2"/></svg>'+
          '<label class="bc-pz-chart-label"><span></span><input type="range" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'" aria-label="Registro da classificação"></label>'+
          '<button class="btn ghost" type="button" data-close>Fechar</button></div>','bc-pz-chart-dialog');
        const svg=m.el.querySelector('svg'),dot=svg.querySelector('circle'),range=m.el.querySelector('input'),label=m.el.querySelector('.bc-pz-chart-label span');
        const show=i=>{i=Math.max(0,Math.min(a.length-1,i));range.value=i;dot.setAttribute('cx',pts[i][0]);dot.setAttribute('cy',pts[i][1]);label.textContent='Registro '+(i+1)+' · '+a[i]};
        range.oninput=()=>show(+range.value);
        svg.onpointermove=e=>{const r=svg.getBoundingClientRect();show(Math.round((e.clientX-r.left)/r.width*(a.length-1)))};
        show(a.length-1);
      };
    }
    if(!trail._bcEnhanced){
      trail._bcEnhanced=true;
      let old='';
      const preview=(e,on)=>{
        const hit=e.target.closest?.('.bc-pz-hit'),tip=trail.querySelector('.tr-tip p span');
        if(!tip)return;
        if(on&&hit){if(!old)old=tip.textContent;tip.textContent=hint(+hit.dataset.pzStep)}
        else if(old){tip.textContent=old;old=''}
      };
      trail.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest?.('.bc-pz-hit'))preview(e,true)});
      trail.addEventListener('pointerout',e=>{if(e.target.closest?.('.bc-pz-hit'))preview(e,false)});
      trail.addEventListener('focusin',e=>preview(e,!!e.target.closest?.('.bc-pz-hit')));
      trail.addEventListener('focusout',e=>{if(e.target.closest?.('.bc-pz-hit'))preview(e,false)});
      const open=hit=>{
        const i=+hit.dataset.pzStep,st=status(i);
        const m=modal('<div class="bc-confirm"><h2>Etapa '+(i+1)+'</h2><p>'+hint(i)+'</p><div class="row"><button type="button" class="btn ghost" data-close>Fechar</button>'+
          (st==='Atual'?'<button type="button" class="btn pri" data-bc-pz-go>Resolver puzzle</button>':'')+'</div></div>','bc-pz-step-dialog');
        m.el.querySelector('[data-bc-pz-go]')?.addEventListener('click',()=>{m.close();$('#pztGo')?.click()});
      };
      trail.addEventListener('click',e=>{const hit=e.target.closest?.('.bc-pz-hit');if(hit){e.stopPropagation();open(hit)}});
      trail.addEventListener('keydown',e=>{const hit=e.target.closest?.('.bc-pz-hit');if(hit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(hit)}});
      trail.addEventListener('click',e=>{
        if(!e.target.closest('#pztList'))return;
        e.preventDefault();e.stopImmediatePropagation();
        const modes=[...document.querySelectorAll('#pzModes button')];
        const m=modal('<div class="bc-confirm"><h2>Modos de puzzles</h2><div class="bc-pz-modes">'+modes.map((b,i)=>'<button type="button" class="btn ghost" data-bc-mode="'+i+'">'+esc(b.textContent.trim())+'</button>').join('')+'</div><div class="row"><button type="button" class="btn ghost" data-close>Fechar</button></div></div>','bc-pz-mode-dialog');
        m.el.querySelectorAll('[data-bc-mode]').forEach(b=>b.onclick=()=>{m.close();modes[+b.dataset.bcMode]?.click();$('#pztGo')?.click()});
      },true);
      new MutationObserver(decorate).observe(trail,{childList:true});
    }
    decorate();
  }
  addEventListener('hashchange',()=>setTimeout(enhanceTrail,350));
  setTimeout(enhanceTrail,450);

  window.bcXrayPanel=(R,continueRun)=>{
    const out=$('#xOut');if(!out||!R?.next||!R?.more||!continueRun)return;
    out.querySelector('.bc-xray-next')?.remove();
    const box=document.createElement('section');box.className='bc-xray-next';
    box.innerHTML='<div><small>RAIO-X DA CONTA</small><h3>'+R.n+' partidas salvas</h3><p>Você pode continuar em grupos de até 50. Uma nova etapa usa tempo e memória do dispositivo.</p></div>'+
      '<button type="button" class="btn pri bc-xray-continue">Continuar +50 partidas</button>';
    out.prepend(box);
    box.querySelector('button').onclick=()=>{
      const m=modal('<div class="bc-confirm"><h2>Continuar o Raio-X?</h2><p>As '+R.n+' partidas já analisadas ficam salvas neste dispositivo. A próxima etapa pode levar vários minutos e usar memória adicional.</p><div class="row"><button type="button" class="btn ghost" data-close>Agora não</button><button type="button" class="btn pri" data-bc-confirm>Confirmar +50</button></div></div>','bc-xray-confirm');
      m.el.querySelector('[data-bc-confirm]').onclick=()=>{m.close();continueRun()};
    };
  };
})();
