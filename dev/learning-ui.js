/* Responsive learning, review and coach interfaces. */
(()=>{
  const ctx=window.__bcCoachContext;
  if(!ctx)return;
  const {S,esc,save,icon,modal}=ctx;
  const $=s=>document.querySelector(s);
  const coaches=window.bcCoaches||[];
  const current=()=>window.bcCoachCurrent();
  const plain=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  const palette={base:'#f57929',mates:'#9675ef',tat:'#f57929',fin:'#43b4a1',peoes:'#83b54e',foco:'#588dd5'};
  const artDir='dev/lesson-art/cartoon/';
  function artIcon(l,j){
    const n=plain(l.n).toLowerCase();
    const name=/torre/.test(n)?'rook':/bispo/.test(n)?'bishop':/cavalo/.test(n)?'knight':/dama|promoção/.test(n)?'queen':/\brei\b/.test(n)?'king':/peão|peao/.test(n)?'pawn':/roque/.test(n)?'castle':/mate|xeque|captura/.test(n)?'target':/defesa|defender|empate/.test(n)?'shield':/ataque|tática|garfo/.test(n)?'swords':/plano|abertura/.test(n)?'compass':/cálculo|foco/.test(n)?'brain':(['book','cap','chart','compass','gear'][j%5]);
    return artDir+name+'.svg';
  }
  window.bcRenderLearningPath=(el,o)=>{
    const {lessons,modules,lmod,progress,open}=o;
    if(el.id==='lessonList'){
      el.className='bc-course-list';
      el.innerHTML=modules.map(([k,n,d])=>{
        const list=lessons.map((l,i)=>({l,i})).filter(x=>lmod(x.l)===k);
        if(!list.length)return '';
        return '<section style="--course:'+palette[k]+'"><h3>'+esc(n)+'</h3><p>'+esc(d)+'</p>'+list.map(({l,i},j)=>'<button type="button" data-lesson="'+i+'"><span><img src="'+artIcon(l,j)+'" alt=""></span>'+esc(l.n)+(progress[l.id]?'<b>✓</b>':'')+'</button>').join('')+'</section>';
      }).join('');
      el.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>open(+b.dataset.lesson));
      return;
    }
    const currentLesson=lessons.findIndex(l=>!progress[l.id]);
    const initial=currentLesson<0?0:currentLesson;
    const coach=current();
    el.className='bc-map-shell';
    const blocks=modules.slice().reverse().map(([k,n])=>{
      const list=lessons.map((l,i)=>({l,i})).filter(x=>lmod(x.l)===k);
      if(!list.length)return '';
      const lanes=['left','center','right','center'],xs=[23,50,77,50];
      return '<section class="bc-map-unit" style="--course:'+palette[k]+'">'+
        '<div class="bc-map-section"><small>Seção</small><strong>'+esc(n)+'</strong></div>'+
        list.map(({l,i},j)=>{
          const lane=lanes[j%4],x=xs[j%4]*4;
          const up=j===list.length-1?50:(xs[(j+1)%4]*4+x)/2,down=j===0?50:(xs[(j+3)%4]*4+x)/2;
          const line=(j===list.length-1?'M'+x+' 50':'M'+up+' 0 C'+up+' 24 '+x+' 25 '+x+' 50')+
            (j===0?'':' C'+x+' 75 '+down+' 76 '+down+' 100');
          return '<div class="bc-path-row" data-lane="'+lane+'"><svg class="bc-path-line" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path class="bc-line-edge" d="'+line+'"/><path class="bc-line-fill" d="'+line+'"/><path class="bc-line-dash" d="'+line+'"/></svg><button type="button" class="bc-map-step bc-path-node'+(progress[l.id]?' is-done':'')+(i===currentLesson?' is-next':'')+'" data-bc-step="'+i+'" aria-label="'+esc(l.n)+(progress[l.id]?', concluída':'')+'">'+
            '<img class="bc-path-art" src="'+artDir+'node-'+k+'.svg" alt="" decoding="async">'+
            '<img class="bc-path-icon" src="'+artIcon(l,j)+'" alt="" decoding="async"></button></div>';
        }).reverse().join('')+'</section>';
    }).join('');
    el.innerHTML='<header class="bc-map-head"><span>'+icon('graduation-cap')+'</span> Aprender</header>'+
      '<div class="bc-map-coach"><img src="'+coach.src()+'" alt="'+esc(coach.name)+'"><div class="bc-map-message" aria-live="polite"></div></div>'+
      '<div class="bc-map-scroll" tabindex="0" aria-label="Trilha de aulas"><div class="bc-map-board">'+blocks+'</div></div>'+
      '<footer class="bc-map-footer"><div class="bc-map-caption"><small class="bc-map-section-name"></small><strong class="bc-map-course"></strong></div><div class="bc-map-actions"><button type="button" class="bc-map-list" aria-label="Lista de aulas">'+icon('list')+'</button><button type="button" class="bc-map-start">Próxima aula</button></div></footer>';
    const scroll=el.querySelector('.bc-map-scroll'), msg=el.querySelector('.bc-map-message');
    const steps=[...el.querySelectorAll('[data-bc-step]')];
    let picked=-1,previewTimer=0,activeStep=null;
    function show(i,notify=true){
      if(!lessons[i])return;
      if(picked===i)return;
      picked=i;
      if(activeStep){activeStep.classList.remove('is-active');activeStep.setAttribute('aria-pressed','false')}
      activeStep=steps.find(b=>+b.dataset.bcStep===i);
      if(activeStep){activeStep.classList.add('is-active');activeStep.setAttribute('aria-pressed','true')}
      const tip=plain(lessons[i].t).split(/(?<=[.!?:])\s/)[0].replace(/:$/,'');
      msg.textContent=tip&&tip.length<=82?tip+(tip.endsWith('.')?'':'.'):plain(lessons[i].n);
      el.querySelector('.bc-map-course').textContent=plain(lessons[i].n);
      el.querySelector('.bc-map-section-name').textContent=modules.find(m=>m[0]===lmod(lessons[i]))?.[1]||'Aulas';
      if(notify){clearTimeout(previewTimer);previewTimer=setTimeout(()=>o.preview?.(i),120)}
    }
    steps.forEach(b=>{
      const i=+b.dataset.bcStep;
      let touch=false;
      b.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'||e.pointerType==='pen'});
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(i)});
      b.addEventListener('focus',()=>{if(!touch&&!matchMedia('(hover:none)').matches)show(i)});
      b.addEventListener('click',e=>{
        const preview=touch&&e.detail!==0&&picked!==i;
        touch=false;
        if(preview){show(i);return}
        show(i);clearTimeout(previewTimer);open(i);
      });
    });
    el.querySelector('.bc-map-list').onclick=()=>{
      const list=document.querySelector('#bcTrailList');
      if(list)list.click();
      else document.querySelector('#lessonList [data-lesson]')?.focus();
    };
    el.querySelector('.bc-map-start').onclick=()=>{clearTimeout(previewTimer);open(currentLesson<0?picked:currentLesson)};
    el.querySelector('.bc-map-start').textContent=currentLesson<0?'Revisar aula':'Próxima aula';
    show(initial,false);
    const next=el.querySelector('.bc-map-step.is-next')||el.querySelector('.bc-map-step.is-active');
    requestAnimationFrame(()=>{if(next)scroll.scrollTop+=next.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight*.7});
  };

  window.bcMobileSummary=(el,D,o)=>{
    if(!el||!D?.done)return;
    const {CN,CLORD,CCOL,ic,wp,rvStart,rvShare,rvMoment}=o;
    const you=D.you, counts={w:{},b:{}};
    D.moves.forEach((m,i)=>{const c=counts[m.color],k=D.cls[i];c[k]=(c[k]||0)+1});
    const n=(c)=>D.H[c==='w'?'White':'Black']||(c==='w'?'Brancas':'Pretas');
    const rate=c=>{const v=D.acc?.[c];return v==null||v===''||!Number.isFinite(Number(v))?null:Math.round(Number(v))};
    const side=c=>'<div class="bc-ms-player"><span class="bc-ms-initial '+c+'">'+esc((n(c)[0]||'?').toUpperCase())+'</span><span><small>'+(you===c?'Você':c==='w'?'Brancas':'Pretas')+'</small><b>'+esc(n(c))+'</b></span><strong>'+(rate(c)==null?'—':rate(c)+'<small>%</small>')+'</strong></div>';
    const result=String(D.H?.Result||'*');let resultText='Partida analisada',score='—',resultTone='neutral';
    if(result==='1-0'){score='1–0';resultText=you==='w'?'Você venceu':'Brancas venceram';resultTone=you==='w'?'win':'loss'}
    else if(result==='0-1'){score='0–1';resultText=you==='b'?'Você venceu':'Pretas venceram';resultTone=you==='b'?'win':'loss'}
    else if(result==='1/2-1/2'){score='½–½';resultText='Empate';resultTone='draw'}
    const resultNames=esc(n('w'))+' <span aria-hidden="true">·</span> '+esc(n('b'));
    const evs=Array.isArray(D.evs)?D.evs:[];
    const pts=evs.map((x,i)=>{const e=x&&x.e||x;if(!e||typeof e!=='object')return null;let v=null;if(e.m!=null)v=e.m>0?1:0;else if(e.cp!=null&&e.cp!==''&&Number.isFinite(Number(e.cp)))v=wp({cp:Number(e.cp)});return Number.isFinite(v)?[i*300/Math.max(1,evs.length-1),60-v*56-2]:null}).filter(Boolean);
    const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    const chart=pts.length>1?'<div class="bc-ms-chart"><svg viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Evolução da avaliação da partida"><path d="M0 64 '+line.replace(/^M/,'L')+' L300 64Z" fill="#52665c"/><path d="'+line+'" stroke="#a4d276" stroke-width="1.8" fill="none" vector-effect="non-scaling-stroke"/><path d="M0 32H300" stroke="#9aa9a2" stroke-dasharray="3 3" opacity=".55"/></svg></div><div class="bc-ms-chart-label"><span>Início</span><span>Fim</span></div>':'<div class="bc-ms-chart-empty">Gráfico indisponível para esta partida</div>';
    const rows=CLORD.filter(k=>counts.w[k]||counts.b[k]).map(k=>
      '<button type="button" class="bc-ms-row" data-ck="'+k+'" data-cc="'+(you==='b'?'b':'w')+'"><span>'+ic(k)+'<b>'+esc(CN[k])+'</b></span><strong>'+ (counts.w[k]||0)+'</strong><strong>'+(counts.b[k]||0)+'</strong></button>').join('');
    const mom=rvMoment(D),mm=mom&&D.moves[mom.i];
    const box=document.createElement('div');box.className='bc-mobile-summary';
    box.innerHTML='<header><div><small>ANÁLISE DA PARTIDA</small><h2>Resumo da partida</h2><p>Resultado, precisão e momentos importantes</p></div><button type="button" class="bc-ms-close" aria-label="Voltar ao início">'+icon('x')+'</button></header>'+
      '<section class="bc-ms-result '+resultTone+'"><div><small>RESULTADO</small><b>'+resultText+'</b><span>'+resultNames+'</span></div><strong>'+score+'</strong></section>'+
      '<section class="bc-ms-panel"><h3>Precisão</h3>'+side('w')+side('b')+chart+'</section>'+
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
