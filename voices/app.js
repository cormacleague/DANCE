'use strict';
// The loudest 40 ms is the same in every voice, so that none wins by being louder.
function voiceLevel(pcm){
  let top=0,peak=0;for(const v of pcm)peak=Math.max(peak,Math.abs(v));
  for(let i=0;i+1764<=pcm.length;i+=441){let x=0;for(let k=i;k<i+1764;k++)x+=pcm[k]**2;top=Math.max(top,x/1764)}
  return Math.min(.12/Math.sqrt(top||1),.95/(peak||1));
}
// The same movements in each of the three voices. Every sound is made here, when it is asked for.
(()=>{
  const $=id=>document.getElementById(id);
  const SOUNDS=[
    {name:'pie',ipa:'paɪ',lang:'en',hear:'Does the [p] open with a puff of air, and does the vowel glide?'},
    {name:'see',ipa:'si',lang:'en',hear:'Does the hiss of [s] belong to the same voice as the vowel?'},
    {name:'mama',ipa:'ma.ma',lang:'en',hear:'Is the voice clean while the lips are shut and the nose is open?'},
    {name:'sing',ipa:'siŋ',lang:'en',hear:'Does the vowel move smoothly into the nose?'},
    {name:'Ejective',ipa:'a.tʼa',lang:'xh',hear:'A sharp [tʼ] is made with the folds shut, by raising the larynx.'},
    {name:'Dental click',ipa:'a.k͡ǀa',lang:'xh',hear:'Air rushes into the mouth. Is it a bright hiss or a dull pop?'}
  ];
  const NAMES={pavane:'PAVANE',pt:'Pink Trombone',vtl:'VocalTractLab'};
  let now=SOUNDS[0],context,source,turn=0;
  const runs=new Map(),run=s=>{if(!runs.has(s))runs.set(s,TractJobs.build(WordPlan.graph(Pronounce.read(s.ipa,s.lang),s.name,s.lang).graph));return runs.get(s)};
  const pitch=()=>+document.querySelector('[name=height]:checked').value;
  function samples(voice,s){
    const r=run(s),hz=voice==='pavane'?pitch():135,tune=DanceFlow.pitch(hz,r.tune,r.air.flow.creak);
    return voice==='pt'?DanceAudio.render(r.areas(),tune,r.air.flow):VoiceSwitch.sing(voice,TractVoice.moving(r,tune),hz);
  }
  function label(voice){for(const b of document.querySelectorAll('[data-play]')){const on=b.dataset.play===voice;b.textContent=(on?'■ Stop':'▶ ')+(on?'':b.dataset.play==='all'?'All three, one after another':'Play '+now.name)}}
  function stop(){turn++;if(source){source.onended=null;source.stop();source=null}label();$('status').textContent='';for(const c of document.querySelectorAll('.voice'))c.classList.remove('on')}
  async function one(voice,mine){
    const slow=setTimeout(()=>{if(mine===turn)$('status').textContent='Making the sound…'},250);
    let pcm;try{pcm=await samples(voice,now)}finally{clearTimeout(slow)}
    if(mine!==turn)return;
    $('status').textContent='Playing '+NAMES[voice];$(voice).classList.add('on');
    const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate),gain=voiceLevel(pcm);buffer.copyToChannel(pcm.map(v=>v*gain),0);
    await new Promise(done=>{source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.onended=done;source.start()});
    if(mine===turn){source=null;$(voice).classList.remove('on')}
  }
  async function play(which){
    const stopping=document.querySelector(`[data-play=${which}]`).textContent.startsWith('■');stop();if(stopping)return;
    const mine=turn;label(which);
    try{
      context??=new AudioContext();await context.resume();
      for(const v of which==='all'?Object.keys(NAMES):[which]){if(mine!==turn)return;await one(v,mine)}
      if(mine===turn)stop();
    }catch{if(mine===turn){stop();$('status').textContent='This sound could not be made.'}}
  }
  addEventListener('bench-play',()=>stop());
  function choose(s){stop();now=s;for(const b of $('sounds').children)b.setAttribute('aria-pressed',b.sound===s);$('hear').textContent=s.hear;label()}
  for(const s of SOUNDS){const b=document.createElement('button'),i=document.createElement('span');b.type='button';b.sound=s;b.append(s.name+' ');i.textContent='['+s.ipa.replace('.','')+']';b.append(i);b.onclick=()=>choose(s);$('sounds').append(b)}
  for(const b of document.querySelectorAll('[data-play]'))b.onclick=()=>play(b.dataset.play);
  for(const r of document.querySelectorAll('[name=height]'))r.onchange=stop;
  // PAVANE's logo turns into the spindle and back when it comes into view, and again under the pointer or at a tap. It is not a loop.
  const logo=document.querySelector('#pavane .symbol'),motion=$('pavaneTurn'),still=matchMedia('(prefers-reduced-motion: reduce)');let moving=false;
  const turnOver=()=>{if(still.matches||moving)return;moving=true;motion.beginElement()};
  motion.addEventListener('endEvent',()=>{moving=false});
  for(const e of ['pointerenter','click'])logo.addEventListener(e,turnOver);
  new IntersectionObserver((seen,watch)=>{if(!seen.some(e=>e.isIntersecting))return;watch.disconnect();setTimeout(turnOver,600)},{threshold:.6}).observe(logo);
  addEventListener('pagehide',stop);choose(now);
})();
