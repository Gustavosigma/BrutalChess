/* Coaches are independent of the bot opponents. */
(()=>{
  const {S,LUMIAV,learnCoach,esc,icon,modal,save,vol}=window.__bcCoachContext;
  const svg=(id,body)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="'+(id==='atlas'?'#254d70':'#4c356c')+'"/><stop offset="1" stop-color="#141b2a"/></linearGradient><linearGradient id="shell" x2=".8" y2="1"><stop stop-color="#f5eee0"/><stop offset="1" stop-color="'+(id==='atlas'?'#ad977a':'#8f9fbb')+'"/></linearGradient></defs><rect width="120" height="120" rx="26" fill="url(#bg)"/><circle cx="60" cy="61" r="44" fill="#fff" opacity=".07"/>'+body+'</svg>');
  const atlas=svg('atlas','<path d="M25 48 19 20 44 34Q60 27 76 34L101 20 95 49Q103 74 91 91L76 102H44L29 91Q17 74 25 48Z" fill="url(#shell)" stroke="#172638" stroke-width="3"/><path d="M25 47Q39 34 57 49L60 65 63 49Q81 34 95 47L91 72Q79 87 62 74L60 70 58 74Q41 87 29 72Z" fill="#e8e4cf"/><circle cx="43" cy="58" r="12" fill="#263b4b"/><circle cx="77" cy="58" r="12" fill="#263b4b"/><circle cx="43" cy="58" r="6" fill="#82d5cb"/><circle cx="77" cy="58" r="6" fill="#82d5cb"/><circle cx="45" cy="55" r="2" fill="#fff"/><circle cx="79" cy="55" r="2" fill="#fff"/><path d="m54 71 6 10 6-10Z" fill="#db9d42"/><path d="m39 94 21 10 21-10" fill="none" stroke="#315a6a" stroke-width="5" stroke-linecap="round"/>');
  const nox=svg('nox','<path d="M59 25V15" stroke="#b3a4eb" stroke-width="4"/><circle cx="59" cy="13" r="5" fill="#e8c274"/><rect x="17" y="48" width="11" height="25" rx="5" fill="#9c86ce"/><rect x="92" y="48" width="11" height="25" rx="5" fill="#9c86ce"/><rect x="25" y="28" width="70" height="67" rx="23" fill="url(#shell)" stroke="#25263e" stroke-width="3"/><rect x="32" y="40" width="56" height="34" rx="13" fill="#252943"/><path d="M41 56q6-9 12 0m14 0q6-9 12 0" fill="none" stroke="#a9f4e1" stroke-width="4" stroke-linecap="round"/><path d="M50 82q10 5 20 0" fill="none" stroke="#526081" stroke-width="3" stroke-linecap="round"/><path d="M39 99q21 12 42 0" fill="none" stroke="#b49bee" stroke-width="5" stroke-linecap="round"/>');
  const coaches=[
    {id:'coach',name:'Profa. Lumi',focus:'Fundamentos',src:()=>LUMIAV,pitch:1,rate:1,intro:'Vamos construir a ideia passo a passo.'},
    {id:'bc-atlas',name:'Atlas',focus:'Estratégia e finais',src:()=>atlas,pitch:.82,rate:.94,intro:'Observe a posição inteira antes de escolher o plano.'},
    {id:'bc-nox',name:'Nox',focus:'Táticas e cálculo',src:()=>nox,pitch:1.15,rate:1.04,intro:'Vamos conferir as ameaças e as respostas possíveis.'}
  ];
  const current=()=>coaches.find(c=>c.id===S.trainerId)||coaches[0];
  window.bcCoachCurrent=current;
  window.bcCoachSrc=id=>coaches.find(c=>c.id===id&&id!=='coach')?.src();
  window.bcApplyCoach=()=>{const c=current();learnCoach.setWho(c.id,c.name)};
  window.bcLessonText=(text,step)=>step===0&&current().id!=='coach'?'<b>'+esc(current().intro)+'</b> '+text:text;
  const systemVoice=()=>{try{return !!(window.speechSynthesis&&window.SpeechSynthesisUtterance)}catch{return false}};
  window.bcCanSpeakCoach=()=>current().id!=='coach'&&systemVoice();
  window.bcLessonVoice=(text,rate,finish,soft,estimate)=>{
    const c=current();if(c.id==='coach'||!systemVoice())return 0;
    try{
      const ss=window.speechSynthesis,u=new SpeechSynthesisUtterance(text);
      const voices=ss.getVoices().filter(v=>/^pt([-_]|$)/i.test(v.lang));
      if(voices.length)u.voice=voices[c.id==='bc-atlas'?0:Math.min(1,voices.length-1)];
      u.lang=u.voice?.lang||'pt-BR';u.pitch=c.pitch;u.rate=Math.min(1.3,rate*c.rate);u.volume=Math.min(1,.55*vol()+.35);
      u.onend=finish;u.onerror=soft;
      const timer=setTimeout(finish,estimate*2.5+5000);ss.speak(u);return timer;
    }catch{return 0}
  };
  window.bcCoachMount=el=>{
    if(!el)return;el.querySelector('.bc-personal-coach')?.remove();
    const c=current(),box=document.createElement('div');box.className='bc-personal-coach';
    box.innerHTML='<img src="'+c.src()+'" alt=""><div><small>Seu treinador</small><b>'+esc(c.name)+'</b><span>'+esc(c.focus)+'</span></div><button type="button" class="btn sm" data-bc-coach-open>Trocar</button>';
    box.querySelector('button').onclick=()=>{
      const m=modal('<div class="bc-coach-picker"><div class="bc-coach-head"><div><h2>Seu treinador</h2><p>Escolha quem acompanha suas aulas.</p></div><button class="btn sm" data-close aria-label="Fechar">×</button></div><div class="bc-coach-options">'+coaches.map(x=>'<div class="bc-coach-option'+(x.id===current().id?' chosen':'')+'"><button type="button" data-coach-pick="'+x.id+'" aria-pressed="'+(x.id===current().id)+'"><img src="'+x.src()+'" alt=""><span><b>'+esc(x.name)+'</b><small>'+esc(x.focus)+'</small></span></button><button type="button" class="bc-coach-listen" data-coach-listen="'+x.id+'" aria-label="Ouvir '+esc(x.name)+'">'+icon('volume-2')+'</button></div>').join('')+'</div><button type="button" class="btn pri" data-coach-lessons>Ir para as aulas</button></div>','bc-coach-modal');
      m.el.addEventListener('click',e=>{
        const pick=e.target.closest('[data-coach-pick]'),listen=e.target.closest('[data-coach-listen]');
        if(pick){S.trainerId=pick.dataset.coachPick;save();window.bcApplyCoach();window.bcCoachMount(el);m.close()}
        else if(listen){const x=coaches.find(q=>q.id===listen.dataset.coachListen);if(x)window.bcSpeakTrainer?.(x.id,'Eu sou '+x.name+'. '+x.intro)}
        else if(e.target.closest('[data-coach-lessons]')){m.close();location.hash='aberturas'}
      });
    };
    el.append(box);
  };
  window.bcCoachMount(document.getElementById('botStage'));
})();
