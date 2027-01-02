'use strict';
// “We” in every language of the vocal tract page, small enough for a frame in a blog post. See docs/embedding.md.
// ?by=2027-01-01 shows only the languages that were here at the end of that day, with the voices of today.
// ?lang=mi opens on a language, ?pick=list opens on the list instead of the globe, ?voice=pavane starts with PAVANE, and ?theme=dark picks one of the themes. The reader's own theme is not used, because the blog has its own look.
(()=>{
  const $=id=>document.getElementById(id),HZ=135,query=new URLSearchParams(location.search);
  const THEMES=['default','aqua','warm','sage','earth','dark','contrast','contrast-dark'];
  if(THEMES.includes(query.get('theme')))document.documentElement.dataset.theme=query.get('theme');
  // A language that came after the first 52 has the day it was added in words.js.
  const by=/^\d{4}-\d\d-\d\d$/.test(query.get('by')??'')&&query.get('by')>=WE_FIRST?query.get('by'):null;
  const langs=Object.keys(WeWords).filter(l=>!by||(WeWords[l].added??WE_FIRST)<=by);
  let speaker=query.get('voice')==='pavane'?'pavane':'pt',waiting=false;
  let lang,form,run=null,turn=0,context,source=null,raf; // `turn` counts what was asked for, so that a slow answer cannot replace a newer one.
  const graphs=new Map();
  function graph(l,i){
    const key=l+i;
    if(!graphs.has(key)){const [word,ipa]=WeWords[l].words[i];graphs.set(key,WordPlan.graph(Pronounce.read(ipa,l),word,l).graph)}
    return graphs.get(key);
  }
  async function made(l,i){await TractJobs.ready(graph(l,i));return TractJobs.build(graph(l,i))}
  // PAVANE's model is fetched only when she first speaks.
  function voice(r){
    const tune=()=>DanceFlow.pitch(HZ,r.tune,r.air.flow.creak);
    return speaker==='pt'?TractJobs.render(r,HZ,()=>[r.areas(),tune(),r.air.flow]):TractJobs.render(r,HZ,()=>TractVoice.moving(r,tune()),speaker);
  }
  function show(t){
    t=Math.max(0,Math.min(run.last,Math.round(t)));
    tractView($('tract'),run.frame(t),run.posture(t),run.rest,'Dashed: at rest',{nose:Math.min(1,(run.air.flow.port?.[t]??0)/100)});
  }
  const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
  const cite=([text,href])=>{const s=el('small','Source: '),a=el('a',text);a.href=href;a.target='_blank';a.rel='noopener';s.append(a);return s};
  function label(){$('hear').textContent=source?'■ Stop':waiting?'Wait …':'▶ Play'}
  function hush(){
    turn++;waiting=false;cancelAnimationFrame(raf);
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
  }
  function stop(){hush();label()}
  // The globe and the list take turns in one place.
  const world=globeView($('globe'),{...LanguageMap,languages:LanguageMap.languages.filter(x=>langs.includes(x.id)),isChosen:x=>x.id===lang,closer:$('closer'),further:$('further'),framed:true,pick:x=>{$('hint').hidden=true;play(x.id,0,false)}});
  const turnTo=l=>world.go(...LanguageMap.languages.find(x=>x.id===l).at);
  function way(w){
    $('stage').hidden=w!=='globe';$('list').hidden=w!=='list';
    for(const b of $('ways').children)b.setAttribute('aria-pressed',b.dataset.way===w);
    if(w==='list'){const b=$('list').querySelector('[aria-pressed=true]');if(b)$('list').scrollTop=b.offsetTop-$('list').offsetTop-$('list').clientHeight/2}
  }
  for(const b of $('ways').children)b.onclick=()=>way(b.dataset.way);
  $('globe').addEventListener('pointermove',e=>{if(e.buttons)$('hint').hidden=true});
  // Puts a word on show. The picture follows when its run is ready.
  async function choose(l,i=0,turnGlobe=true){
    hush();const mine=turn,{name,note,source:from,words}=WeWords[l],[word,ipa]=words[i];
    if(l!==lang)$('forms').replaceChildren(...(words.length<2?[]:words).map(([w,,means],k)=>{
      const b=el('button',''),s=el('span',w);s.lang=l;b.type='button';b.append(s,el('small',means));b.onclick=()=>play(l,k);return b}));
    const other=l!==lang;lang=l;form=i;if(other&&turnGlobe)turnTo(l);world.redraw();
    $('word').textContent=word;$('word').lang=l;$('ipa').textContent='['+ipa+']';$('name').textContent=name;$('status').textContent='';
    $('note').hidden=!note;if(note)$('note').replaceChildren(...note.split(/\*([^*]+)\*/).map((s,k)=>k%2?el('i',s):s),...(from?[cite(from)]:[]));
    $('help').href='../feedback/index.html?lang='+l;
    $('more').href='../gl04/index.html?lang='+l+(/ /.test(word)?'':'&say='+encodeURIComponent(word)); // That page takes one word at a time.
    [...$('forms').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    for(const b of $('list').children)b.setAttribute('aria-pressed',b.dataset.lang===l);
    label();
    const r=await made(l,i);if(mine!==turn)return false;
    run=r;show(r.tight);return true;
  }
  async function play(l,i=0,turnGlobe=true){
    try{
      // Phones allow sound only from the tap itself, so wake it before any wait.
      context??=new (window.AudioContext||window.webkitAudioContext)();const awake=context.resume();
      if(!await choose(l,i,turnGlobe))return;
      const mine=turn,slow=setTimeout(()=>{if(mine===turn&&!source){waiting=true;label()}},250);
      let pcm;try{pcm=await voice(run);await awake}finally{clearTimeout(slow)}
      if(mine!==turn)return;waiting=false;
      const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate);buffer.copyToChannel(pcm,0);
      source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
      const from=context.currentTime+.01;
      const tick=()=>{show(1000*(context.currentTime-from));raf=requestAnimationFrame(tick)};
      source.onended=()=>{cancelAnimationFrame(raf);source=null;show(run.last);label()};
      source.start(from);label();tick();
    }catch{stop();$('status').textContent='This browser could not play the sound.'}
  }
  if(by){
    const [y,m,d]=by.split('-').map(Number);
    $('since').textContent=(by===WE_FIRST?langs.length+' languages, prototyped in three days, by the end of ':'These were the languages available by the end of ')+new Date(y,m-1,d).toLocaleDateString('en-US',{dateStyle:'long'})+'. ';
  }
  $('title').textContent='“We” in '+langs.length+' languages';
  $('list').append(...langs.map(l=>{
    const b=el('button',WeWords[l].name);b.type='button';b.dataset.lang=l;
    b.onclick=()=>play(l);return b}));
  // A new voice says the same word again, so that the two can be compared.
  const voices=()=>{for(const b of $('voices').children)b.setAttribute('aria-pressed',b.dataset.voice===speaker)};
  for(const b of $('voices').children)b.onclick=()=>{speaker=b.dataset.voice;voices();play(lang,form)};
  voices();
  $('hear').onclick=()=>{if(source)stop();else play(lang,form)};
  addEventListener('pagehide',stop);
  way(query.get('pick')==='list'?'list':'globe');
  const asked=query.get('lang');
  choose(langs.includes(asked)?asked:'en').catch(()=>{$('status').textContent='The word could not be made.'});
})();
