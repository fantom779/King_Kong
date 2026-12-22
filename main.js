(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const header=$('#header'), menu=$('.menu'), modal=$('#booking'), sport=$('#sport');
  const photo=all('.sport-visual .photo'), items=all('.options details');
  const copy=$('#copy-message'), status=$('#copy-message span'), draft=$('#message');
  let selected=0,reset;
  function toggleMenu(open){
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'Закрити меню':'Відкрити меню');
  }
  menu.addEventListener('click',()=>toggleMenu(!header.classList.contains('open')));
  header.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
  document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}
  });
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggleMenu(false)});
  matchMedia('(max-width:760px)').addEventListener('change',()=>toggleMenu(false));
  items.forEach((item,i)=>{
    item.addEventListener('toggle',()=>{
      if(!item.open)return;
      selected=i;
      items.forEach((other,k)=>{if(other!==item)other.open=false;photo[k].classList.toggle('current',i===k)});
    });
  });
  function message(){
    const what=sport.value?' Цікавить напрям «'+sport.value+'».':' Допоможіть, будь ласка, обрати напрям.';
    draft.textContent='Вітаю! Хочу записатися на тренування на Ясській, 15.'+what+' Який розклад і скільки коштує заняття?';
    clearTimeout(reset);status.textContent='Скопіювати текст';
  }
  sport.addEventListener('change',message);
  all('[data-book]').forEach(b=>b.addEventListener('click',()=>{
    toggleMenu(false);
    sport.value=b.dataset.book||($('#training').getBoundingClientRect().top<=innerHeight*.4&&$('#training').getBoundingClientRect().bottom>0?items[selected].querySelector('summary').textContent:'');
    message();modal.showModal();modal.scrollTop=0;
  }));
  $('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  copy.addEventListener('click',async()=>{
    let ok=false;
    try {await navigator.clipboard.writeText(draft.textContent);ok=true}
    catch {
      const selection=getSelection(),range=document.createRange();range.selectNodeContents(draft);
      selection.removeAllRanges();selection.addRange(range);
      try{ok=document.execCommand('copy')}catch{}
      if(ok)selection.removeAllRanges();
    }
    status.textContent=ok?'Текст скопійовано':'Виділено для копіювання';
    clearTimeout(reset);reset=setTimeout(()=>status.textContent='Скопіювати текст',2600);
  });
  // A quiet, original, opt-in electronic beat. Sound is never enabled on load.
  const sound=$('.sound'),label=$('.sound-label');
  let audio,master,noise,timer,next,beat=0,playing=false;
  function note(freq,time,len,amp,type='sine',endFreq=freq) {
    const osc=audio.createOscillator(),env=audio.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(freq,time);osc.frequency.exponentialRampToValueAtTime(endFreq,time+len*.71);
    env.gain.setValueAtTime(0,time);env.gain.linearRampToValueAtTime(amp,time+.008);
    env.gain.exponentialRampToValueAtTime(.0001,time+len);
    osc.connect(env);env.connect(master);osc.start(time);osc.stop(time+len+.01);
  }
  function hit(time,level,cutoff,duration) {
    const src=audio.createBufferSource(),env=audio.createGain(),filter=audio.createBiquadFilter();
    src.buffer=noise;filter.type='highpass';filter.frequency.value=cutoff;
    env.gain.setValueAtTime(level,time);env.gain.exponentialRampToValueAtTime(.0001,time+duration);
    src.connect(filter);filter.connect(env);env.connect(master);src.start(time);src.stop(time+duration);
  }
  function fill(){
    if(!playing)return;
    if(next<audio.currentTime)next=audio.currentTime+.03;
    while(next<audio.currentTime+.17){
      let bar=Math.floor((beat%64)/16),s=beat%16;
      let bass=[65.406,55,49,58.27][bar];
      if([0,6,10].includes(s)){note(148,next,.32,.64,'sine',39);note(bass,next+.073,.81,.28,'triangle',bass*.997)}
      if(s===4||s===12){hit(next,.14,1600,.21);note(208,next,.16,.12,'sine',89)}
      if(s%2===0||s===15)hit(next,s%4===2?.095:.034,6200,.079);
      if(s===0||s===7||s===13)note(bass*[4,6,8][s===0?0:s===7?1:2],next,.91,.059);
      beat++;next+=60/96/4;
    }
  }
  async function toggleAudio(){
    try{
      if(!audio){
        audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();
        master.gain.value=0;master.connect(audio.destination);
        noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
        const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(!playing){
        await audio.resume();playing=true;
        master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(.5,audio.currentTime,.04);
        next=audio.currentTime+.05;beat=0;fill();timer=setInterval(fill,70);
      }else{
        clearInterval(timer);playing=false;master.gain.setTargetAtTime(0,audio.currentTime,.035);
      }
      sound.setAttribute('aria-pressed',playing);sound.setAttribute('aria-label',playing?'Вимкнути звук':'Увімкнути звук');
      label.textContent=playing?'Звук увімкнено':'Звук вимкнено';
    }catch{label.textContent='Звук недоступний';sound.disabled=true}
  }
  sound.addEventListener('click',toggleAudio);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggleAudio()});
})();
