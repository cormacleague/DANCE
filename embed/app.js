'use strict';
// “We” in every language of the vocal tract page, small enough for a frame in a blog post. See docs/embedding.md.
// ?lang=mi opens on a language, and ?theme=dark picks one of the themes. The reader's own theme is not used, because the blog has its own look.
(()=>{
  const $=id=>document.getElementById(id),HZ=135,query=new URLSearchParams(location.search);
  const THEMES=['default','aqua','warm','sage','earth','dark','contrast','contrast-dark'];
  if(THEMES.includes(query.get('theme')))document.documentElement.dataset.theme=query.get('theme');
  const langs=Object.keys(WeWords);
  let lang,form,run=null,turn=0,context,source=null,raf,ended=()=>{},touring=false; // `turn` counts what was asked for, so that a slow answer cannot replace a newer one.
  const graphs=new Map();
  function graph(l,i){
    const key=l+i;
    if(!graphs.has(key)){const [word,ipa]=WeWords[l].words[i];graphs.set(key,WordPlan.graph(Pronounce.read(ipa,l),word,l).graph)}
    return graphs.get(key);
  }
  async function made(l,i){await TractJobs.ready(graph(l,i));return TractJobs.build(graph(l,i))}
  const voice=r=>TractJobs.render(r,HZ,()=>[r.areas(),r.tune?Array.from(r.tune,st=>HZ*2**(st/12)):HZ,r.air.flow]);
  function show(t){
    t=Math.max(0,Math.min(run.last,Math.round(t)));$('time').value=t;
    tractView($('tract'),run.frame(t),run.posture(t),run.rest,'Dashed: at rest',{nose:Math.min(1,(run.air.flow.port?.[t]??0)/100)});
  }
  const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
  function label(){$('hear').textContent=source&&!touring?'■ Stop':'▶ Play';$('all').textContent=touring?'■ Stop':'▶ Hear them all'}
  function hush(){
    turn++;cancelAnimationFrame(raf);
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
    ended(); // A word cut short was not heard to the end.
  }
  function stop(){touring=false;hush();label()}
  // Puts a word on show. The picture follows when its run is ready.
  async function choose(l,i=0){
    hush();const mine=turn,{name,note,words}=WeWords[l],[word,ipa]=words[i];
    if(l!==lang)$('forms').replaceChildren(...(words.length<2?[]:words).map(([w,,means],k)=>{
      const b=el('button',''),s=el('span',w);s.lang=l;b.type='button';b.append(s,el('small',means));b.onclick=()=>{touring=false;play(l,k)};return b}));
    lang=l;form=i;
    $('word').textContent=word;$('word').lang=l;$('ipa').textContent='['+ipa+']';$('name').textContent=name;$('status').textContent='';
    $('note').replaceChildren(...note.split(/\*([^*]+)\*/).map((s,k)=>k%2?el('i',s):s));
    $('more').href='../gl04/index.html?lang='+l+'&say='+encodeURIComponent(word);
    [...$('forms').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    for(const b of $('list').children)b.setAttribute('aria-pressed',b.dataset.lang===l);
    label();
    const r=await made(l,i);if(mine!==turn)return false;
    run=r;$('time').max=r.last;show(r.tight);return true;
  }
  // Plays a word, and is true if it was heard to the end.
  async function play(l,i=0){
    try{
      // Phones allow sound only from the tap itself, so wake it before any wait.
      context??=new (window.AudioContext||window.webkitAudioContext)();const awake=context.resume();
      if(!await choose(l,i))return false;
      const mine=turn,pcm=await voice(run);await awake;if(mine!==turn)return false;
      const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate);buffer.copyToChannel(pcm,0);
      source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
      const from=context.currentTime+.01;
      return await new Promise(done=>{
        const tick=()=>{show(1000*(context.currentTime-from));raf=requestAnimationFrame(tick)};
        source.onended=()=>{cancelAnimationFrame(raf);source=null;show(run.last);label();done(true)};
        ended=()=>done(false);source.start(from);label();tick();
      });
    }catch{stop();$('status').textContent='This browser could not play the sound.';return false}
  }
  async function tour(){
    touring=true;
    for(const [k,l] of langs.entries()){
      // Only the list scrolls. scrollIntoView would move the blog post as well.
      const b=$('list').children[k],box=$('list');box.scrollTop+=b.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2+b.offsetHeight/2;
      const heard=play(l),next=langs[k+1];
      if(next)setTimeout(()=>{if(touring)made(next,0).then(voice).catch(()=>{})},400); // The next word is made while this one plays.
      if(!await heard||!touring)return;
      const now=turn;await new Promise(go=>setTimeout(go,250));if(now!==turn||!touring)return;
    }
    stop();
  }
  $('title').textContent='“We” in '+langs.length+' languages';
  $('list').append(...langs.map(l=>{
    const b=el('button',''),w=el('span',WeWords[l].words[0][0]);b.type='button';b.dataset.lang=l;w.lang=l;b.append(el('small',WeWords[l].name),w);
    b.onclick=()=>{touring=false;play(l)};return b}));
  $('hear').onclick=()=>{if(source&&!touring)stop();else{touring=false;play(lang,form)}};
  $('all').onclick=()=>{if(touring)stop();else tour()};
  $('time').oninput=()=>{const t=+$('time').value;stop();if(run)show(t)};
  addEventListener('pagehide',stop);
  const asked=query.get('lang');
  choose(Object.hasOwn(WeWords,asked??'')?asked:'en').catch(()=>{$('status').textContent='The word could not be made.'});
})();
